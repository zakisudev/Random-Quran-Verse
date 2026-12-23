import { NextRequest, NextResponse } from 'next/server';
import { getRandomHadith } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const collection = req.nextUrl.searchParams.get('collection')?.trim() || undefined;
    const excludeParam = req.nextUrl.searchParams.get('exclude');

    const excludeIds = excludeParam
      ? excludeParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 500)
      : [];

    const hadith = await getRandomHadith({
      collectionId: collection,
      excludeIds,
    });

    return NextResponse.json(
      { hadith },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('Error fetching random hadith:', err);
    return NextResponse.json(
      { error: 'Unable to fetch a random hadith right now. Please try again.' },
      { status: 502 }
    );
  }
}
