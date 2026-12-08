import { PrismaClient, ContentPillar, FunnelStage } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding article: Panduan Alat Uji Kualitas Air PDAM & IPAL Industri Lovibond 2026...");

  const slug = "panduan-alat-uji-kualitas-air-pdam-lovibond-2026";
  const title =
    "Panduan Memilih Alat Uji Kualitas Air PDAM & IPAL Industri (Lovibond): Standar Permenkes, Parameter Wajib & Estimasi Anggaran 2026";
  const excerpt =
    "Panduan teknis pemilihan instrumen uji kualitas air Lovibond untuk laboratorium PDAM, WTP, dan IPAL industri (Permenkes No. 2/2023 & baku mutu KLHK). Lengkap dengan pemetaan parameter pH, klorin, kekeruhan, COD/BOD, serta kelengkapan dokumen SPJ PPN 11%.";

  const content = `Untuk memenuhi baku mutu air minum (**Permenkes No. 2 Tahun 2023**) dan baku mutu air limbah industri (**PermenLHK**), laboratorium PDAM, Water Treatment Plant (WTP), serta IPAL/WWTP pabrik membutuhkan instrumen **Lovibond (Tintometer Jerman)** yang terkalibrasi—mulai dari *Photometer MD 100*, *SensoDirect 150* (pH/EC/TDS/DO), *Floc Tester ET 730* untuk jar test koagulan, hingga *Thermoreactor RD 125* untuk uji COD.

Pemilihan alat yang tepat mencegah deviasi hasil uji laboratorium serta mempermudah audit mutu air harian maupun pelaporan berkala ke dinas lingkungan hidup.

---

## 1. Pemetaan Parameter Wajib PDAM & IPAL ke Instrumen Lovibond

Setiap unit pengolahan air memiliki titik kontrol kritis dari air baku (*raw water*), proses koagulasi-flokulasi, hingga air distribusi atau outlet IPAL:

| Parameter Uji | Fungsi Kontrol Proses | Rekomendasi Instrumen Lovibond |
| :--- | :--- | :--- |
| **Sisa Klorin, Besi, Mangan, Amonia** | Disinfeksi air minum & kontrol logam terlarut | **[Lovibond MD 100 Photometer](/katalog/lovibond-md-100-photometer)** |
| **pH, Konduktivitas (EC), TDS, DO** | Keseimbangan kimia air & aerasi biologis IPAL | **[Lovibond SensoDirect 150](/katalog/lovibond-sensodirect-150)** |
| **Dosis Koagulan (Tawas / PAC)** | Optimasi proses *jar test* penjernihan air baku | **[Lovibond Floc Tester ET 730](/katalog/floc-tester-et-730)** |
| **COD (Chemical Oxygen Demand)** | Pengukuran beban pencemar organik air limbah | **[Lovibond Thermoreactor RD 125](/katalog/thermoreactor-rd-125)** |
| **pH Lapangan (Sampling Cepat)** | Inspeksi titik distribusi pelanggan & sumur pantau | **[pH Meter Portabel Lovibond SD 50](/katalog/ph-meter-lovibond)** |

> **Catatan Teknis:** Penggunaan reagen tablet/cair resmi Lovibond dengan masa simpan panjang memastikan pembacaan fotometrik tetap stabil di lapangan maupun di laboratorium pusat.

---

## 2. Mengapa Lab PDAM & Manufaktur Memilih Lovibond?

1. **Presisi Optik Jerman & Reagen Terstandar:** Metode DPD untuk klorin dan sistem fotometri LED bebas bagian bergerak meminimalkan kebutuhan kalibrasi ulang yang rumit.
2. **Tahan Kondisi Lapangan (IP68/Portabel):** Seri *MD 100* dan *SD 50* dirancang kedap air untuk teknisi sampling di bak sedimentasi maupun jaringan pipa distribusi.
3. **Ketersediaan Reagen & Suku Cadang Lokal:** AndisLab menjaga pasokan reagen DPD, vial COD, serta elektroda pengganti agar operasional laboratorium tidak terhenti menunggu impor berbulan-bulan.

---

## 3. Kelengkapan Pengadaan Resmi (BUMD PDAM, Dinas, & Swasta)

Untuk kebutuhan pengadaan langsung maupun tender akhir tahun hingga rencana anggaran 2027, **PT Andis Sentral Laboratorium** menyediakan dukungan penuh:

* **Surat Penawaran Harga (SPH) Resmi 1×24 Jam** dengan rincian spesifikasi teknis, masa garansi, dan **PPN 11%**.
* **Faktur Pajak Elektronik (e-Faktur PKP)**, **BAST**, serta dukungan surat keaslian barang (*Certificate of Origin / Garansi Resmi*).
* **Layanan Konsultasi Teknis & Kalibrasi** bersama tim engineering AndisLab setiap **Senin–Minggu pukul 08.00–17.00 WIB**.

---

## 4. Konsultasi Paket Alat Uji Air & Permintaan Penawaran

Jelajahi lini lengkap instrumen water testing di halaman **[Brand Resmi Lovibond](/lovibond)** atau solusi **[Pengolahan Air & Lingkungan](/solusi/pengolahan-air)**.

Untuk mendapatkan penawaran harga paket alat dan reagen sesuai kapasitas lab Anda, kirimkan daftar kebutuhan melalui **[Formulir Pengajuan Penawaran Resmi (RFQ)](/inquiry?src=panduan-alat-uji-kualitas-air-pdam-lovibond-2026)**.
`;

  const article = await prisma.article.upsert({
    where: { slug },
    update: {
      title,
      excerpt,
      content,
      image: "/images/articles/alat-uji-kualitas-air.png",
      published: true,
      category: "water-quality",
      authorName: "Tim Redaksi AndisLab",
      pillar: ContentPillar.SEARCH,
      funnelStage: FunnelStage.QUOTATION,
      products: {
        set: [
          { slug: "lovibond-md-100-photometer" },
          { slug: "lovibond-sensodirect-150" },
          { slug: "floc-tester-et-730" },
          { slug: "thermoreactor-rd-125" },
        ],
      },
    },
    create: {
      slug,
      title,
      excerpt,
      content,
      image: "/images/articles/alat-uji-kualitas-air.png",
      published: true,
      category: "water-quality",
      authorName: "Tim Redaksi AndisLab",
      pillar: ContentPillar.SEARCH,
      funnelStage: FunnelStage.QUOTATION,
      products: {
        connect: [
          { slug: "lovibond-md-100-photometer" },
          { slug: "lovibond-sensodirect-150" },
          { slug: "floc-tester-et-730" },
          { slug: "thermoreactor-rd-125" },
        ],
      },
    },
  });

  console.log("Weekly article created/updated successfully with ID:", article.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
