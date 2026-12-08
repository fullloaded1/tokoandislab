/* Hallmark · page: ArticleDetail · genre: modern-minimal · macrostructure: Long Document · design-system: design.md */
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import ProductCard from "@/components/ProductCard";
import ArticleLikeButton from "@/components/ArticleLikeButton";
import ArticleViewTracker from "@/components/ArticleViewTracker";
import ArticleWaCTA from "@/components/ArticleWaCTA";
import { BookOpen, Calendar, ChevronRight, ArrowLeft, ArrowRight, Eye, User, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { cache } from "react";
import { truncateDescription } from "@/lib/seo";
import { serializeProductDecimals } from "@/lib/products";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const articles = await (prisma as any).article.findMany({
      where: { published: true },
      select: { slug: true },
    });
    return articles.map((a: { slug: string }) => ({ slug: a.slug }));
  } catch (error) {
    console.error("ArticleDetail generateStaticParams error:", error);
    return [];
  }
}

// Cache article fetching to avoid redundant database calls + serialize Prisma.Decimal for Client Components
const getArticle = cache(async (slug: string) => {
  try {
    const article = await (prisma as any).article.findUnique({
      where: { slug },
      include: {
        products: {
          select: {
            id: true,
            slug: true,
            name: true,
            category: true,
            categoryLabel: true,
            brand: true,
            model: true,
            subcategory: true,
            image: true,
            description: true,
            price: true,
            isReadyStock: true,
            isRequestPricing: true,
            variants: true,
          },
        },
      },
    });
    if (!article) return null;
    return {
      ...article,
      products: Array.isArray(article.products)
        ? article.products.map(serializeProductDecimals)
        : [],
    };
  } catch (error) {
    console.error(`ArticleDetail getArticle(${slug}) failed:`, error);
    return null;
  }
});

