'use client';

import { useState, useEffect } from 'react';
import { useLeadMagnetStore } from '@/store/useLeadMagnetStore';
import { X, FileText, Send, User, Building, Phone, Mail, Loader2, ArrowRight, Download, MessageCircle } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { sendWhatsAppLeadBeacon, trackCatalogDownload } from '@/lib/track';
import { waMeUrl } from '@/lib/contact';

const MASTER_CATALOG_PDF_URL = '/downloads/Katalog-Promo-Akhir-Tahun-AndisLab-2026.pdf';

export default function LeadMagnetModal() {
  const { isOpen, closeModal } = useLeadMagnetStore();

  // All hooks declared unconditionally before any early return (Rules of Hooks)
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [waRedirectUrl, setWaRedirectUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Focus trap and prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const savedName = localStorage.getItem('lead_name') || '';
      const savedInst = localStorage.getItem('lead_institution') || '';
      const savedPhone = localStorage.getItem('lead_phone') || '';
      const savedEmail = localStorage.getItem('lead_email') || '';
      if (savedName) setName(savedName);
      if (savedInst) setCompany(savedInst);
      if (savedPhone) setPhone(savedPhone);
      if (savedEmail) setEmail(savedEmail);
    } else {
      document.body.style.overflow = '';
      setIsSuccess(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerPdfDownload = () => {
    const link = document.createElement('a');
    link.href = MASTER_CATALOG_PDF_URL;
    link.download = 'Katalog-Promo-Akhir-Tahun-AndisLab-2026.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !phone.trim()) return;

    setIsLoading(true);

    const trimmedName = name.trim();
    const trimmedCompany = company.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    const waText = `Halo Tim Spesialis AndisLab, saya ${trimmedName} dari ${trimmedCompany} baru saja mengunduh e-Katalog Alat Lab 2026. Saya ingin berkonsultasi mengenai ketersediaan & penawaran resmi alat lab.`;
    setWaRedirectUrl(waMeUrl(waText));

    // Non-blocking DB + Telegram logging
    sendWhatsAppLeadBeacon({
      source: 'lead_magnet_katalog_pdf',
      leadName: trimmedName,
      leadInstitution: trimmedCompany,
      leadPhone: trimmedPhone,
      text: waText,
    });

    trackEvent('generate_lead', {
      lead_channel: 'pdf_magnet',
      lead_source: 'contact_form',
      item_name: 'katalog_pdf_2026',
    });
    trackCatalogDownload('promo_master_2026', 'lead_magnet_modal');

    // Save user details locally for future visits
    localStorage.setItem('lead_name', trimmedName);
    localStorage.setItem('lead_institution', trimmedCompany);
    localStorage.setItem('lead_phone', trimmedPhone);
    if (trimmedEmail) localStorage.setItem('lead_email', trimmedEmail);

    // Trigger download synchronously inside user gesture
    triggerPdfDownload();
    setIsSuccess(true);
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-300">
      <div
        className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-300 max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Unduh e-Katalog Alat Lab 2026"
      >
        {/* Left Side - Visual / Marketing Copy */}
        <div className="w-full md:w-5/12 bg-gradient-to-br from-blue-600 to-cyan-600 p-8 sm:p-10 text-white relative flex flex-col justify-between overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-300 opacity-20 rounded-full blur-2xl translate-y-1/4 -translate-x-1/4"></div>

          <div className="relative z-10">
            <div className="inline-flex items-center justify-center p-3 bg-white/20 rounded-2xl mb-6 backdrop-blur-sm border border-white/10">
              <FileText className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-3xl font-black mb-4 leading-tight">
              Unduh e-Katalog Alat Lab 2026
            </h2>

            <p className="text-blue-50 text-sm leading-relaxed font-medium mb-8">
              Panduan lengkap pengadaan alat lab ready stock &amp; promo akhir tahun dengan spesifikasi detail, dukungan kalibrasi KAN, dan kelengkapan SPJ instansi.
            </p>

            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm font-semibold text-blue-100">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">✓</div>
                Update Harga Promo &amp; Ready Stock
              </li>
              <li className="flex items-center gap-3 text-sm font-semibold text-blue-100">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">✓</div>
                Daftar Merek &amp; Principal Resmi
              </li>
              <li className="flex items-center gap-3 text-sm font-semibold text-blue-100">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">✓</div>
                Panduan Pengadaan e-Katalog &amp; SPJ
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={closeModal}
            aria-label="Tutup modal katalog"
            className="md:hidden absolute top-4 right-4 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors z-20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-7/12 p-8 sm:p-10 relative bg-white">
          <button
            type="button"
            onClick={closeModal}
            aria-label="Tutup modal katalog"
            className="hidden md:flex absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {isSuccess ? (
            <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300 min-h-[300px] space-y-4">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800 mb-2">Katalog Siap Diunduh!</h3>
                <p className="text-slate-500 text-sm font-medium max-w-xs mx-auto">
                  Unduhan PDF (1.6 MB) dimulai otomatis. Jika belum terunduh, klik tombol di bawah ini.
                </p>
              </div>
              <div className="flex flex-col w-full max-w-xs gap-2.5 pt-2">
                <a
                  href={MASTER_CATALOG_PDF_URL}
                  download="Katalog-Promo-Akhir-Tahun-AndisLab-2026.pdf"
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl text-sm shadow-md transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Unduh Ulang PDF (1.6 MB)
                </a>
                {waRedirectUrl && (
                  <a
                    href={waRedirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-sm shadow-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Minta SPH Resmi via WhatsApp
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-center">
              <div className="mb-8">
                <h3 className="text-xl font-bold text-slate-900 mb-2">Silakan lengkapi data Anda</h3>
                <p className="text-sm text-slate-500 font-medium">Tautan unduhan katalog PDF 1.6 MB langsung terbuka setelah form diisi.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Lengkap *</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-800 font-semibold transition-all"
                        placeholder="Budi Santoso"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Instansi / Perusahaan *</label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-800 font-semibold transition-all"
                        placeholder="Universitas Indonesia"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nomor WhatsApp *</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-800 font-semibold transition-all"
                      placeholder="08123456789"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email (Opsional)</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-800 font-semibold transition-all"
                      placeholder="budi@instansi.co.id"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                    Unduh Katalog PDF Sekarang
                  </button>
                  <p className="text-center text-[11px] text-slate-400 font-medium mt-4">
                    Bebas spam · Data hanya digunakan untuk bantuan penawaran resmi instansi Anda.
                  </p>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
