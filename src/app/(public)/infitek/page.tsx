/* Hallmark · page: Brand Infitek · genre: modern-minimal · macrostructure: Clean Enterprise */
import { prisma } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import WaLinkCTA from "@/components/WaLinkCTA";
import Link from "next/link";
import { BadgeCheck, MessageSquare, CheckCircle2, ChevronRight, Activity, Scale, Layers, Microscope } from "lucide-react";
import { getGroupedProducts, serializeProductDecimals } from "@/lib/products";
import { getBreadcrumbListSchema } from "@/services/seo";

export const revalidate = 60;

export const metadata = {
  title: "Distributor Infitek Indonesia — Alat Laboratorium, Balance & Shaker | AndisLab",
  description:
    "Distributor resmi produk Infitek di Indonesia: colony counter digital, timbangan analitik BA series, linear shaker, dan instrumen laboratorium berstandar ISO/CE. Garansi resmi 1 tahun & dokumen SPJ lengkap.",
  alternates: { canonical: "/infitek" },
  openGraph: {
    title: "Distributor Infitek Indonesia | AndisLab",
    description:
      "Distributor resmi produk Infitek di Indonesia: colony counter digital, timbangan analitik BA series, linear shaker, dan instrumen lab berstandar ISO/CE.",
    type: "website",
    siteName: "AndisLab",
    images: [{ url: "/images/infitek-logo.png", width: 1200, height: 630, alt: "Distributor Infitek Indonesia" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Distributor Infitek Indonesia | AndisLab",
    description: "Distributor resmi instrumen laboratorium Infitek di Indonesia dengan garansi resmi dan dokumen SPJ lengkap.",
    images: ["/images/infitek-logo.png"],
  },
};

const faqItems = [
  {
    q: "Apakah AndisLab mendistribusikan produk Infitek resmi?",
    a: "Ya. PT Andis Sentral Laboratorium menyediakan produk Infitek original untuk laboratorium di Indonesia, lengkap dengan garansi resmi prinsipal, dukungan teknis purna jual, dan jaminan ketersediaan suku cadang.",
  },
  {
    q: "Apa saja jenis instrumen laboratorium yang diproduksi oleh Infitek?",
    a: "Infitek memproduksi berbagai instrumen laboratorium analitik dan mikrobiologi, meliputi colony counter digital (seperti CC-J2S), timbangan analitik presisi (BA series), orbital & linear shaker (SHK series), hingga spektrofotometer dan vortex mixer.",
  },
  {
    q: "Apakah instrumen Infitek memenuhi standar akreditasi lab (ISO/CPOB)?",
    a: "Ya. Peralatan laboratorium Infitek diproduksi di fasilitas bersertifikasi ISO 9001 dan ISO 13485 dengan standar keselamatan CE. Setiap alat dilengkapi dokumen sertifikat pabrikan untuk kebutuhan validasi laboratorium pengujian dan industri farmasi/makanan.",
  },
  {
    q: "Berapa lama estimasi penerbitan SPH dan pengiriman barang?",
    a: "Surat Penawaran Harga (SPH) resmi ber-KOP dan bermaterai kami terbitkan dalam 1x24 jam kerja. Unit ready stock di gudang Cibinong siap dikirim dalam 1–3 hari kerja dengan proteksi kargo ke seluruh Indonesia.",
  },
  {
    q: "Bagaimana kelengkapan administrasi pengadaan pemerintah/BUMN?",
    a: "AndisLab melengkapi setiap transaksi dengan Faktur Pajak PPN 11%, Berita Acara Serah Terima (BAST), Letter of Authorization (LOA), dan Certificate of Origin (COO) yang siap untuk pemeriksaan SPJ dan audit BPK/Inspektorat.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const breadcrumbsSchema = getBreadcrumbListSchema([
  { name: "Beranda", url: "/" },
  { name: "Brand", url: "/katalog" },
  { name: "Infitek", url: "/infitek" },
]);

const kategoriHighlight = [
  {
    label: "Colony Counter Digital",
    desc: "Penghitung koloni bakteri dengan sensor tekanan presisi dan display LED jelas untuk mikrobiologi",
    icon: Microscope,
  },
  {
    label: "Analytical & Precision Balance",
    desc: "Resolusi 0,1 mg dengan pelindung angin kaca borosilikat untuk analisis kimia kuantitatif",
    icon: Scale,
  },
  {
    label: "Laboratory Shakers & Mixers",
    desc: "Linear shaker dan pengaduk otomatis dengan motor brushless tahan lama untuk preparasi sampel",
    icon: Activity,
  },
  {
    label: "Instrumen Uji Mutu Umum",
    desc: "Peralatan preparasi dan pengujian mutu berstandar CE dan ISO untuk QC industri dan pendidikan",
    icon: Layers,
  },
];

export default async function InfitekPage() {
  let infitekProducts: any[] = [];
  try {
    const raw = await prisma.product.findMany({
      where: {
        OR: [
          { brand: { contains: "Infitek", mode: "insensitive" } },
          { name: { contains: "Infitek", mode: "insensitive" } },
        ],
      },
      include: { variants: true },
      orderBy: { price: "asc" },
    });
    infitekProducts = getGroupedProducts(raw.map(serializeProductDecimals));
  } catch (error) {
    console.error("Failed to fetch Infitek products:", error);
  }

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-blue-600 transition-colors">Beranda</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/katalog" className="hover:text-blue-600 transition-colors">Katalog</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-900">Infitek Indonesia</span>
        </nav>

        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-8 sm:p-12 text-white relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 border border-blue-400/40 px-3.5 py-1 text-xs font-bold text-cyan-300 mb-4">
              <BadgeCheck className="w-4 h-4 text-cyan-400" />
              Distributor Resmi Infitek Indonesia
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
              Instrumen Laboratorium &amp; Analitik Infitek
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
              Penyedia instrumen laboratorium Infitek berstandar internasional ISO 9001 dan sertifikasi CE. Solusi handal untuk colony counter, timbangan analitik, shaker, dan instrumentasi preparasi pengujian mutu industri, farmasi, serta perguruan tinggi di seluruh Indonesia.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <WaLinkCTA
                href="?wa=open&source=brand_infitek_hero&text=Halo%20AndisLab,%20saya%20tertarik%20minta%20penawaran%20harga%20alat%20lab%20Infitek."
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <MessageSquare className="w-4 h-4" />
                Minta Penawaran SPH (1x24 Jam)
              </WaLinkCTA>
              <Link
                href="#produk"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-5 py-3 text-sm font-semibold text-white transition-all duration-200"
              >
                Lihat Produk ({infitekProducts.length})
              </Link>
            </div>
          </div>
        </div>

        {/* Keunggulan 4 Poin */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {[
            { title: "Garansi Resmi 1 Tahun", desc: "Didukung teknisi dan suku cadang resmi" },
            { title: "Sertifikasi ISO & CE", desc: "Standar mutu dan keselamatan operasional lab" },
            { title: "Dokumen SPJ Lengkap", desc: "Faktur Pajak PPN 11%, BAST, dan SPH resmi" },
            { title: "Kirim Cepat Seluruh RI", desc: "Packing kayu kargo aman ke seluruh daerah" },
          ].map((item, idx) => (
            <div key={idx} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kategori Highlight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
          Kategori Instrumen Infitek
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mb-6">
          Peralatan presisi untuk mikrobiologi, penimbangan analitis, dan agitasi sampel laboratorium.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kategoriHighlight.map((kat, idx) => {
            const Icon = kat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-blue-400 hover:shadow-md transition-all duration-200"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{kat.label}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{kat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daftar Produk */}
      <section id="produk" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 border-t border-slate-100">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Koleksi Produk Infitek
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Menampilkan {infitekProducts.length} produk siap penawaran resmi dan pengadaan langsung.
            </p>
          </div>
          <Link
            href="/katalog?q=Infitek"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Buka di Katalog &rarr;
          </Link>
        </div>

        {infitekProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {infitekProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500 text-sm">
            Produk Infitek sedang dalam proses sinkronisasi katalog. Hubungi tim representatif kami untuk spesifikasi dan harga khusus.
          </div>
        )}
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-100">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1 block">Pertanyaan Umum</span>
            <h2 className="text-2xl font-black text-slate-900">FAQ Pengadaan Alat Lab Infitek</h2>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-2">{item.q}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-slate-950 py-16 text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-black mb-3">
            Butuh Spesifikasi Tertentu Produk Infitek?
          </h2>
          <p className="text-slate-300 text-sm mb-8 leading-relaxed">
            Kirimkan model instrumen atau kebutuhan parameter laboratorium Anda. Tim analis kami siap menyusun Surat Penawaran Harga (SPH) resmi dan ketersediaan unit dalam 1x24 jam kerja.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <WaLinkCTA
              href="?wa=open&source=brand_infitek_footer&text=Halo%20AndisLab,%20saya%20ingin%20konsultasi%20dan%20minta%20SPH%20alat%20Infitek."
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition-all duration-200 hover:-translate-y-0.5"
            >
              <MessageSquare className="w-4 h-4" />
              Hubungi Sales via WhatsApp
            </WaLinkCTA>
            <Link
              href="/katalog"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition-all duration-200"
            >
              Jelajahi Katalog Lainnya
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