// Override SEO title & meta description per slug (di luar excerpt DB).
const ARTICLE_SEO: Record<string, { title: string; description: string }> = {
  "checklist-administrasi-serapan-anggaran-lab-desember-2026": {
    title: "Checklist Administrasi & Serapan Anggaran Lab Desember 2026",
    description:
      "Jadwal cut-off kargo Desember 2026 (15 Des Luar Jawa, 22 Des Jawa), checklist 6 berkas SPJ bebas temuan BPK, dan strategi pilih alat lab ready stock PPN 11%.",
  },
  "panduan-memilih-autoclave-oven-laboratorium-ready-stock": {
    title: "Panduan Memilih Autoclave & Oven Laboratorium Ready Stock 2026",
    description:
      "Panduan teknis pengadaan autoclave dan drying oven laboratorium akhir tahun: perbandingan kapasitas liter, sistem bejana tekan, sertifikasi KAN, dan dokumen SPJ.",
  },
  "strategi-penyerapan-anggaran-alat-laboratorium-akhir-tahun": {
    title: "Strategi Penyerapan Sisa Anggaran Alat Laboratorium Akhir Tahun 2026",
    description:
      "Panduan taktis PPK dan pengelola lab menyerap sisa anggaran akhir tahun: pilihan alat lab ready stock, SPJ siap audit, diskon pembayaran, dan bebas risiko SiLPA.",
  },
  "panduan-cold-chain-penyimpanan-sampel-laboratorium": {
    title: "ULT Freezer -86°C & Kulkas Vaksin Lab: Panduan + Harga 2026",
    description:
      "Lindungi sampel & vaksin Anda. Panduan memilih ULT freezer -86°C dan kulkas farmasi sesuai WHO/BPOM. Daihan original, harga transparan →",
  },
  "panduan-lengkap-titrator-otomatis-laboratorium": {
    title: "Titrator Otomatis Lab: Panduan Lengkap & Harga 2026",
    description:
      "Jenis titrator otomatis potensiometri & Karl Fischer, spesifikasi yang wajib dicek, dan kisaran harga 2026 untuk lab QC, PDAM, dan riset universitas.",
  },
  "panduan-peralatan-dasar-laboratorium-lengkap": {
    title: "Peralatan Dasar Laboratorium: Daftar Lengkap & Harga",
    description:
      "Checklist peralatan dasar lab untuk kampus, puskesmas, dan industri — dari glassware borosilikat Pyrex sampai timbangan analitik, dengan kisaran harga 2026.",
  },
  "panduan-pengadaan-alat-laboratorium-e-katalog": {
    title: "Pengadaan Alat Lab e-Katalog vs Penawaran Resmi 2026",
    description:
      "Langkah pengadaan alat laboratorium via e-Katalog/INAPROC untuk dinas, PDAM, dan instansi — plus cara membandingkan harga agar anggaran efisien dan SPJ aman.",
  },
  "panduan-alat-uji-kualitas-air-laboratorium-industri": {
    title: "Alat Uji Kualitas Air: Photometer & pH Meter Lab 2026",
    description:
      "Panduan komprehensif alat uji kualitas air laboratorium dan industri. Pelajari perbedaan photometer, pH meter, turbidimeter, serta rekomendasi Lovibond dan Milwaukee.",
  },
  "panduan-autoclave-sterilisasi-laboratorium": {
    title: "Autoclave Laboratorium: Spesifikasi, Jenis & Harga 2026",
    description:
      "Pelajari prinsip kerja autoclave, perbedaan gravity vs pre-vacuum, prosedur validasi sterilisasi, dan panduan memilih autoclave terbaik dari Daihan Labtech.",
  },
  "panduan-desain-furniture-laboratorium-modern": {
    title: "Furniture Laboratorium: Meja Lab, Fume Hood & Scrubber",
    description:
      "Bangun laboratorium yang aman dan memenuhi standar internasional. Pelajari cara mendesain layout lab, memilih meja laboratorium, fume hood, dan sistem ventilasi wet scrubber.",
  },
  "panduan-lengkap-micropipette-laboratorium": {
    title: "Micropipette Laboratorium: Panduan Memilih & Kalibrasi",
    description:
      "Alat pengukur volume cairan presisi tinggi mikro-liter. Pelajari perbedaan micropipette single dan multi channel, teknik pipetting, serta jadwal kalibrasi resmi.",
  },
  "panduan-lengkap-biosafety-cabinet-laboratorium": {
    title: "Biosafety Cabinet (BSC): Spesifikasi & Panduan Memilih",
    description:
      "Peralatan wajib laboratorium mikrobiologi dan kultur sel. Pelajari perbedaan BSC Kelas I, II Tipe A2/B2, Kelas III, dan cara memverifikasi sertifikasi aliran udara HEPA.",
  },
  "perbedaan-inkubator-dan-oven-laboratorium": {
    title: "Inkubator vs Oven Laboratorium: Perbedaan & Fungsi Alat",
    description:
      "Sering bingung membedakan inkubator dan oven laboratorium? Pelajari perbedaan fungsi, suhu, sistem pemanasan, dan kegunaannya untuk riset mikrobiologi maupun pengeringan.",
  },
  "panduan-memilih-spektrofotometer-laboratorium": {
    title: "Spektrofotometer Lab: Panduan Memilih & Spesifikasi",
    description:
      "Panduan memilih spektrofotometer UV-Vis single beam vs double beam. Pelajari spesifikasi rentang panjang gelombang, bandwidth, dan rekomendasi alat akurasi tinggi.",
  },
  "panduan-timbangan-analitik-laboratorium": {
    title: "Timbangan Analitik Lab: Panduan Memilih & Harga 2026",
    description:
      "Pilih timbangan analitik yang tepat: perbedaan 0,1 mg vs 0,01 mg, kalibrasi sesuai ISO 17025/BSNI, dan rekomendasi Aczet ready stock untuk lab farmasi & riset →",
  },
  "panduan-ph-meter-laboratorium": {
    title: "pH Meter Lab: Panduan Memilih, Kalibrasi & Harga 2026",
    description:
      "Cara memilih pH meter laboratorium: portable vs bench, kalibrasi buffer 3 titik, perawatan elektroda, dan rekomendasi Milwaukee & Lovibond untuk PDAM, farmasi, dan riset →",
  },
  "panduan-centrifuge-laboratorium": {
    title: "Centrifuge Laboratorium: Jenis, RPM vs RCF & Panduan Memilih",
    description:
      "Panduan lengkap centrifuge lab: perbedaan microcentrifuge, refrigerated, dan high-speed, cara konversi RPM ke RCF, keselamatan penggunaan, dan rekomendasi per tipe lab →",
  },
  "panduan-memilih-water-bath-laboratorium": {
    title: "Water Bath Laboratorium: Jenis, Presisi Suhu & Panduan 2026",
    description:
      "Panduan memilih water bath lab: water bath sirkulasi vs non-sirkulasi, shaking bath, kontrol suhu PID, proteksi dry-run, dan rekomendasi Daihan Labtech →",
  },
  "panduan-kalibrasi-perawatan-alat-laboratorium": {
    title: "5 Kesalahan Perawatan Alat Lab yang Bikin Rugi Jutaan Rupiah",
    description:
      "Pelajari 5 kesalahan fatal perawatan alat laboratorium: dari kelalaian kalibrasi, pembersihan salah, hingga overload centrifuge. Lindungi investasi lab Anda bersama AndisLab.",
  },
  "panduan-spj-pengadaan-alat-laboratorium": {
    title: "Panduan SPJ Pengadaan Alat Laboratorium Pemerintah 2026",
    description:
      "Daftar 11 dokumen wajib SPJ pengadaan alat lab, perbandingan e-Katalog LKPP vs Pengadaan Langsung, dan checklist anti-temuan BPK untuk instansi pemerintah.",
  },
  "panduan-memilih-incubator-laboratorium": {
    title: "Inkubator Laboratorium: Jenis, Spesifikasi & Panduan 2026",
    description:
      "Panduan memilih inkubator lab mikrobiologi vs BOD vs CO2 incubator. Pelajari sistem pemanasan konveksi alami vs forced air dan rekomendasi Daihan & Yamato.",
  },
  "smart-lab-2026-alat-laboratorium-terintegrasi-otomatis": {
    title: "Smart Lab 2026: Alat Lab Terintegrasi IoT, Otomasi & AI",
    description:
      "Modernisasi laboratorium dengan alat lab terintegrasi IoT, monitoring otomatis, dan AI. Pahami strategi efisiensi dan pemilihan alat masa depan bersama AndisLab.",
  },
  "memilih-timbangan-analitik-jangan-hanya-melihat-resolusi": {
    title: "Memilih Timbangan Analitik: Jangan Hanya Melihat Resolusi",
    description:
      "Timbangan 0,1 mg belum tentu tepat untuk semua lab. Pahami kapasitas, repeatability, minimum weight, dan kalibrasi sebelum membeli untuk investasi efisien.",
  },
  "panduan-memilih-timbangan-analitis-presisi-2026": {
    title: "Panduan Memilih Timbangan Analitis Presisi Lab 2026 | AndisLab",
    description:
      "Panduan praktis memilih timbangan analitis presisi 0.1mg & microbalance, fitur internal calibration, dan kepatuhan ISO/GLP untuk industri & farmasi.",
  },
  "daftar-alat-laboratorium-wajib-standar-sekolah-dan-perguruan-tinggi": {
    title: "Daftar Alat Lab Wajib Standar Sekolah & Perguruan Tinggi 2026",
    description:
      "Checklist pengadaan peralatan laboratorium esensial untuk SMA, SMK, dan universitas sesuai standar kurikulum, keselamatan kerja & efisiensi SPJ.",
  },
  "perbandingan-brand-alat-lab-aczet-daihan-lovibond-milwaukee-yamato": {
    title: "Perbandingan Brand Alat Lab: Aczet, Daihan, Lovibond, Milwaukee & Yamato",
    description:
      "Ulasan perbandingan spesialisasi brand alat lab internasional (Aczet, Daihan, Lovibond, Milwaukee, Yamato) untuk rekomendasi anggaran & aplikasi lab Anda.",
  },
  "panduan-lengkap-ph-meter-laboratorium": {
    title: "Panduan Lengkap pH Meter Lab: Prinsip, Kalibrasi & Harga 2026",
    description:
      "Pelajari prinsip kerja pH meter laboratorium, perbedaan jenis elektroda kaca, teknik kalibrasi buffer 3 titik yang benar, dan rekomendasi alat akurat.",
  },
  "pentingnya-kalibrasi-alat-uji-kualitas-air": {
    title: "Pentingnya Kalibrasi & Perawatan Alat Uji Kualitas Air | AndisLab",
    description:
      "Cegah drift pembacaan fotometer & pH meter. Panduan perawatan harian kuvet, penyimpanan elektroda, dan jadwal kalibrasi KAN ISO 17025.",
  },
};

