"use server";

import { prisma } from "@/lib/db";
import { InstitutionType } from "@prisma/client";
import { z } from "zod";

const LEGACY_TYPE_MAP: Record<string, InstitutionType> = {
  RUMAH_SAKIT: InstitutionType.HOSPITAL,
  UNIVERSITAS: InstitutionType.UNIVERSITY,
  LABORATORIUM: InstitutionType.LABORATORY,
  INDUSTRI: InstitutionType.COMPANY,
  PEMERINTAH: InstitutionType.GOVERNMENT,
  SWASTA: InstitutionType.OTHER,
};

function normalizeInstitutionType(raw: unknown): InstitutionType {
  if (typeof raw !== "string" || !raw.trim()) return InstitutionType.OTHER;
  const upper = raw.trim().toUpperCase();
  if (upper in LEGACY_TYPE_MAP) return LEGACY_TYPE_MAP[upper];
  if (Object.values(InstitutionType).includes(upper as InstitutionType)) {
    return upper as InstitutionType;
  }
  return InstitutionType.OTHER;
}

const inquiryItemSchema = z.object({
  productId: z.string().min(1, "Product ID harus diisi"),
  qty: z.number().int().positive("Quantity harus lebih dari 0"),
});

const inquirySchema = z
  .object({
    institutionName: z.string().min(2, "Nama institusi minimal 2 karakter"),
    type: z.nativeEnum(InstitutionType),
    address: z.string().optional(),
    contactName: z.string().min(2, "Nama kontak minimal 2 karakter"),
    phone: z.string().min(8, "Nomor telepon tidak valid").max(20, "Nomor telepon terlalu panjang"),
    email: z.string().email("Format email tidak valid"),
    notes: z.string().optional(),
    customRequest: z.string().optional(),
    sourceArticleId: z.string().optional(),
    utmSummary: z.string().optional(),
    items: z.array(inquiryItemSchema),
  })
  .refine(
    (data) =>
      data.items.length > 0 ||
      (typeof data.customRequest === "string" && data.customRequest.trim().length >= 5) ||
      (typeof data.notes === "string" && data.notes.trim().length >= 5),
    {
      message: "Pilih minimal 1 produk atau tuliskan daftar kebutuhan alat Anda (min. 5 karakter)",
      path: ["items"],
    }
  );

async function sendInquiryTelegramNotification(payload: {
  inquiryNo: string;
  institutionName: string;
  contactName: string;
  phone: string;
  email: string;
  itemCount: number;
  notes?: string;
}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  try {
    const text =
      `📄 *PERMINTAAN RFQ BARU (${payload.inquiryNo})*\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `🏢 *Instansi:* ${payload.institutionName}\n` +
      `👤 *PIC:* ${payload.contactName}\n` +
      `📞 *WA:* ${payload.phone}\n` +
      `✉️ *Email:* ${payload.email}\n` +
      `📦 *Jumlah Item:* ${payload.itemCount > 0 ? `${payload.itemCount} produk katalog` : "Permintaan Custom / BoQ"}\n` +
      `📝 *Catatan:* ${payload.notes || "-"}\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `Silakan proses SPH resmi di Dashboard Admin → Inquiries.`;

    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
      }),
    });
  } catch (err) {
    console.error("Telegram inquiry notify failed:", err);
  }
}

export async function submitInquiry(formData: FormData) {
  try {
    const itemsJson = formData.get("items") as string | null;
    let parsedItems: unknown[] = [];
    if (itemsJson && itemsJson.trim()) {
      try {
        parsedItems = JSON.parse(itemsJson);
      } catch {
        return { success: false, error: "Format data keranjang tidak valid" };
      }
    }

    const rawType = formData.get("type");
    const normalizedType = normalizeInstitutionType(rawType);

    const validationResult = inquirySchema.safeParse({
      institutionName: formData.get("institutionName"),
      type: normalizedType,
      address: formData.get("address")?.toString() || undefined,
      contactName: formData.get("contactName"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      notes: formData.get("notes")?.toString() || undefined,
      customRequest: formData.get("customRequest")?.toString() || undefined,
      sourceArticleId: formData.get("sourceArticleId")?.toString() || undefined,
      items: parsedItems,
    });

    if (!validationResult.success) {
      const errorMsg = validationResult.error.issues.map((e) => e.message).join(", ");
      return { success: false, error: errorMsg };
    }

    const validData = validationResult.data;
    const {
      institutionName,
      type,
      address,
      contactName,
      phone,
      email,
      notes,
      customRequest,
      sourceArticleId: rawSourceArticle,
      utmSummary,
      items,
    } = validData;

    // Resolve sourceArticleId safely (handles both Article.id and Article.slug from /inquiry?src=...)
    let resolvedArticleId: string | undefined = rawSourceArticle;
    if (rawSourceArticle && (prisma as any).article?.findFirst) {
      try {
        const foundArticle = await (prisma as any).article.findFirst({
          where: { OR: [{ id: rawSourceArticle }, { slug: rawSourceArticle }] },
          select: { id: true },
        });
        resolvedArticleId = foundArticle?.id ?? undefined;
      } catch {
        resolvedArticleId = undefined;
      }
    }

    // 1. Find or Create Institution
    let institution = await prisma.institution.findUnique({
      where: { name: institutionName },
    });

    if (!institution) {
      institution = await prisma.institution.create({
        data: {
          name: institutionName,
          type,
          address: address?.trim() || "-",
        },
      });
    }

    // 2. Create Contact if doesn't exist for this institution
    let contact = await prisma.contact.findFirst({
      where: {
        institutionId: institution.id,
        OR: [{ email }, { phone }],
      },
    });

    if (!contact) {
      contact = await prisma.contact.create({
        data: {
          institutionId: institution.id,
          name: contactName,
          phone,
          email,
        },
      });
    }

    // 3. Generate Inquiry Number
    const count = await prisma.inquiry.count();
    const inquiryNo = `INQ-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

    const noteParts = [`PIC: ${contactName} (${phone} / ${email})`];
    if (customRequest?.trim()) {
      noteParts.push(`Kebutuhan Alat / BoQ: ${customRequest.trim()}`);
    }
    if (notes?.trim()) {
      noteParts.push(`Catatan: ${notes.trim()}`);
    }
    if (utmSummary?.trim()) {
      noteParts.push(utmSummary.trim());
    }
    const combinedNotes = noteParts.join("\n");

    // 4. Create Inquiry (supports both catalog items and custom BoQ requests)
    const inquiry = await prisma.inquiry.create({
      data: {
        inquiryNo,
        institutionId: institution.id,
        sourceArticleId: resolvedArticleId,
        notes: combinedNotes,
        ...(items.length > 0
          ? {
              items: {
                create: items.map((item) => ({
                  productId: item.productId,
                  quantity: item.qty,
                })),
              },
            }
          : {}),
      },
    });

    // 5. Fire-and-forget Telegram alert to sales team
    sendInquiryTelegramNotification({
      inquiryNo: inquiry.inquiryNo,
      institutionName,
      contactName,
      phone,
      email,
      itemCount: items.length,
      notes: customRequest?.trim() || notes?.trim(),
    }).catch(() => {});

    return { success: true, inquiryNo: inquiry.inquiryNo };
  } catch (error: any) {
    console.error("Failed to submit inquiry:", error);
    return { success: false, error: error.message || "Gagal mengirimkan permintaan" };
  }
}
