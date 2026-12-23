import { ImageResponse } from 'next/og';
import { getDailySelection } from '@/lib/content';

export const runtime = 'nodejs';
export const revalidate = 3600;
export const alt = 'Daily Quran Verse & Hadith — quran.zakisu.com';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function DailyOpenGraphImage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  let verseTitle = 'Verse of the Day';
  let verseMeta = 'Holy Quran Reflection';
  let hadithRef = 'Authentic Hadith of the Day';

  try {
    const daily = await getDailySelection(todayIso);
    verseTitle = `Surah ${daily.verse.surahNameTranslit} (${daily.verse.surahNumber}:${daily.verse.ayahNumber})`;
    verseMeta = `${daily.verse.surahNameEnglish} · Juz ${daily.verse.juz}`;
    hadithRef = daily.hadith.referenceText;
  } catch {
    // Fallback static copy if upstream times out during OG image render
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #FAF9F6 0%, #EAF3EE 100%)',
          padding: '60px 68px',
          border: '12px solid #1A5F3F',
          color: '#18251E',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#1A5F3F',
              color: '#FFFFFF',
              padding: '10px 22px',
              borderRadius: '999px',
              fontSize: '22px',
              fontWeight: 600,
            }}
          >
            {`Daily Reflection · ${todayIso}`}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '24px',
              fontWeight: 700,
              color: '#1A5F3F',
            }}
          >
            quran.zakisu.com
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: '22px',
              fontWeight: 600,
              color: '#1A5F3F',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            Quran Verse of the Day
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '52px',
              lineHeight: 1.15,
              fontWeight: 700,
              color: '#0D291C',
            }}
          >
            {verseTitle}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '28px',
              color: '#415249',
            }}
          >
            {verseMeta}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid rgba(26,95,63,0.18)',
            paddingTop: '22px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', fontSize: '18px', fontWeight: 700, color: '#1A5F3F' }}>
              Hadith of the Day
            </div>
            <div style={{ display: 'flex', fontSize: '22px', color: '#415249' }}>
              {hadithRef}
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: '18px', color: '#52635B' }}>
            Arabic · Amharic · Oromo · Somali · English
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