// FAQPage schema per-slug (di luar konten Markdown). Emit hanya bila slug punya entri.
const ARTICLE_FAQ: Record<string, { q: string; a: string }[]> = {
  "panduan-spj-pengadaan-alat-laboratorium": [
    {
      q: "Dokumen apa saja yang wajib disiapkan penyedia untuk SPJ pengadaan alat lab?",
      a: "Surat Penawaran Harga resmi ber-KOP, Invoice bermaterai, Faktur Pajak standar (e-Faktur PPN 11%), Berita Acara Serah Terima (BAST), Berita Acara Pemeriksaan Barang (BAPB), Kuitansi sah, Surat Jalan pengiriman, dan Kartu Garansi/Sertifikat Kalibrasi.",
    },
    {
      q: "Kapan instansi dapat menggunakan Pengadaan Langsung (PL) dibanding e-Katalog?",
      a: "Pengadaan Langsung non-katalog dapat dilakukan untuk pagu s.d. Rp 200 juta apabila produk alat laboratorium atau spesifikasi khusus yang dibutuhkan belum tersedia di etalase Katalog Elektronik, dengan tetap melampirkan minimal 2-3 penawaran pembanding.",
    },
    {
      q: "Apakah AndisLab dapat memberikan penawaran resmi pembanding dalam 1 hari kerja?",
      a: "Ya. Tim sales B2B AndisLab siap menerbitkan Surat Penawaran Harga resmi ber-KOP lengkap dengan spesifikasi teknis dan legalitas perusahaan dalam waktu 1x24 jam kerja.",
    },
  ],
  "panduan-memilih-incubator-laboratorium": [
    {
      q: "Kapan memilih inkubator konveksi alami dibanding konveksi paksa (forced air)?",
      a: "Konveksi alami (natural convection) dipilih jika Anda menginkubasi sampel pada cawan petri terbuka atau media yang mudah mengering karena aliran udaranya sangat lembut tanpa blower.",
    },
    {
      q: "Berapa toleransi suhu yang baik untuk inkubator mikrobiologi?",
      a: "Inkubator mikrobiologi berkualitas memiliki stabilitas kontrol suhu digital PID minimal ±0.2°C hingga ±0.3°C dan keseragaman suhu antar rak tidak lebih dari ±0.5°C.",
    },
    {
      q: "Apakah inkubator laboratorium perlu dikalibrasi berkala?",
      a: "Ya, inkubator wajib dikalibrasi dan divalidasi pemetaan suhunya minimal satu tahun sekali menggunakan sensor terstandarisasi ISO 17025 agar hasil uji mikrobiologi diakui secara sah oleh KAN dan BPOM.",
    },
  ],
  "panduan-memilih-water-bath-laboratorium": [
    {
      q: "Kapan harus menggunakan Water Bath Sirkulasi dibandingkan Water Bath Konvensional?",
      a: "Water bath sirkulasi (circulating bath) wajib dipilih jika pengujian memerlukan keseragaman dan presisi suhu sangat ketat (toleransi ±0.05°C hingga ±0.1°C), seperti pada uji kinetika enzim, serologi, viskositas, atau kalibrasi sensor.",
    },
    {
      q: "Mengapa dilarang menggunakan air keran biasa pada water bath laboratorium?",
      a: "Air keran mengandung mineral kalsium dan magnesium tinggi yang cepat mengendap menjadi kerak (scaling). Kerak ini melapisi elemen pemanas, mengurangi efisiensi termal, dan merusak sensor suhu. Selalu gunakan air deionisasi (DI water) atau aquadest.",
    },
    {
      q: "Apakah AndisLab melayani pengadaan water bath resmi dan e-Katalog LKPP?",
      a: "Ya, AndisLab menyediakan water bath, circulating bath, dan shaking bath bergaransi resmi dari merek terkemuka seperti Daihan Labtech, lengkap dengan faktur pajak dan dukungan pengadaan e-Katalog / LPSE.",
    },
  ],
  "panduan-pengadaan-alat-laboratorium-e-katalog": [
    {
      q: "Apakah pembelian via e-Katalog wajib untuk instansi pemerintah?",
      a: "E-purchasing melalui Katalog Elektronik adalah metode yang diprioritaskan untuk produk yang sudah tayang di katalog, namun instansi tetap berkewajiban memastikan harga terbaik — membandingkan penyedia di dalam katalog maupun penawaran pembanding adalah bagian dari kewajaran harga.",
    },
    {
      q: "Bagaimana cara memastikan harga di e-Katalog wajar?",
      a: "Bandingkan harga tayang beberapa penyedia untuk model persis yang sama, dan minta penawaran langsung dari penyedia di luar katalog sebagai pembanding. Dokumentasikan perbandingan ini sebagai bagian dari berkas pengadaan.",
    },
    {
      q: "Apakah AndisLab terdaftar di e-Katalog / INAPROC?",
      a: "Ya, AndisLab (PT Andis Sentral Laboratorium) terdaftar di Katalog Elektronik INAPROC: katalog.inaproc.id/andis-sentral-laboratorium. Kami juga melayani penawaran langsung yang untuk banyak model Daihan lebih rendah dari harga tayang e-Katalog.",
    },
    {
      q: "Dokumen apa saja yang disiapkan AndisLab untuk SPJ?",
      a: "Penawaran resmi ber-kop, invoice, surat jalan, legalitas perusahaan (NPWP, NIB), spesifikasi teknis, dan dokumen pendukung lain sesuai kebutuhan berkas pengadaan instansi Anda.",
    },
    {
      q: "Berapa lama proses dari penawaran sampai barang tiba?",
      a: "Penawaran resmi terbit dalam 1 hari kerja. Unit ready stock dikirim 1–3 hari kerja setelah PO/pembayaran dengan pengiriman mudah dan cepat ke seluruh Indonesia.",
    },
  ],
  "smart-lab-2026-alat-laboratorium-terintegrasi-otomatis": [
    {
      q: "Apa keuntungan utama menerapkan konsep Smart Lab di laboratorium pengujian?",
      a: "Keuntungan utamanya adalah integritas data pengujian (traceability 100% tanpa salah catat manual), efisiensi waktu preparasi dan analisis hingga 40-60%, serta penurunan risiko human error secara signifikan.",
    },
    {
      q: "Apakah instrumen laboratorium yang sudah ada bisa dihubungkan ke sistem smart lab?",
      a: "Banyak instrumen modern dengan port RS-232, USB, atau Ethernet dapat diintegrasikan ke LIMS atau sistem pemantauan terpusat menggunakan modul konverter IoT industri.",
    },
    {
      q: "Apakah AndisLab menyediakan alat laboratorium yang mendukung integrasi LIMS?",
      a: "Ya, AndisLab menyediakan timbangan analitik, moisture analyzer, oven, dan inkubator yang dilengkapi antarmuka komunikasi data untuk integrasi sistem informasi lab dan audit trail.",
    },
  ],
  "memilih-timbangan-analitik-jangan-hanya-melihat-resolusi": [
    {
      q: "Mengapa resolusi tinggi (0,1 mg atau 0,01 mg) tidak selalu disarankan untuk semua laboratorium?",
      a: "Karena semakin tinggi resolusi pembacaan, timbangan menjadi semakin sensitif terhadap getaran mikro, aliran udara AC, dan listrik statis. Tanpa ruangan stabil dan meja marmer anti-vibrasi khusus, angka timbangan akan terus melompat (drifting) dan menyulitkan operator.",
    },
    {
      q: "Kapan laboratorium wajib memilih timbangan dengan kalibrasi internal otomatis?",
      a: "Kalibrasi internal otomatis (isoCAL) sangat disarankan untuk lab yang menerapkan standar ISO/IEC 17025, GMP, atau CPOB farmasi di mana fluktuasi suhu ruangan berpotensi memicu deviasi pengukuran.",
    },
    {
      q: "Apakah AndisLab melayani pengadaan timbangan analitik bersertifikat kalibrasi KAN?",
      a: "Ya, AndisLab menyediakan unit timbangan analitik original bergaransi resmi beserta sertifikasi kalibrasi terakreditasi KAN untuk kebutuhan audit dan akreditasi lab Anda.",
    },
  ],
};

