import type { Metadata } from 'next';
import { Amiri, Noto_Sans_Ethiopic, Poppins } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { getAudioReciters, getAvailableQuranLanguages } from '@/lib/content';
import { getSiteUrl, isLibraryEnabled } from '@/lib/feature-flags';
import { AudioProvider } from '@/components/AudioContext';
import { VerseSessionProvider } from '@/components/VerseSessionContext';
import { AppShell } from '@/components/AppShell';
import { SupportSlot } from '@/components/SupportSlot';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const notoEthiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ethiopic',
  display: 'swap',
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Random Quran Verse Generator | Read & Reflect — quran.zakisu.com',
    template: '%s | quran.zakisu.com',
  },
  description:
    'Random Quran Verse Generator — Discover and reflect upon beautiful verses from the Holy Quran with Arabic Uthmani text and translations in Amharic, Afaan Oromo, Somali, and English.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'Random Quran Verse — quran.zakisu.com',
    title: 'Random Quran Verse Generator',
    description:
      'Discover and reflect upon verses from the Holy Quran with Arabic Uthmani text, translations, recitation audio, and authentic hadith.',
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Random Quran Verse Generator',
    description:
      'Discover and reflect upon verses from the Holy Quran with Arabic Uthmani text, translations, recitation audio, and authentic hadith.',
  },
};

const THEME_INIT_SCRIPT = `
try {
  var t = localStorage.getItem('rqv_theme');
  if (t === 'light' || t === 'dark' || t === 'system') {
    document.documentElement.setAttribute('data-theme', t);
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
  }
} catch (e) {}
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [languages, reciters] = await Promise.all([
    getAvailableQuranLanguages().catch(() => []),
    getAudioReciters().catch(() => []),
  ]);

  const libraryEnabled = isLibraryEnabled();
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${amiri.variable} ${notoEthiopic.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}

        <AudioProvider initialReciters={reciters}>
          <VerseSessionProvider availableLanguages={languages}>
            <AppShell
              libraryEnabled={libraryEnabled}
              footerSupportSlot={<SupportSlot />}
            >
              {children}
            </AppShell>
          </VerseSessionProvider>
        </AudioProvider>
      </body>
    </html>
  );
}
