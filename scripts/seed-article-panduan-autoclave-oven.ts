import { PrismaClient, ContentPillar, FunnelStage } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding article: Panduan Memilih Autoclave & Oven Laboratorium Ready Stock...");

  const slug = "panduan-memilih-autoclave-oven-laboratorium-ready-stock";
  const title = "Panduan Memilih Autoclave & Oven Laboratorium Ready Stock: Standar Kalibrasi, Kapasitas & Dokumen SPJ";
  const excerpt = "Sedang merencanakan pengadaan autoclave sterilisasi atau drying oven laboratorium? Simak panduan teknis menentukan kapasitas ruang uji, sistem pengaman tekanan otomatis, standar kalibrasi suhu KAN, dan checklist administrasi SPJ siap audit akhir tahun.";

  const content = `Autoclave dan drying oven merupakan dua pilar utama dalam infrastruktur sterilisasi dan preparasi termal pada laboratorium modern — mulai dari laboratorium mikrobiologi pangan, farmasi (CPOB/GMP), pengujian lingkungan, hingga laboratorium riset universitas.

Namun, di tengah tuntutan penyerapan anggaran kuartal IV dan batas tutup buku akhir tahun, Pejabat Pengadaan (PP), Pejabat Pembuat Komitmen (PPK), maupun Kepala Laboratorium kerap dihadapkan pada kesalahan fatal: **membeli instrumen tanpa memperhatikan kesesuaian kapasitas ruang uji, sistem pengaman bejana tekan, ketersediaan sertifikat kalibrasi pabrik, atau memilih barang impor inden yang berisiko terlambat.**

Panduan ini merangkum pertimbangan teknis dan regulasi pengadaan dalam memilih autoclave dan drying oven siap kirim (*ready stock*) bergaransi resmi.

---

## 1. Memilih Autoclave Laboratorium: Parameter Kunci & Keamanan

Autoclave bekerja dengan memanfaatkan uap air bertekanan tinggi (umumnya pada suhu 121°C hingga 134°C dengan tekanan 1.0 – 2.1 bar) untuk membunuh spora dan mikroorganisme patogen. Karena tergolong bejana tekan (*pressure vessel*), aspek keamanan operator dan sertifikasi pabrikan adalah prioritas absolut.

### A. Rekomendasi Kapasitas & Volume Ruang Sterilisasi
* **Kapasitas 45 Liter (Model Daihan Labtech LAC-1011SV):**  
  Ideal untuk laboratorium mikrobiologi rutin, klinik kesehatan, dan universitas dengan beban sterilisasi cawan petri, botol reagen, dan media agar hingga 10–15 botol 500 mL per siklus.
* **Kapasitas 60 Liter (Model Daihan Labtech LAC-1021SV):**  
  Pilihan standar emas untuk laboratorium industri pangan & minuman (QC F&B), farmasi, serta instalasi sterilisasi limbah infeksius rumah sakit. Mampu menampung erlenmeyer dan keranjang bejana berukuran besar.
* **Kapasitas 80 – 100 Liter (Model Daihan Labtech LAC-1031SV Series):**  
  Dirancang untuk throughput tinggi, fasilitas riset mikrobiologi molekuler, dan pengolahan limbah biologis terpusat.

### B. Fitur Keselamatan Wajib (Safety Protection System)
Jangan pernah membeli autoclave tanpa sistem proteksi berlapis berikut:
1. **Safety Valve Otomatis:** Katup pelepas tekanan darurat otomatis yang aktif bila tekanan ruang melebihi batas aman (2.4 bar).
2. **Over-Temperature Limiter:** Pemutus daya otomatis saat suhu sensor membaca deviasi panas berlebih.
3. **Electronic Door Lock Safety:** Pengunci pintu otomatis berbasis tekanan yang mencegah tutup autoclave dibuka sebelum suhu turun ke batas aman (< 80°C) dan tekanan kembali ke 0 bar.
4. **Water Level Sensor:** Sensor proteksi elemen pemanas (*dry-boil protection*) yang menghentikan siklus jika air demineralisasi dalam bejana tidak mencukupi.

---

## 2. Memilih Drying Oven Laboratorium: Natural Convection vs Forced Convection

Drying oven digunakan untuk pengeringan alat gelas (*glassware*), penentuan kadar air / moisture gravimetri, pengeringan bahan padat, dan pengujian termal hingga suhu 250°C.

### A. Perbedaan Konveksi Alami vs Konveksi Paksa
* **Natural Convection (Konveksi Alami - Misal Yamato IC413C / Yamato DKN):**  
  Sirkulasi udara bergerak murni akibat perbedaan massa jenis udara hangat dan dingin. Sangat ideal untuk serbuk halus, reagen kimia gembur, atau sampel biologis yang mudah beterbangan jika terkena hembusan angin kipas.
* **Forced Convection (Konveksi Paksa / Blower - Misal Daihan LDO-080F):**  
  Dilengkapi motor fan/blower berkecepatan teratur yang memaksa sirkulasi udara panas merata ke seluruh sudut ruang (*chamber uniformity*). Keunggulannya: waktu pengeringan 40% lebih cepat dan kestabilan suhu antar rak mencapai ±1.0°C.

### B. Material Ruang Dalam (Chamber Stainless Steel)
Pastikan dinding dalam (*inner chamber*) terbuat dari material **Stainless Steel SUS 304 tahan karat** dengan sudut melengkung (*seamless rounded corners*) agar mudah dibersihkan dan tahan terhadap uap asam atau korosi residu larutan kimia.

---

## 3. Akreditasi Kalibrasi KAN & Validasi Dokumen Audit BPK

Untuk memenuhi standar akreditasi laboratorium pengujian **ISO/IEC 17025:2017** dan ketentuan pemeriksaan Inspektorat / BPK:

1. **Sertifikat Kalibrasi Pabrikan (Factory Calibration Certificate):** Setiap unit resmi Daihan Labtech dan Yamato yang dikirimkan oleh AndisLab telah lolos uji kendali mutu pabrik (*Quality Control Passed*) dengan deviasi sensor suhu terverifikasi.
2. **Fasilitasi Kalibrasi Terakreditasi KAN:** Tim AndisLab memfasilitasi penerbitan sertifikat kalibrasi berkala oleh laboratorium kalibrasi independen berlogo KAN (Komite Akreditasi Nasional) untuk parameter sebaran suhu 9 titik dan indikator tekanan.
3. **Checklist SPJ Pengadaan Lengkap:**  
   * Surat Penawaran Harga (SPH) resmi 1x24 jam ber-KOP dan bermaterai.
   * Faktur Pajak PPN 11% (e-Faktur resmi).
   * Berita Acara Serah Terima (BAST fisik) dan Berita Acara Uji Fungsi (*Commissioning Report*).
   * Letter of Authorization (LOA) & Certificate of Origin (COO) legalitas prinsipal.
   * Jaminan garansi resmi 1 tahun dengan ketersediaan suku cadang.

---

## 4. Keuntungan Memilih Unit Ready Stock Gudang Cibinong

Mengingat batas akhir penerbitan SPM/SP2D akhir tahun dan risiko SiLPA:
* **Inspeksi Unit Fisik:** Rekanan instansi dapat melakukan inspeksi visual dan pengecekan fisik unit autoclave / oven di gudang Cibinong sebelum penandatanganan kontrak.
* **Pengiriman Langsung 1–3 Hari Kerja:** Pengiriman ekspedisi kargo kayu dengan asuransi penuh ke seluruh Indonesia, bebas risiko keterlambatan impor.
* **Skema Diskon Pembayaran:** Dapatkan tambahan diskon promo s/d 8% untuk pelunasan tunai atau diskon DP pada program Promo Akhir Tahun AndisLab.

---

## 5. Konsultasi Spesifikasi & Permintaan SPH Resmi

Konsultasikan kebutuhan volume ruang bejana, daya listrik, dan parameter pengujian laboratorium Anda bersama tim spesialis instrumen PT Andis Sentral Laboratorium. 

Kunjungi etalase **[Alat Lab Ready Stock](/ready-stock)** atau mintakan penawaran harga resmi (Quotation) melalui kontak WhatsApp resmi 1x24 jam.`;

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
      funnelStage: FunnelStage.SELECTION,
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
      funnelStage: FunnelStage.SELECTION,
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

  console.log("Article created/updated successfully with ID:", article.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
