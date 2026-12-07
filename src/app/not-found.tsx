import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-700 mb-2">
          404 — Halaman Tidak Ditemukan
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
          Halaman yang Anda cari sudah pindah atau tidak tersedia
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Silakan telusuri katalog alat laboratorium ready stock kami, ajukan penawaran harga (RFQ), atau gunakan kalkulator laboratorium.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/katalog"
            className="px-4 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
          >
            Lihat Katalog
          </Link>
          <Link
            href="/ready-stock"
            className="px-4 py-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-sm font-semibold hover:bg-emerald-100 transition-colors"
          >
            Cek Ready Stock
          </Link>
          <Link
            href="/inquiry"
            className="px-4 py-2.5 rounded-lg bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors"
          >
            Minta Penawaran (RFQ)
          </Link>
        </div>
      </div>
    </main>
  );
}