// Per-slug inline "Lihat Juga" links injected after article body (no DB change needed).
const ARTICLE_INTERNAL_LINKS: Record<string, { href: string; label: string; desc: string }[]> = {
  "panduan-timbangan-analitik-laboratorium": [
    {
      href: "/katalog/analytical-balance-cy285c-aczet",
      label: "Analytical Balance Aczet CY285C (0,1 mg)",
      desc: "Timbangan analitik 220g readability 0,1 mg — ready stock, kalibrasi internal, cocok lab farmasi & universitas",
    },
    {
      href: "/katalog/infitek-analytical-balance-ba-n503",
      label: "Analytical Balance Infitek BA-N503",
      desc: "Alternatif timbangan analitik readability 0,1 mg — ready stock dengan harga kompetitif",
    },
    {
      href: "/ready-stock",
      label: "Cek Semua Timbangan Ready Stock",
      desc: "Lihat stok timbangan analitik dan presisi yang tersedia — pengiriman 1–3 hari kerja",
    },
  ],
  "panduan-cold-chain-penyimpanan-sampel-laboratorium": [
    {
      href: "/katalog/daihan-ldf-9010u-ultra-low-temp-freezer",
      label: "Upright ULT Freezer LDF-9010U (-86°C)",
      desc: "Freezer ultra rendah tegak 500L — ready stock untuk biobank dan sampel biologis",
    },
    {
      href: "/katalog/daihan-lcv-203gr-vaccine-pharmacy-refrigerator",
      label: "Vaccine & Pharmacy Refrigerator LCV-203GR",
      desc: "Kulkas vaksin +2°C~+8°C sesuai standar WHO PQS, ready stock",
    },
    {
      href: "/ready-stock",
      label: "Cek Semua Alat Cold Chain Ready Stock",
      desc: "Produk cold chain tersedia ready stock — pengiriman 1–3 hari kerja ke seluruh Indonesia",
    },
  ],
  "panduan-ph-meter-laboratorium": [
    {
      href: "/milwaukee",
      label: "Distributor Milwaukee Instruments Indonesia",
      desc: "pH meter, conductivity meter, dan DO meter Milwaukee original — garansi resmi, elektroda & buffer solution tersedia",
    },
    {
      href: "/lovibond",
      label: "Distributor Lovibond Indonesia",
      desc: "Photometer, turbidimeter, dan alat uji kualitas air Lovibond original dengan reagen resmi",
    },
    {
      href: "/katalog?q=ph+meter",
      label: "Cek Semua pH Meter di Katalog",
      desc: "Lihat pilihan pH meter portable dan bench yang tersedia — harga live dan status stok",
    },
  ],
  "panduan-centrifuge-laboratorium": [
    {
      href: "/katalog?q=centrifuge",
      label: "Cek Semua Centrifuge di Katalog",
      desc: "Microcentrifuge, refrigerated centrifuge, dan general purpose centrifuge — harga live",
    },
    {
      href: "/daihan-labtech",
      label: "Distributor Daihan Labtech Indonesia",
      desc: "Inkubator, autoclave, oven, dan water bath Daihan — ready stock, harga di bawah e-Katalog",
    },
    {
      href: "/katalog",
      label: "Lihat Semua Alat Laboratorium",
      desc: "1.000+ produk lab dari distributor resmi — penawaran 1 hari kerja",
    },
  ],
  "panduan-memilih-water-bath-laboratorium": [
    {
      href: "/daihan-labtech",
      label: "Distributor Daihan Labtech Indonesia",
      desc: "Water bath, circulating bath, incubator, dan oven Daihan — bergaransi resmi dengan harga kompetitif",
    },
    {
      href: "/katalog?q=water+bath",
      label: "Cek Water Bath di Katalog AndisLab",
      desc: "Lihat pilihan water bath presisi dengan berbagai kapasitas volume (6L s.d. 30L)",
    },
    {
      href: "/ready-stock",
      label: "Cek Produk Laboratorium Ready Stock",
      desc: "Instrumen lab siap kirim 1–3 hari kerja ke seluruh Indonesia",
    },
  ],
  "panduan-spj-pengadaan-alat-laboratorium": [
    {
      href: "/pemerintah",
      label: "Layanan Pengadaan Instansi & e-Katalog",
      desc: "Panduan lengkap alur pemesanan resmi, transparansi harga, dan berkas SPJ untuk instansi pemerintah",
    },
    {
      href: "/katalog",
      label: "Katalog Alat Laboratorium Resmi",
      desc: "1.000+ produk instrumen dan consumables lab dengan spesifikasi lengkap untuk penyusunan HPS",
    },
    {
      href: "/ready-stock",
      label: "Instrumen Lab Siap Kirim (Anti-Indent)",
      desc: "Hindari keterlambatan realisasi anggaran dengan produk ready stock terkirim dalam 1–3 hari kerja",
    },
  ],
  "panduan-memilih-incubator-laboratorium": [
    {
      href: "/daihan-labtech",
      label: "Distributor Daihan Labtech Indonesia",
      desc: "Inkubator mikrobiologi seri LIB dan refrigerated incubator seri LBI dengan garansi resmi principal",
    },
    {
      href: "/katalog?q=incubator",
      label: "Cek Pilihan Inkubator di Katalog",
      desc: "Lihat varian kapasitas 50L, 105L, 150L hingga 300L dengan sistem pemanas PID digital",
    },
    {
      href: "/solusi/farmasi",
      label: "Solusi Laboratorium Farmasi & Mikrobiologi",
      desc: "Peralatan lab berstandar CPOB/GLP lengkap dengan dukungan instalasi dan sertifikasi kalibrasi KAN",
    },
  ],
  "smart-lab-2026-alat-laboratorium-terintegrasi-otomatis": [
    {
      href: "/katalog/analytical-balance-cy285c-aczet",
      label: "Analytical Balance Aczet CY285C (RS232/USB Ready)",
      desc: "Timbangan analitik presisi dengan port koneksi digital untuk integrasi pencatatan data otomatis",
    },
    {
      href: "/katalog/yamato-incubator-ic413c",
      label: "Incubator Yamato IC413C Digital",
      desc: "Inkubator digital dengan kontrol suhu mikroprosesor PID untuk kestabilan kultur lab",
    },
    {
      href: "/katalog",
      label: "Jelajahi Katalog Alat Laboratorium AndisLab",
      desc: "Temukan 1.000+ pilihan instrumen lab dengan spesifikasi mutakhir dan garansi resmi",
    },
  ],
  "memilih-timbangan-analitik-jangan-hanya-melihat-resolusi": [
    {
      href: "/katalog/analytical-balance-cy285c-aczet",
      label: "Analytical Balance Aczet CY285C (0,1 mg)",
      desc: "Timbangan analitik 220g readability 0,1 mg — ready stock, kalibrasi internal, cocok untuk lab farmasi & riset",
    },
    {
      href: "/katalog/infitek-analytical-balance-ba-n503",
      label: "Analytical Balance Infitek BA-N503",
      desc: "Alternatif timbangan analitik readability 0,1 mg dengan harga kompetitif dan pelindung angin kaca",
    },
    {
      href: "/ready-stock",
      label: "Cek Semua Timbangan Ready Stock",
      desc: "Instrumen timbangan analitik dan presisi yang siap kirim 1–3 hari kerja",
    },
  ],
  "panduan-lengkap-ph-meter-laboratorium": [
    {
      href: "/milwaukee",
      label: "Distributor Milwaukee Instruments Indonesia",
      desc: "pH meter bench & portable Milwaukee original dengan garansi resmi dan elektroda lengkap",
    },
    {
      href: "/katalog?q=ph+meter",
      label: "Cek Semua Pilihan pH Meter di Katalog",
      desc: "Bandingkan spesifikasi dan harga pH meter laboratorium ready stock",
    },
    {
      href: "/ready-stock",
      label: "Alat Laboratorium Siap Kirim",
      desc: "Unit ready stock pengiriman 1–3 hari kerja ke seluruh Indonesia",
    },
  ],
  "pentingnya-kalibrasi-alat-uji-kualitas-air": [
    {
      href: "/lovibond",
      label: "Distributor Lovibond Indonesia",
      desc: "Photometer, turbidimeter, dan reaktor COD Lovibond resmi untuk uji kualitas air",
    },
    {
      href: "/katalog?q=uji+kualitas+air",
      label: "Katalog Alat Pengujian Kualitas Air & Lingkungan",
      desc: "Temukan instrumen analisis air limbah, air minum, dan industri",
    },
    {
      href: "/solusi/pengolahan-air",
      label: "Solusi Laboratorium Pengolahan Air & PDAM",
      desc: "Paket instrumen lengkap untuk pengujian parameter air sesuai standar baku mutu",
    },
  ],
};

