import { MetadataRoute } from 'next';
import { SEO_CONSTANTS } from '@/constants/seo';

const PRIVATE_DISALLOW_PATHS = [
  '/admin/',
  '/api/',
  '/checkout/',
  '/order-status/',
  '/inquiry/success',
  '/*?wa=*',
  '/*?wa-*',
  '/*&wa=*',
  '/*&wa-*',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_DISALLOW_PATHS,
      },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended', 'Bingbot'],
        allow: '/',
        disallow: PRIVATE_DISALLOW_PATHS,
      }
    ],
    sitemap: `${SEO_CONSTANTS.siteUrl}/sitemap.xml`,
  };
}
