import { NextRequest, NextResponse } from 'next/server';
import {
  getRelatedHadithForVerse,
  getVerse,
  getVerseContext,
} from '@/lib/content';

export async function GET(req: NextRequest) {
  try {
    const surahParam = Number.parseInt(req.nextUrl.searchParams.get('surah') ?? '', 10);
    const ayahParam = Number.parseInt(req.nextUrl.searchParams.get('ayah') ?? '1', 10);

    if (Number.isNaN(surahParam) || surahParam < 1 || surahParam > 114) {
      return NextResponse.json({ error: 'Invalid surah parameter' }, { status: 400 });
    }
    const ayahNumber = Number.isNaN(ayahParam) || ayahParam < 1 ? 1 : ayahParam;

    const verse = await getVerse(surahParam, ayahNumber);
    if (!verse) {
      return NextResponse.json({ error: 'Verse not found' }, { status: 404 });
    }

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
      {
        headers: {
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=86400',
        },
      }
    );
  } catch (err) {
    console.error('Error fetching verse:', err);
    return NextResponse.json(
      { error: 'Unable to fetch Quran verse right now. Please try again.' },
      { status: 502 }
    );
  }
}
