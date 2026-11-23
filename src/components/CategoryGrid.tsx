import Link from "next/link";
import {
  Beaker,
  Thermometer,
  FlaskConical,
  Droplets,
  Microscope,
  TestTube,
  Scale,
  PackageCheck,
} from "lucide-react";

const categories = [
  {
    id: "ready-stock",
    href: "/ready-stock",
    label: "Ready Stock",
    sublabel: "Siap Kirim",
    icon: PackageCheck,
    color: "bg-emerald-50 text-emerald-700 border-emerald-200/70 group-hover:bg-emerald-600 group-hover:text-white",
  },
  {
    id: "daihan-labtech",
    href: "/daihan-labtech",
    label: "Autoclave & Oven",
    sublabel: "Daihan Labtech",
    icon: Thermometer,
    color: "bg-orange-50 text-orange-700 border-orange-200/70 group-hover:bg-orange-600 group-hover:text-white",
  },
  {
    id: "lovibond",
    href: "/lovibond",
    label: "Water Testing",
    sublabel: "Lovibond",
    icon: Droplets,
    color: "bg-blue-50 text-blue-700 border-blue-200/70 group-hover:bg-blue-600 group-hover:text-white",
  },
  {
    id: "pyrex",
    href: "/katalog?category=pyrex",
    label: "Glassware",
    sublabel: "Pyrex Original",
    icon: FlaskConical,
    color: "bg-indigo-50 text-indigo-700 border-indigo-200/70 group-hover:bg-indigo-600 group-hover:text-white",
  },
  {
    id: "andislab-custom",
    href: "/katalog?category=andislab-custom",
    label: "Furniture Lab",
    sublabel: "Custom & BSC",
    icon: Beaker,
    color: "bg-teal-50 text-teal-700 border-teal-200/70 group-hover:bg-teal-600 group-hover:text-white",
  },
  {
    id: "infitek",
    href: "/infitek",
    label: "Instrumen Lab",
    sublabel: "Infitek Resmi",
    icon: Microscope,
    color: "bg-sky-50 text-sky-700 border-sky-200/70 group-hover:bg-sky-600 group-hover:text-white",
  },
  {
    id: "aczet",
    href: "/aczet",
    label: "Timbangan",
    sublabel: "Aczet Analitik",
    icon: Scale,
    color: "bg-violet-50 text-violet-700 border-violet-200/70 group-hover:bg-violet-600 group-hover:text-white",
  },
  {
    id: "general-equipment",
    href: "/katalog?category=general-equipment",
    label: "Alat & Reagen",
    sublabel: "Lab Umum",
    icon: TestTube,
    color: "bg-rose-50 text-rose-700 border-rose-200/70 group-hover:bg-rose-600 group-hover:text-white",
  },
];

export default function CategoryGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex items-end justify-between mb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700 mb-1">
            Direktori Cepat
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Kategori Pilihan
          </h2>
        </div>
        <Link
          href="/katalog"
          className="text-xs sm:text-sm font-bold text-blue-700 hover:text-blue-900 transition-colors"
        >
          Semua Katalog &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={cat.href}
            className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-2xs hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl border transition-all duration-200 ${cat.color}`}
            >
              <cat.icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="text-center">
              <span className="block text-xs font-bold text-slate-800 group-hover:text-blue-700 transition-colors leading-snug">
                {cat.label}
              </span>
              <span className="block text-[10px] font-medium text-slate-500 mt-0.5">
                {cat.sublabel}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
