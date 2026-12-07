import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { WA_NUMBER as waNumber } from "@/lib/contact";

import { isWithinBusinessHours, getNextOpeningText } from "@/lib/businessHours";
import { formatUtmTag } from "@/lib/utm";

// Helper function to send Telegram message
async function sendTelegramMessage(log: {
  source: string;
  leadName?: string | null;
  leadInstitution?: string | null;
  leadPhone?: string | null;
  productName?: string | null;
  inquiryNo?: string | null;
  messageText?: string | null;
  utmTag?: string;
}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  try {
    const isOnline = isWithinBusinessHours();
    const scheduleTag = isOnline
      ? "🟢 *ONLINE SEKARANG* (Target respons: ≤15 menit)"
      : `🌙 *DI LUAR JAM KERJA* (Antrian Prioritas Buka: ${getNextOpeningText()})`;

    const text = `🔔 *LEAD WHATSAPP BARU*\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `⏰ *Status Operasional:* ${scheduleTag}\n` +
      `👤 *Nama:* ${log.leadName || "-"}\n` +
      `🏢 *Instansi:* ${log.leadInstitution || "-"}\n` +
      `📞 *No. WA:* ${log.leadPhone || "-"}\n` +
      `🌐 *Sumber:* ${log.source}\n` +
      (log.utmTag ? `📊 *Atribusi:* ${log.utmTag}\n` : "") +
      `📦 *Produk:* ${log.productName || "-"}\n` +
      `🧾 *Inquiry Ref:* ${log.inquiryNo || "-"}\n` +
      `💬 *Pesan:* ${log.messageText || "-"}\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      (isOnline ? `Silakan segera hubungi klien!` : `Telah masuk antrian tindak lanjut prioritas.`);

    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: "Markdown",
      }),
    });
  } catch (err) {
    console.error("Telegram notify failed:", err);
  }
}

// GET request (simple anchor tag redirection)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get("source") || "unknown";
    const text = searchParams.get("text") || "";
    const productId = searchParams.get("productId") || undefined;
    const productName = searchParams.get("productName") || undefined;
    const inquiryNo = searchParams.get("inquiryNo") || undefined;
    const utmTag = formatUtmTag({
      utmSource: searchParams.get("utm_source") || undefined,
      utmMedium: searchParams.get("utm_medium") || undefined,
      utmCampaign: searchParams.get("utm_campaign") || undefined,
      utmTerm: searchParams.get("utm_term") || undefined,
      utmContent: searchParams.get("utm_content") || undefined,
    });
    const combinedMessage = [text, utmTag].filter(Boolean).join(" ") || null;

    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    // Limit to 20 requests per 10 minutes per IP (mendukung jaringan NAT kantor/kampus/RS)
    const { limited } = rateLimit(`wa-redirect-get-${ip}`, 20, 10 * 60 * 1000);

    if (!limited) {
      let log = null;
      try {
        log = await prisma.whatsAppLog.create({
          data: {
            source,
            productName,
            productId,
            inquiryNo,
            messageText: combinedMessage,
            status: "NEW",
          },
        });
      } catch (dbError) {
        console.error("DB logging failed:", dbError);
      }

      // Fire background Telegram notification if log created
      if (log) {
        sendTelegramMessage({ ...log, utmTag }).catch(console.error);
      }
    } else {
      console.warn(`Rate limited GET wa-redirect for IP: ${ip}`);
    }

    const redirectUrl = `https://wa.me/${waNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
    return NextResponse.redirect(redirectUrl, 307);
  } catch (error) {
    console.error("GET wa-redirect error:", error);
    return NextResponse.redirect(`https://wa.me/${waNumber}`, 307);
  }
}

// POST request (Modal Form submission & non-blocking sendBeacon click logs)
export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "unknown";
    // Limit to 20 requests per 10 minutes per IP (mendukung jaringan NAT kantor/kampus/RS)
    const { limited } = rateLimit(`wa-redirect-post-${ip}`, 20, 10 * 60 * 1000);

    if (limited) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan. Silakan coba beberapa saat lagi." },
        { status: 429 }
      );
    }

    const rawText = await request.text();
    const body = rawText ? JSON.parse(rawText) : {};
    const {
      source,
      text,
      productId,
      productName,
      inquiryNo,
      leadName,
      leadInstitution,
      leadPhone,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      landingPage,
    } = body;

    const utmTag = formatUtmTag({
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      landingPage,
    });
    const combinedMessage = [text, utmTag].filter(Boolean).join(" ") || null;

    let log = null;
    try {
      log = await prisma.whatsAppLog.create({
        data: {
          source: source || "unknown",
          productName: productName || null,
          productId: productId || null,
          inquiryNo: inquiryNo || null,
          messageText: combinedMessage,
          leadName: leadName || null,
          leadInstitution: leadInstitution || null,
          leadPhone: leadPhone || null,
          status: "NEW",
        },
      });
    } catch (dbError) {
      console.error("DB logging failed on POST:", dbError);
    }

    // Fire Telegram message
    if (log) {
      sendTelegramMessage({ ...log, utmTag }).catch(console.error);
    }

    // Build the specific message text including the lead credentials
    let finalMsg = text || "";
    if (leadName && leadInstitution) {
      const intro = `Halo Andis Lab, saya ${leadName} dari ${leadInstitution}.\n\n`;
      finalMsg = intro + finalMsg;
    }
    
    const redirectUrl = `https://wa.me/${waNumber}${finalMsg ? `?text=${encodeURIComponent(finalMsg)}` : ""}`;

    return NextResponse.json({ success: true, redirectUrl });
  } catch (error: any) {
    console.error("POST wa-redirect error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to log lead", redirectUrl: `https://wa.me/${waNumber}` },
      { status: 500 }
    );
  }
}
