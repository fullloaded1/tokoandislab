"use client";

import { useEffect, useState, Suspense } from "react";
import { useWhatsAppLeadStore } from "@/store/useWhatsAppLeadStore";
import { X, Send, Phone, User, Building, Loader2, ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";
import { waMeUrl } from "@/lib/contact";
import { getBusinessHoursStatus } from "@/lib/businessHours";
import { sendWhatsAppLeadBeacon } from "@/lib/track";
import { trackEvent } from "@/lib/analytics";

function WhatsAppLeadModalInner() {
  const { isOpen, source, text, productId, productName, inquiryNo, closeModal } = useWhatsAppLeadStore();

  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");
  const [phone, setPhone] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [businessStatus, setBusinessStatus] = useState<ReturnType<typeof getBusinessHoursStatus> | null>(null);

  useEffect(() => {
    setBusinessStatus(getBusinessHoursStatus());
  }, [isOpen]);

  // Load cached lead info if present
  useEffect(() => {
    if (isOpen) {
      const savedName = localStorage.getItem("lead_name") || "";
      const savedInst = localStorage.getItem("lead_institution") || "";
      const savedPhone = localStorage.getItem("lead_phone") || "";
      setName(savedName);
      setInstitution(savedInst);
      setPhone(savedPhone);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isOnline = businessStatus?.isOpen ?? true;

  const handleClose = () => {
    trackEvent("whatsapp_modal_outcome", {
      action: "closed",
      wa_source: source,
      is_business_hours: isOnline,
    });
    closeModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !institution.trim() || !phone.trim()) return;

    setIsLoading(true);

    const trimmedName = name.trim();
    const trimmedInst = institution.trim();
    const trimmedPhone = phone.trim();

    if (rememberMe) {
      localStorage.setItem("lead_name", trimmedName);
      localStorage.setItem("lead_institution", trimmedInst);
      localStorage.setItem("lead_phone", trimmedPhone);
    } else {
      localStorage.removeItem("lead_name");
      localStorage.removeItem("lead_institution");
      localStorage.removeItem("lead_phone");
    }

    let submissionText = text || "";
    if (!isOnline && businessStatus?.nextOpeningText) {
      submissionText += `\n(Mohon diproses prioritas saat jam layanan aktif: ${businessStatus.nextOpeningText})`;
    }

    const intro = `Halo AndisLab, saya ${trimmedName} dari ${trimmedInst}.\n\n`;
    const finalMsg = intro + submissionText;
    const redirectUrl = waMeUrl(finalMsg);

    // 1. Fire non-blocking beacon + GA4 BEFORE opening WhatsApp
    sendWhatsAppLeadBeacon({
      source,
      text: submissionText,
      productId,
      productName,
      inquiryNo,
      leadName: trimmedName,
      leadInstitution: trimmedInst,
      leadPhone: trimmedPhone,
    });

    trackEvent("generate_lead", {
      lead_channel: "whatsapp",
      lead_source: source,
      item_id: productId,
      item_name: productName,
    });
    trackEvent("whatsapp_modal_outcome", {
      action: "submitted",
      wa_source: source,
      is_business_hours: isOnline,
    });

    // 2. Synchronous window.open inside user gesture -> aman dari Safari iOS / Chrome Mobile popup blocker
    window.open(redirectUrl, "_blank", "noopener,noreferrer");

    setIsLoading(false);
    closeModal();
  };

  const handleSkip = () => {
    setIsLoading(true);

    const redirectUrl = waMeUrl(text || "");

    // Non-blocking beacon logging so skip still records in Admin CRM & Telegram
    sendWhatsAppLeadBeacon({
      source: `${source}_skip`,
      text: text || "",
      productId,
      productName,
      inquiryNo,
    });

    trackEvent("generate_lead", {
      lead_channel: "whatsapp",
      lead_source: source,
      item_id: productId,
      item_name: productName,
    });
    trackEvent("whatsapp_modal_outcome", {
      action: "skipped",
      wa_source: source,
      is_business_hours: isOnline,
    });

    // Synchronous redirect inside user click gesture
    window.open(redirectUrl, "_blank", "noopener,noreferrer");

    setIsLoading(false);
    closeModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative p-6 bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
          <button
            onClick={handleClose}
            aria-label="Tutup"
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center justify-between mb-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 border border-white/10">
              <MessageCircle className="h-6 w-6 text-white" />
            </div>

            {businessStatus &&
              (isOnline ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                  <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                  Online (Senin–Minggu 08.00–17.00 WIB)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-400/25 text-cyan-50 border border-cyan-200/40">
                  <span className="h-2 w-2 rounded-full bg-cyan-200 animate-pulse" />
                  Antrian Prioritas 24 Jam
                </span>
              ))}
          </div>

          <h2 className="text-xl font-bold">Minta Penawaran Resmi &amp; Cek Stok</h2>
          <p className="text-xs text-blue-100 mt-1 leading-relaxed">
            {isOnline
              ? "Dapatkan surat penawaran harga resmi (SPH) ber-PPN 11% dan kepastian stok dalam < 2 jam langsung via WhatsApp."
              : `Tim kami melayani Senin–Minggu 08.00–17.00 WIB. Pesan Anda tetap masuk antrian prioritas untuk diproses paling awal pada ${businessStatus?.nextOpeningText || "besok pukul 08.00 WIB"}.`}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Lengkap *</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-semibold"
                placeholder="Contoh: Budi Santoso"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Instansi / Perusahaan *</label>
            <div className="relative">
              <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
              <input
                required
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-semibold"
                placeholder="Contoh: Universitas Indonesia / Kimia Farma"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nomor WhatsApp Anda *</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-semibold"
                placeholder="Contoh: 08123456789"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="remember_me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-slate-200 rounded focus:ring-blue-500"
            />
            <label htmlFor="remember_me" className="text-xs font-semibold text-slate-500 cursor-pointer select-none">
              Simpan identitas saya untuk kunjungan berikutnya
            </label>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 space-y-2.5">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all disabled:opacity-75 cursor-pointer text-sm"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Minta SPH Resmi via WhatsApp →
            </button>

            <button
              type="button"
              onClick={handleSkip}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 font-semibold py-2 transition-colors cursor-pointer"
            >
              Lompati &amp; Chat WhatsApp Langsung
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {/* Micro Trust Signals */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium text-center">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>SPH resmi ber-PPN 11% • Bebas spam &amp; data terlindungi</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WhatsAppLeadModal() {
  return (
    <Suspense fallback={null}>
      <WhatsAppLeadModalInner />
    </Suspense>
  );
}
