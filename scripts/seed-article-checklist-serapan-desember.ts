import { PrismaClient, ContentPillar, FunnelStage } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding article: Checklist Administrasi & Strategi Serapan Anggaran Lab Desember 2026...");

  const slug = "checklist-administrasi-serapan-anggaran-lab-desember-2026";
  const title =
    "Checklist Administrasi & Strategi Serapan Anggaran Lab Desember 2026: Panduan PO, BAST & Pengiriman Anti-Terlambat";
  const excerpt =
    "Tersisa kurang dari 4 minggu sebelum tutup buku anggaran 2026! Simak jadwal cut-off kargo nasional, checklist 6 dokumen SPJ wajib audit BPK, dan strategi memilih alat laboratorium ready stock agar BAST & SPM/SP2D tuntas sebelum Desember berakhir.";

  const content = `Memasuki penghujung November hingga Desember 2026, Pejabat Pembuat Komitmen (PPK), Pejabat Pengadaan (PP), serta Kepala Laboratorium di universitas negeri, RSUD, balai riset, hingga dinas pemerintah berpacu dengan **batas akhir penerbitan SPM/SP2D dan Berita Acara Serah Terima (BAST) tahun anggaran 2026**.

Kesalahan terbesar pada fase akhir tahun bukan pada keterlambatan pencairan dana, melainkan **memesan alat laboratorium berstatus impor inden (6–12 minggu)** sehingga barang fisik belum tiba di gudang saat batas tutup buku — memicu risiko temuan audit BPK atau hangusnya anggaran (*SiLPA*).

Panduan praktis ini merangkum jadwal krusial kargo nasional Desember 2026 serta checklist administrasi SPJ agar serapan anggaran laboratorium Anda berjalan aman, legal, dan tuntas 100%.

---

## 1. Jadwal Cut-Off Pengiriman Kargo Akhir Tahun 2026

Pada bulan Desember, antrean ekspedisi darat, laut, dan udara nasional meningkat tajam menjelang libur Natal dan Tahun Baru. Untuk memastikan unit fisik tiba, terpasang, lolos uji fungsi, dan BAST ditandatangani tepat waktu, perhatikan batas akhir penerbitan PO berikut:

* **Pengiriman Luar Pulau Jawa (Sumatera, Kalimantan, Sulawesi, Bali, NTT/NTB, Papua):**  
  Batas akhir PO & konfirmasi alokasi stok: **15 Desember 2026**.
* **Pengiriman Pulau Jawa, Jabodetabek, & DIY:**  
  Batas akhir PO & konfirmasi alokasi stok: **22 Desember 2026**.

> **Tips Anti-Terlambat:** Pastikan seluruh unit yang dibeli pada Fase 2 Serapan Anggaran berstatus **Ready Stock Fisik di Gudang Indonesia** (seperti gudang AndisLab Jabodetabek) dan dapat dilakukan *video call* inspeksi fisik unit sebelum kontrak/PO diteken.

---

## 2. Checklist 6 Berkas SPJ Wajib Bebas Temuan Audit BPK / Inspektorat

Sebelum menerbitkan Purchase Order (PO) atau klik beli di e-Katalog INAPROC, pastikan penyedia mampu menyiapkan keenam dokumen berikut secara simultan bersama pengiriman barang:

1. **Surat Penawaran Harga (SPH) Resmi Ber-KOP (1×24 Jam):** Mencantumkan spesifikasi teknis lengkap, tipe/model, masa berlaku harga, dan rincian DPP + **PPN 11%**.
2. **Faktur Pajak Elektronik (e-Faktur PPN 11%):** Diterbitkan resmi oleh badan usaha PKP dengan NPWP perusahaan yang terverifikasi.
3. **Berita Acara Serah Terima (BAST) & Surat Jalan Fisik:** Disesuaikan dengan format tata naskah instansi/kampus penerima.
4. **Berita Acara Uji Fungsi & Instalasi (*Commissioning Report*):** Bukti objektif bahwa alat telah dinyalakan, diuji parameter suhu/akurasi, dan beroperasi normal di laboratorium.
5. **Sertifikat Kalibrasi Pabrikan & Fasilitasi Kalibrasi KAN:** Menjamin ketertelusuran standar mutu (terutama untuk autoclave, oven, incubator, dan timbangan analitik).
6. **Kartu Garansi Resmi 12 Bulan & LOA/COO Prinsipal:** Membuktikan keaslian barang (*100% original*) dari prinsipal resmi seperti **Daihan Labtech**, **Yamato Scientific**, **Infitek**, **Lovibond**, **Aczet**, dan **Milwaukee**.

---

## 3. Strategi Alokasi Sisa Anggaran Berdasarkan Plafon Dana

Agar serapan anggaran tepat guna dan langsung meningkatkan kapasitas pengujian lab pada Januari 2027, berikut pemetaan cepat instrumen ready stock berdasarkan kisaran pagu:

* **Pagu Rp 5 Juta – Rp 25 Juta (Pengadaan Langsung Cepat):**  
  Ideal untuk instrumen dasar & QC harian seperti *Colony Counter Digital Infitek CC-J2S*, *Analytical Balance BA-N503*, *Linear Shaker SHK-L710*, pH meter benchtop, dan water bath. Lihat etalase **[Brand Resmi Infitek](/infitek)**.
* **Pagu Rp 25 Juta – Rp 100 Juta (Sterilisasi & Preparasi Termal):**  
  *Autoclave Daihan Labtech 45L / 60L (LAC-1011SV / LAC-1021SV)* dan *Forced Convection Drying Oven LDO-080F* siap kirim 1–3 hari kerja dengan diskon tunai/DP hingga 8%.
* **Pagu > Rp 100 Juta (Paket Pengadaan Turnkey & Cold Chain):**  
  Kombinasikan paket *Biosafety Cabinet*, *ULT Freezer*, atau paket renovasi ruang uji terpadu melalui halaman **[Promo Akhir Tahun 2026](/promo-akhir-tahun)**.

---

## 4. Langkah Cepat Kunci Stok & Terbitkan SPH Resmi Hari Ini

Jangan tunggu hingga minggu kedua Desember saat unit ready stock mulai habis teralokasi ke instansi lain:

1. Cek daftar unit fisik siap kirim di **[Etalase Ready Stock AndisLab](/ready-stock)** atau unduh master PDF Katalog Promo Akhir Tahun 2026.
2. Kirimkan daftar kebutuhan alat (BoQ) Anda melalui **[Formulir Pengajuan Penawaran Resmi (RFQ)](/inquiry?src=checklist-administrasi-serapan-anggaran-lab-desember-2026)** — tidak perlu bingung jika belum memilih produk di keranjang, cukup tulis kebutuhan alat dan target anggaran Anda.
3. Tim spesialis PT Andis Sentral Laboratorium siap melayani **Senin–Minggu pukul 08.00–17.00 WIB** dengan penerbitan SPH resmi dalam **< 2 jam (maksimal 1×24 jam)**.
`;

  const article = await prisma.article.upsert({
    where: { slug },
    update: {
      title,
      excerpt,
      content,
      image: "/images/articles/autoclave-sterilisasi.png",
      published: true,
      category: "pengadaan-ekatalog",
      authorName: "Tim Redaksi AndisLab",
      pillar: ContentPillar.SEARCH,
      funnelStage: FunnelStage.QUOTATION,
      products: {
        set: [
          { slug: "daihan-lac-1011sv-autoclave" },
          { slug: "daihan-lac-1021sv-autoclave" },
          { slug: "daihan-ldo-080f-forced-convection-oven" },
          { slug: "yamato-drying-oven-dkn413c" },
        ],
      },
    },
    create: {
      slug,
      title,
      excerpt,
      content,
      image: "/images/articles/autoclave-sterilisasi.png",
      published: true,
      category: "pengadaan-ekatalog",
      authorName: "Tim Redaksi AndisLab",
      pillar: ContentPillar.SEARCH,
      funnelStage: FunnelStage.QUOTATION,
      products: {
        connect: [
          { slug: "daihan-lac-1011sv-autoclave" },
          { slug: "daihan-lac-1021sv-autoclave" },
          { slug: "daihan-ldo-080f-forced-convection-oven" },
          { slug: "yamato-drying-oven-dkn413c" },
        ],
      },
    },
  });

  console.log("Phase 2 Article created/updated successfully with ID:", article.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