export async function generateMetadata(
  props: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await getArticle(slug);
  if (!article || !article.published) return {};

  const seo = ARTICLE_SEO[slug];
  const ogImageUrl = article.image
    ? (article.image.startsWith("http")
        ? article.image
        : `https://www.andislab.com${article.image.startsWith("/") ? "" : "/"}${article.image}`)
    : "https://www.andislab.com/logo.png";

  return {
    title: seo?.title ?? `${article.title} - AndisLab`,
    description: truncateDescription(seo?.description ?? (article.excerpt || "Baca artikel selengkapnya di AndisLab.")),
    openGraph: {
      title: `${article.title} - AndisLab`,
      description: article.excerpt || "Baca artikel selengkapnya di AndisLab.",
      type: "article",
      publishedTime: article.createdAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} - AndisLab`,
      description: article.excerpt || "Baca artikel selengkapnya di AndisLab.",
      images: [ogImageUrl],
    },
    alternates: {
      canonical: `https://www.andislab.com/artikel/${article.slug}`,
    },
  };
}

export default async function ArticleDetailPage(
  props: { params: Promise<{ slug: string }> }
) {
  const { slug } = await props.params;
  const article = await getArticle(slug);

  if (!article || !article.published || !article.content) {
    notFound();
  }

  let relatedArticles = await (prisma as any).article.findMany({
    where: {
      published: true,
      category: article.category,
      slug: { not: article.slug },
    },
    take: 3,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      image: true,
      createdAt: true,
    },
  });

  if (relatedArticles.length < 3) {
    const fallbackArticles = await (prisma as any).article.findMany({
      where: {
        published: true,
        slug: { notIn: [article.slug, ...relatedArticles.map((a: any) => a.slug)] },
      },
      take: 3 - relatedArticles.length,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        image: true,
        createdAt: true,
      },
    });
    relatedArticles = [...relatedArticles, ...fallbackArticles];
  }

  return (
    <>
      {/* View tracker – fires once on mount */}
      <ArticleViewTracker slug={article.slug} />
      {/* Schema.org BlogPosting Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: article.title,
            description: article.excerpt || "",
            image: article.image
              ? article.image.startsWith("http")
                ? article.image
                : `https://www.andislab.com${article.image}`
              : "https://www.andislab.com/logo.png",
            datePublished: article.createdAt.toISOString(),
            dateModified: article.updatedAt.toISOString(),
            author: {
              "@type": "Person",
              name: (article as any).authorName || "Tim Redaksi AndisLab",
              url: "https://www.andislab.com/tentang",
            },
            publisher: {
              "@type": "Organization",
              name: "AndisLab",
              logo: {
                "@type": "ImageObject",
                url: "https://www.andislab.com/logo.png",
              },
            },
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": `https://www.andislab.com/artikel/${article.slug}`,
            },
          }),
        }}
      />

      {/* Schema.org BreadcrumbList Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Beranda",
                item: "https://www.andislab.com",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Artikel",
                item: "https://www.andislab.com/artikel",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: article.title,
                item: `https://www.andislab.com/artikel/${article.slug}`,
              },
            ],
          }),
        }}
      />

      {/* FAQPage Structured Data — hanya untuk artikel yang punya daftar FAQ */}
      {ARTICLE_FAQ[article.slug] && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: ARTICLE_FAQ[article.slug].map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            }),
          }}
        />
      )}

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 font-semibold mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus)] rounded-sm">
            Beranda
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href="/artikel" className="hover:text-blue-600 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus)] rounded-sm">
            Artikel
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0 text-slate-300" />
          <span className="text-slate-600 truncate max-w-[200px] sm:max-w-xs md:max-w-md">
            {article.title}
          </span>
        </nav>

        {/* Back link */}
        <Link
          href="/artikel"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-800 mb-6 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus)] rounded-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Artikel
        </Link>

        {/* Article Container */}
        <article className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6 sm:p-10 mb-12">
          {/* Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-400 font-semibold mb-4">
              <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                  <User className="h-4 w-4 text-blue-600" />
                  {(article as any).authorName || "Tim Redaksi AndisLab"}
                </span>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <span className="inline-flex items-center gap-1 text-slate-600 text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Ditinjau oleh Tim Teknisi Khusus Lab
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(article.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span className="inline-flex items-center gap-1.5" title="Jumlah dilihat">
                <Eye className="h-4 w-4" />
                {article.viewCount.toLocaleString("id-ID")} kali dilihat
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed italic border-l-4 border-slate-200 pl-4 py-1">
                {article.excerpt}
              </p>
            )}
            <div className="mt-5">
              <ArticleLikeButton slug={article.slug} initialLikeCount={article.likeCount} />
            </div>
          </header>

          {/* Cover image */}
          {article.image && (
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-50 mb-8 border border-slate-100 shadow-inner">
              <Image
                src={article.image}
                alt={article.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 900px"
              />
            </div>
          )}

          {/* Main content with custom rendered Markdown elements */}
          <div className="prose max-w-none text-slate-700 leading-relaxed font-normal text-base sm:text-lg space-y-6">
            <ReactMarkdown
              components={{
                h2: ({ node, ...props }) => (
                  <h2
                    className="text-xl sm:text-2xl font-bold text-slate-900 mt-10 mb-4 tracking-tight border-b border-slate-100 pb-2"
                    {...props}
                  />
                ),
                h3: ({ node, ...props }) => (
                  <h3 className="text-lg sm:text-xl font-bold text-slate-800 mt-8 mb-3" {...props} />
                ),
                p: ({ node, ...props }) => <p className="mb-4 text-slate-650" {...props} />,
                ul: ({ node, ...props }) => (
                  <ul className="list-disc pl-6 mb-6 space-y-2 text-slate-650" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal pl-6 mb-6 space-y-2 text-slate-650" {...props} />
                ),
                li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                a: ({ node, ...props }) => (
                  <a className="text-blue-600 hover:text-blue-800 font-semibold underline underline-offset-2" {...props} />
                ),
                blockquote: ({ node, ...props }) => (
                  <blockquote
                    className="border-l-4 border-blue-500 pl-4 py-1 my-6 italic text-slate-500 bg-blue-50/30 rounded-r-lg"
                    {...props}
                  />
                ),
                table: ({ node, ...props }) => (
                  <div className="overflow-x-auto my-6 border border-slate-200 rounded-xl">
                    <table className="w-full text-left border-collapse text-sm text-slate-600" {...props} />
                  </div>
                ),
                thead: ({ node, ...props }) => <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-800" {...props} />,
                th: ({ node, ...props }) => <th className="px-4 py-3 border-r border-slate-200" {...props} />,
                td: ({ node, ...props }) => <td className="px-4 py-3 border-r border-b border-slate-100" {...props} />,
              }}
            >
              {article.content}
            </ReactMarkdown>
          </div>

          {/* Inline "Lihat Juga" internal links — per slug */}
          {ARTICLE_INTERNAL_LINKS[article.slug] && (
            <div className="mt-8 border border-blue-100 bg-blue-50/40 rounded-2xl p-5">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">Lihat Juga</p>
              <ul className="space-y-3">
                {ARTICLE_INTERNAL_LINKS[article.slug].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="group flex items-start gap-2.5">
                      <span className="mt-0.5 text-blue-400 shrink-0 text-sm">→</span>
                      <span>
                        <span className="font-semibold text-blue-700 group-hover:underline text-sm">{link.label}</span>
                        <span className="block text-xs text-slate-500 mt-0.5">{link.desc}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Dynamic WhatsApp CTA Banner */}
          <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-600 rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden mt-12 border border-emerald-550/20">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/5 translate-x-8 -translate-y-8" />
            <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 -translate-x-8 translate-y-8" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h3 className="text-lg sm:text-xl font-bold mb-1.5">Butuh Konsultasi Spesifikasi Alat Lab?</h3>
                <p className="text-emerald-100 text-xs sm:text-sm max-w-xl leading-relaxed">
                  Konsultasikan kebutuhan teknis, negosiasi harga, atau minta surat penawaran resmi (RFQ) untuk produk yang dibahas dalam artikel ini.
                </p>
              </div>
              <ArticleWaCTA title={article.title} slug={article.slug} />
            </div>
          </div>
        </article>

        {/* Recommended products section */}
        {article.products.length > 0 && (
          <section className="border-t border-slate-150 pt-12 mb-16">
            <div className="mb-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 mb-2 border border-emerald-100">
                🔬 Produk Terkait
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Rekomendasi Alat Laboratorium
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Alat laboratorium berkualitas tinggi yang dibahas atau direkomendasikan dalam artikel ini.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {article.products.map((product: any) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </div>
          </section>
        )}

        {/* Related Articles section */}
        {relatedArticles.length > 0 && (
          <section className="border-t border-slate-200 pt-12 mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 mb-2 border border-blue-100">
                  📚 Baca Juga
                </span>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  Artikel Terkait
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Temukan wawasan dan panduan spesifikasi alat laboratorium lainnya.
                </p>
              </div>
              <Link
                href="/artikel"
                className="hidden sm:inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Semua Artikel
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((relArticle: any) => (
                <article
                  key={relArticle.id}
                  className="group flex flex-col bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all duration-200 overflow-hidden"
                >
                  <Link href={`/artikel/${relArticle.slug}`} className="relative aspect-video w-full bg-slate-50 overflow-hidden block border-b border-slate-100">
                    {relArticle.image ? (
                      <Image
                        src={relArticle.image}
                        alt={relArticle.title}
                        fill
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-100">
                        <BookOpen className="h-8 w-8 text-slate-300" />
                      </div>
                    )}
                  </Link>
                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 block">
                      {new Date(relArticle.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug">
                      <Link href={`/artikel/${relArticle.slug}`}>{relArticle.title}</Link>
                    </h3>
                    <div className="mt-auto pt-4 border-t border-slate-100/50">
                      <Link
                        href={`/artikel/${relArticle.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                      >
                        Baca Artikel
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            
            <div className="mt-6 flex justify-center sm:hidden">
              <Link
                href="/artikel"
                className="w-full justify-center inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Lihat Semua Artikel
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
