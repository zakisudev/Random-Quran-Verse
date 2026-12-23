import { NextRequest, NextResponse } from 'next/server';
import {
  getRandomVerse,
  getRelatedHadithForVerse,
  getVerseContext,
} from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const surahParam = req.nextUrl.searchParams.get('surah');
    const excludeParam = req.nextUrl.searchParams.get('exclude');

    const surahNumber = surahParam ? Number.parseInt(surahParam, 10) : undefined;
    const validSurah =
      surahNumber && !Number.isNaN(surahNumber) && surahNumber >= 1 && surahNumber <= 114
        ? surahNumber
        : undefined;

    const excludeKeys = excludeParam
      ? excludeParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 500)
      : [];

    const verse = await getRandomVerse({
      surahNumber: validSurah,
      excludeKeys,
    });

    const [context, relatedHadith] = await Promise.all([
      getVerseContext(verse.surahNumber, verse.ayahNumber, 3),
      getRelatedHadithForVerse(verse.surahNumber, verse.ayahNumber),
    ]);

    return NextResponse.json(
      {
        verse,
        context: context?.verses ?? [verse],
        relatedHadith,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('Error fetching random verse:', err);
    return NextResponse.json(
      { error: 'Unable to fetch a Quran verse right now. Please try again.' },
      { status: 502 }
    );
  }
}
