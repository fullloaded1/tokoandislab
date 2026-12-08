import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { SEO_CONSTANTS } from '@/constants/seo';

const BASE_URL = SEO_CONSTANTS.siteUrl;
// Gunakan tanggal rilis nyata untuk halaman statis (hindari new Date() per request agar sinyal lastmod dipercaya Googlebot)
const STATIC_LAST_MOD = new Date('2026-12-07T00:00:00+07:00');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 1. Fetch all products
  const products = await prisma.product.findMany({
    select: {
      slug: true,
      image: true,
      updatedAt: true,
    },
  });

  // 2. Fetch all published articles
  const articles = await (prisma as any).article.findMany({
    where: { published: true },
    select: {
      slug: true,
      image: true,
      updatedAt: true,
    },
  });

  const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${BASE_URL}/katalog/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.8,
    images: product.image ? [product.image.startsWith('http') ? product.image : `${BASE_URL}${product.image}`] : undefined,
  }));

  const articleUrls: MetadataRoute.Sitemap = articles.map((article: any) => ({
    url: `${BASE_URL}/artikel/${article.slug}`,
    lastModified: article.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.7,
    images: article.image ? [article.image.startsWith('http') ? article.image : `${BASE_URL}${article.image}`] : undefined,
  }));

  const staticPaths: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
    { path: '', changeFrequency: 'daily', priority: 1.0 },
    { path: '/promo-akhir-tahun', changeFrequency: 'daily', priority: 0.95 },
    { path: '/katalog', changeFrequency: 'daily', priority: 0.9 },
    { path: '/ready-stock', changeFrequency: 'daily', priority: 0.9 },
    { path: '/pemerintah', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/artikel', changeFrequency: 'daily', priority: 0.8 },
    { path: '/inquiry', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/tentang', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/solusi/manufaktur', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/solusi/farmasi', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/solusi/pendidikan', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/solusi/pengolahan-air', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/solusi/alternatif-alat-lab', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/solusi/paket-pengadaan', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/kalkulator-lab', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/wilayah/cikarang-bekasi', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/karawang', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/cilegon-banten', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/jakarta', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/surabaya', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/bandung', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/bekasi', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/medan', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/semarang', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/makassar', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/yogyakarta', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/wilayah/tangerang', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/daihan-labtech', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/aczet', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/infitek', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/lovibond', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/milwaukee', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/taitec', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/yamato', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/pengetahuan', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/syarat-ketentuan', changeFrequency: 'monthly', priority: 0.4 },
    { path: '/kebijakan-privasi', changeFrequency: 'monthly', priority: 0.4 },
  ];

  const staticUrls: MetadataRoute.Sitemap = staticPaths.map(({ path, changeFrequency, priority }) => ({
    url: `${BASE_URL}${path}`,
    lastModified: STATIC_LAST_MOD,
    changeFrequency,
    priority,
  }));

  return [...staticUrls, ...productUrls, ...articleUrls];
}
