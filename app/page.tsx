import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  getAvailableQuranLanguages,
  getRelatedHadithForVerse,
  getVerse,
  getVerseContext,
} from '@/lib/content';
import { getSiteUrl } from '@/lib/feature-flags';
import { HomeVerseExplorer } from '@/components/HomeVerseExplorer';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Random Quran Verse Generator',
  description:
    'Random Quran Verse Generator - Discover and reflect upon beautiful verses from the Holy Quran with Arabic Uthmani text and translations in Amharic, Afaan Oromo, Somali, and English.',
  alternates: {
    canonical: '/',
  },
};

export default async function HomePage() {
  // Fast ISR landing verse for instant LCP and zero CLS; interactive controls randomize in-place without repeats
  const initialSurah = 94;
  const initialAyah = 5;

  const [languages, verse, context, relatedHadith] = await Promise.all([
    getAvailableQuranLanguages(),
    getVerse(initialSurah, initialAyah),
    getVerseContext(initialSurah, initialAyah, 3),
    getRelatedHadithForVerse(initialSurah, initialAyah),
  ]);

  if (!verse) {
    throw new Error('Unable to load initial Quran verse');
  }

  const siteUrl = getSiteUrl();
  const webSiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Random Quran Verse',
    url: siteUrl,
    description:
      'Discover and reflect upon verses from the Holy Quran with Arabic Uthmani text and translations in Amharic, Afaan Oromo, Somali, and English.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/read?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <Suspense fallback={null}>
        <HomeVerseExplorer
          initialVerse={verse}
          initialContext={context?.verses ?? [verse]}
          initialRelatedHadith={relatedHadith}
          languages={languages}
        />
      </Suspense>
    </>
  );
}
