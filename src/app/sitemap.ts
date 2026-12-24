import type { MetadataRoute } from 'next';
import { locales, pageKeys } from '@/lib/routes';
import { alternates, pageUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return pageKeys.flatMap((page) => locales.map((locale) => ({ url: pageUrl(locale, page), alternates: { languages: alternates(page) } })));
}
