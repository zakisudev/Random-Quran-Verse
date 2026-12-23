import { NextRequest, NextResponse } from 'next/server';
import { searchHadiths } from '@/lib/content';

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
    const collection = req.nextUrl.searchParams.get('collection')?.trim() || undefined;

    if (q.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const results = await searchHadiths(q, collection);
    return NextResponse.json(
      { results },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (err) {
    console.error('Error searching hadiths:', err);
    return NextResponse.json(
      { error: 'Unable to search hadiths right now.' },
      { status: 502 }
    );
  }
}
