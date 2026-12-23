import type { TranslationLanguageCode, Verse } from './content/types';
import { getSiteUrl } from './feature-flags';

export function getVersePermalink(
  surahNumber: number,
  ayahNumber: number,
  lang: TranslationLanguageCode = 'english'
): string {
  const base = typeof window !== 'undefined' ? window.location.origin : getSiteUrl();
  return `${base}/read/${lang}/${surahNumber}#${surahNumber}-${ayahNumber}`;
}

export function formatVerseCopyText(
  verse: Verse,
  lang: TranslationLanguageCode
): string {
  const tr = verse.translations[lang] ?? Object.values(verse.translations)[0];
  const attributionParts = [
    tr?.attribution.translator,
    tr?.attribution.sourceName,
    tr?.attribution.version ? `(${tr.attribution.version})` : undefined,
  ].filter(Boolean);

  const lines = [
    `${verse.surahNameTranslit} (${verse.surahNameEnglish}) — ${verse.surahNumber}:${verse.ayahNumber}`,
    '',
    verse.arabicText,
  ];

  if (tr) {
    lines.push('', tr.text);
  }

  if (attributionParts.length > 0) {
    lines.push('', `Source: ${attributionParts.join(' · ')}`);
  }

  lines.push(getVersePermalink(verse.surahNumber, verse.ayahNumber, lang));
  return lines.join('\n');
}

export function getWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getTelegramShareUrl(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderVerseCardBlob(options: {
  surahLabel: string;
  surahArabic: string;
  reference: string;
  arabicText: string;
  translationText?: string;
  translationLang?: TranslationLanguageCode;
  attributionText: string;
  hadithSnippet?: { text: string; reference: string };
}): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const width = 1200;
  const paddingX = 96;
  const contentWidth = width - paddingX * 2;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) throw new Error('Canvas 2D unavailable');

  // Measure Arabic lines
  mctx.font = '700 44px Amiri, serif';
  const arabicLines = wrapCanvasLines(mctx, options.arabicText, contentWidth);

  // Measure translation lines
  const trFont =
    options.translationLang === 'amharic'
      ? '400 28px "Noto Sans Ethiopic", Poppins, sans-serif'
      : '400 28px Poppins, sans-serif';
  mctx.font = trFont;
  const trLines = options.translationText
    ? wrapCanvasLines(mctx, options.translationText, contentWidth)
    : [];

  // Measure optional hadith lines (used on /daily card)
  let hadithLines: string[] = [];
  if (options.hadithSnippet) {
    mctx.font = '400 24px Poppins, sans-serif';
    hadithLines = wrapCanvasLines(mctx, options.hadithSnippet.text, contentWidth).slice(0, 6);
  }

  const headerH = 120;
  const arabicH = arabicLines.length * 76 + 36;
  const trH = trLines.length > 0 ? trLines.length * 44 + 44 : 0;
  const hadithH = hadithLines.length > 0 ? hadithLines.length * 36 + 96 : 0;
  const footerH = 120;
  const height = Math.max(675, headerH + arabicH + trH + hadithH + footerH + 80);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // Background gradient: calm parchment
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#FAF9F6');
  bg.addColorStop(1, '#F0F5F2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative emerald frame
  ctx.strokeStyle = 'rgba(26, 95, 63, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  // Emerald top accent bar
  ctx.fillStyle = '#1A5F3F';
  ctx.fillRect(32, 32, width - 64, 8);

  // Header reference pill & surah Arabic
  ctx.fillStyle = '#1A5F3F';
  ctx.font = '600 22px Poppins, sans-serif';
  ctx.textAlign = 'left';
  ctx.direction = 'ltr';
  ctx.fillText(`${options.surahLabel}  ·  ${options.reference}`, paddingX, 108);

  ctx.fillStyle = '#0D3D26';
  ctx.font = '700 32px Amiri, serif';
  ctx.textAlign = 'right';
  ctx.direction = 'rtl';
  ctx.fillText(options.surahArabic, width - paddingX, 108);

  // Divider
  ctx.strokeStyle = 'rgba(26, 95, 63, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(paddingX, 134);
  ctx.lineTo(width - paddingX, 134);
  ctx.stroke();

  let y = 205;

  // Arabic verse (RTL)
  ctx.fillStyle = '#0D291C';
  ctx.font = '700 44px Amiri, serif';
  ctx.textAlign = 'right';
  ctx.direction = 'rtl';
  for (const line of arabicLines) {
    ctx.fillText(line, width - paddingX, y);
    y += 76;
  }

  y += 28;

  // Translation (LTR)
  if (trLines.length > 0) {
    ctx.fillStyle = '#25332C';
    ctx.font = trFont;
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    for (const line of trLines) {
      ctx.fillText(line, paddingX, y);
      y += 44;
    }
    y += 24;
  }

  // Optional Daily Hadith snippet
  if (hadithLines.length > 0 && options.hadithSnippet) {
    ctx.strokeStyle = 'rgba(26, 95, 63, 0.14)';
    ctx.beginPath();
    ctx.moveTo(paddingX, y);
    ctx.lineTo(width - paddingX, y);
    ctx.stroke();
    y += 44;

    ctx.fillStyle = '#1A5F3F';
    ctx.font = '600 18px Poppins, sans-serif';
    ctx.fillText(`HADITH OF THE DAY · ${options.hadithSnippet.reference}`, paddingX, y);
    y += 38;

    ctx.fillStyle = '#33443B';
    ctx.font = '400 24px Poppins, sans-serif';
    for (const line of hadithLines) {
      ctx.fillText(line, paddingX, y);
      y += 36;
    }
  }

  // Attribution footer
  const footerY = height - 68;
  ctx.fillStyle = '#52635B';
  ctx.font = '400 18px Poppins, sans-serif';
  ctx.textAlign = 'left';
  ctx.direction = 'ltr';
  ctx.fillText(options.attributionText, paddingX, footerY);

  ctx.fillStyle = '#1A5F3F';
  ctx.font = '600 18px Poppins, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('quran.zakisu.com', width - paddingX, footerY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to generate PNG image'));
    }, 'image/png');
  });
}
