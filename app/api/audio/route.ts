import { NextRequest, NextResponse } from 'next/server';
import { getAudioTrack } from '@/lib/content';

export async function GET(req: NextRequest) {
  try {
    const surahParam = Number.parseInt(req.nextUrl.searchParams.get('surah') ?? '1', 10);
    const reciterId = req.nextUrl.searchParams.get('reciter') ?? '54';

    if (Number.isNaN(surahParam) || surahParam < 1 || surahParam > 114) {
      return NextResponse.json({ error: 'Invalid surah parameter' }, { status: 400 });
    }

    const track = await getAudioTrack(surahParam, reciterId);
    if (!track) {
      return NextResponse.json({ error: 'Audio track not found' }, { status: 404 });
    }

    return NextResponse.json(track, {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=86400',
      },
    });
  } catch (err) {
    console.error('Error fetching audio track:', err);
    return NextResponse.json(
      { error: 'Unable to load recitation audio right now.' },
      { status: 502 }
    );
  }
}
