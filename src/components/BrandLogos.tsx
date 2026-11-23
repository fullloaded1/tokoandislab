import Image from "next/image";
import Link from "next/link";

export default function BrandLogos() {
  const brands = [
    { name: "Daihan LabTech", href: "/daihan-labtech", src: "/images/daihanlabtechlogo.png", tag: "Korea • Thermal & Sterilisasi" },
    { name: "Infitek", href: "/infitek", src: "/images/infitek-logo.png", tag: "Instrumen Analitik" },
    { name: "Lovibond", href: "/lovibond", src: "/images/lovibond-logo.png", tag: "Jerman • Water Testing" },
    { name: "Pyrex", href: "/katalog?category=pyrex", src: "/images/pyrexlogo.PNG", tag: "Borosilicate Glassware" },
    { name: "Merck", href: "/katalog?q=merck", src: "/images/Logo_Merck_KGaA_2015.svg.png", tag: "Reagen & Bahan Kimia" },
  ];

  return (
    <section className="bg-slate-50/70 py-10 sm:py-12 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-7">
          <h2 className="text-xs font-extrabold text-slate-500 uppercase tracking-[0.22em]">
            AUTHORIZED BRAND &amp; PRINCIPAL RESMI
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Klik brand di bawah untuk melihat katalog produk original bergaransi pabrik
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.name}
              href={brand.href}
              className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-4 py-4 sm:py-5 shadow-2xs hover:border-blue-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="relative w-32 h-12 sm:w-36 sm:h-14 opacity-90 group-hover:opacity-100 transition-opacity">
                <Image
                  src={brand.src}
                  alt={`${brand.name} Logo`}
                  fill
                  className="object-contain mix-blend-multiply"
                  quality={75}
                  sizes="(max-width: 640px) 128px, 144px"
                />
              </div>
              <span className="mt-2.5 text-[10px] font-semibold text-slate-500 group-hover:text-blue-700 transition-colors text-center">
                {brand.tag}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
