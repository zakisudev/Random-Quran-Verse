import type { MetadataRoute } from 'next';
import {
  QURAN_SURAHS,
  getAvailableQuranLanguages,
  getHadithCollections,
  getLibraryItems,
} from '@/lib/content';
import { getSiteUrl, isLibraryEnabled } from '@/lib/feature-flags';

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const [languages, collections] = await Promise.all([
    getAvailableQuranLanguages().catch(() => []),
    getHadithCollections().catch(() => []),
  ]);

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/read`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/hadith`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/daily`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  for (const lang of languages) {
    for (const surah of QURAN_SURAHS) {
      entries.push({
        url: `${siteUrl}/read/${lang.code}/${surah.number}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  for (const col of collections) {
    entries.push({
      url: `${siteUrl}/hadith/${col.id}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
    for (const cat of col.categories) {
      entries.push({
        url: `${siteUrl}/hadith/${col.id}/${cat.id}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  }

  if (isLibraryEnabled()) {
    entries.push({
      url: `${siteUrl}/library`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
    try {
      const { items } = await getLibraryItems();
      for (const item of items) {
        entries.push({
          url: `${siteUrl}/library/${encodeURIComponent(item.id)}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.6,
        });
      }
    } catch {
      // Ignore library items in sitemap if provider is unconfigured
    }
  }

  return entries;
}
