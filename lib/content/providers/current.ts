import dns from 'node:dns';
import {
  AudioReciter,
  AudioTrack,
  AyahTiming,
  Attribution,
  ContentProvider,
  Hadith,
  HadithCollectionMeta,
  LibraryItem,
  Surah,
  SurahMeta,
  TafsirEntry,
  TranslationLanguageCode,
  TranslationLanguageMeta,
  Verse,
} from '../types';
import { QURAN_SURAHS, QURAN_TOTAL_AYAHS, getSurahMetaByNumber } from '../quran-surahs';
import { CURRENT_HADITH_CATALOG } from './current-hadith-catalog';

// Prefer IPv4 first on hosts where IPv6 routes time out before happy-eyeballs fallback.
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore in environments where setDefaultResultOrder is unavailable.
}

const QURAN_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1';
const QURAN_RAW_BASE = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1';
const HADITH_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
const HADITH_RAW_BASE = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1';
const MP3QURAN_API_BASE = 'https://www.mp3quran.net/api/v3';

export const REVALIDATE_SECONDS = 86400;

export class ContentProviderError extends Error {
  constructor(message: string, public readonly causeError?: unknown) {
    super(message);
    this.name = 'ContentProviderError';
  }
}

const ARABIC_ATTRIBUTION: Attribution = {
  sourceName: 'Quran API (Khaled Hosny Uthmani)',
  sourceUrl: 'https://github.com/fawazahmed0/quran-api',
  publisher: 'fawazahmed0/quran-api · khaledhosny/quran-data',
  version: 'editions/ara-qurankhaledhosn',
};

const TAFSIR_ATTRIBUTION: Attribution = {
  sourceName: 'Al-Mukhtasar fi Tafsir al-Quran (Quran API)',
  sourceUrl: 'https://github.com/fawazahmed0/quran-api',
  publisher: 'King Fahad Quran Complex via Tanzil.net',
  version: 'editions/ara-kingfahadquranc',
  licenseNote: 'Non-commercial use per Tanzil.net terms',
};

const HADITH_ATTRIBUTION: Attribution = {
  sourceName: 'Hadith API (fawazahmed0)',
  sourceUrl: 'https://github.com/fawazahmed0/hadith-api',
  publisher: 'fawazahmed0/hadith-api (The Unlicense)',
  version: 'v1',
};

const AUDIO_ATTRIBUTION: Attribution = {
  sourceName: 'MP3Quran.net',
  sourceUrl: 'https://www.mp3quran.net',
  publisher: 'MP3Quran API v3',
  version: 'v3',
};

export const CURRENT_QURAN_LANGUAGES: TranslationLanguageMeta[] = [
  {
    code: 'amharic',
    label: 'Amharic',
    nativeLabel: 'አማርኛ',
    bcp47: 'am',
    hreflang: 'am',
    dir: 'ltr',
    editionKey: 'amh-muhammedsadiqan',
    attribution: {
      sourceName: 'Tanzil.net via Quran API',
      sourceUrl: 'http://tanzil.net',
      translator: 'Muhammed Sadiq & Muhammed Sani Habib',
      publisher: 'Tanzil.net / fawazahmed0/quran-api',
      version: 'amh-muhammedsadiqan',
      licenseNote: 'Non-commercial use per Tanzil.net terms',
    },
  },
  {
    code: 'oromo',
    label: 'Afaan Oromo',
    nativeLabel: 'Afaan Oromoo',
    bcp47: 'om',
    hreflang: 'om',
    dir: 'ltr',
    editionKey: 'orm-ghaliapapurapag',
    attribution: {
      sourceName: 'QuranEnc via Quran API',
      sourceUrl: 'https://quranenc.com/en/browse/oromo_ababor',
      translator: 'Ghali Apapur Apaghuna',
      publisher: 'QuranEnc / fawazahmed0/quran-api',
      version: 'oromo_ababor v1.0.0-csv.1',
    },
  },
  {
    code: 'somali',
    label: 'Somali',
    nativeLabel: 'Soomaali',
    bcp47: 'so',
    hreflang: 'so',
    dir: 'ltr',
    editionKey: 'som-mahmudmuhammada',
    attribution: {
      sourceName: 'Tanzil.net via Quran API',
      sourceUrl: 'http://tanzil.net',
      translator: 'Mahmud Muhammad Abduh',
      publisher: 'Tanzil.net / fawazahmed0/quran-api',
      version: 'som-mahmudmuhammada',
      licenseNote: 'Non-commercial use per Tanzil.net terms',
    },
  },
  {
    code: 'english',
    label: 'English',
    nativeLabel: 'English',
    bcp47: 'en',
    hreflang: 'en',
    dir: 'ltr',
    editionKey: 'eng-mustafakhattaba',
    attribution: {
      sourceName: 'Quran API (fawazahmed0)',
      sourceUrl: 'https://github.com/fawazahmed0/quran-api',
      translator: 'Dr. Mustafa Khattab (The Clear Quran, Allah Edition)',
      publisher: 'fawazahmed0/quran-api',
      version: 'eng-mustafakhattaba',
      licenseNote: 'Upstream publisher license not specified in quran-api metadata',
    },
  },
];

// In-memory module cache with 24h TTL for deduplication during SSG/SSR & large payloads
interface CacheEntry<T> {
  expiresAt: number;
  promise: Promise<T>;
}
const memoryCache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = REVALIDATE_SECONDS * 1000;

async function fetchJsonWithRetry<T>(
  urls: string[],
  options: { useNextCache?: boolean; timeoutMs?: number } = {}
): Promise<T> {
  const { useNextCache = true, timeoutMs = 15000 } = options;
  let lastErr: unknown;

  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(url, {
        signal: controller.signal,
        ...(useNextCache
          ? { next: { revalidate: REVALIDATE_SECONDS } }
          : { cache: 'no-store' as const }),
      });
      clearTimeout(timer);

      if (!res.ok) {
        lastErr = new Error(`HTTP ${res.status} from ${url}`);
        continue;
      }
      return (await res.json()) as T;
    } catch (err) {
      lastErr = err;
    }
  }

  throw new ContentProviderError(`Failed to fetch from upstream endpoints`, lastErr);
}

function cachedFetch<T>(
  cacheKey: string,
  urls: string[],
  options: { useNextCache?: boolean; timeoutMs?: number } = {}
): Promise<T> {
  const now = Date.now();
  const existing = memoryCache.get(cacheKey);
  if (existing && existing.expiresAt > now) {
    return existing.promise as Promise<T>;
  }

  const promise = fetchJsonWithRetry<T>(urls, options).catch((err) => {
    memoryCache.delete(cacheKey);
    throw err;
  });

  memoryCache.set(cacheKey, {
    expiresAt: now + CACHE_TTL_MS,
    promise,
  });

  return promise;
}

interface RawQuranChapterResponse {
  chapter: { chapter: number; verse: number; text: string }[];
}

interface RawQuranInfoResponse {
  chapters: {
    chapter: number;
    verses: { verse: number; juz: number; page: number }[];
  }[];
}

interface RawHadithSectionResponse {
  metadata?: {
    name?: string;
    section?: Record<string, string>;
  };
  hadiths: {
    hadithnumber: number | string;
    arabicnumber?: number | string;
    text: string;
    grades?: { name: string; grade: string }[];
    reference?: { book: number; hadith: number };
  }[];
}

interface RawMp3RecitersResponse {
  reciters: {
    id: number;
    name: string;
    moshaf: {
      id: number;
      name: string;
      server: string;
      surah_total: number;
      surah_list: string;
    }[];
  }[];
}

interface RawTimingRead {
  id: number;
  name: string;
  rewaya: string;
  folder_url: string;
  soar_count: number;
}

interface RawAyahTimingItem {
  ayah: number;
  start_time: number;
  end_time: number;
}

function getQuranChapterUrls(editionKey: string, surahNumber: number): string[] {
  return [
    `${QURAN_RAW_BASE}/editions/${editionKey}/${surahNumber}.min.json`,
    `${QURAN_CDN_BASE}/editions/${editionKey}/${surahNumber}.min.json`,
    `${QURAN_RAW_BASE}/editions/${editionKey}/${surahNumber}.json`,
  ];
}

async function getQuranChapterTextMap(
  editionKey: string,
  surahNumber: number
): Promise<Map<number, string>> {
  const data = await cachedFetch<RawQuranChapterResponse>(
    `quran-ch:${editionKey}:${surahNumber}`,
    getQuranChapterUrls(editionKey, surahNumber),
    { useNextCache: true, timeoutMs: 15000 }
  );
  const map = new Map<number, string>();
  for (const item of data.chapter ?? []) {
    map.set(item.verse, item.text);
  }
  return map;
}

async function getQuranJuzPageMap(): Promise<Map<string, { juz: number; page: number }>> {
  const cacheKey = 'quran-info-juz-page';
  const now = Date.now();
  const existing = memoryCache.get(cacheKey);
  if (existing && existing.expiresAt > now) {
    return existing.promise as Promise<Map<string, { juz: number; page: number }>>;
  }

  const promise = fetchJsonWithRetry<RawQuranInfoResponse>(
    [
      `${QURAN_RAW_BASE}/info.min.json`,
      `${QURAN_CDN_BASE}/info.min.json`,
      `${QURAN_RAW_BASE}/info.json`,
    ],
    { useNextCache: true, timeoutMs: 20000 }
  )
    .then((info) => {
      const map = new Map<string, { juz: number; page: number }>();
      for (const ch of info.chapters) {
        for (const v of ch.verses) {
          map.set(`${ch.chapter}:${v.verse}`, { juz: v.juz, page: v.page });
        }
      }
      return map;
    })
    .catch(() => {
      memoryCache.delete(cacheKey);
      return new Map<string, { juz: number; page: number }>();
    });

  memoryCache.set(cacheKey, {
    expiresAt: now + CACHE_TTL_MS,
    promise,
  });

  return promise;
}

async function getTafsirChapterMap(surahNumber: number): Promise<Map<number, string>> {
  try {
    const data = await cachedFetch<RawQuranChapterResponse>(
      `tafsir-ch:${surahNumber}`,
      getQuranChapterUrls('ara-kingfahadquranc', surahNumber),
      { useNextCache: true, timeoutMs: 12000 }
    );
    const map = new Map<number, string>();
    for (const row of data.chapter) {
      map.set(row.verse, row.text);
    }
    return map;
  } catch {
    return new Map<number, string>();
  }
}

function buildVerseFromMaps(
  surahMeta: SurahMeta,
  ayahNumber: number,
  arabicText: string,
  translationMaps: { meta: TranslationLanguageMeta; text: string | undefined }[],
  juzPage: { juz: number; page: number } | undefined,
  tafsirText: string | undefined
): Verse {
  const translations: Verse['translations'] = {};
  for (const item of translationMaps) {
    if (item.text) {
      translations[item.meta.code] = {
        language: item.meta.code,
        editionKey: item.meta.editionKey,
        text: item.text,
        attribution: item.meta.attribution,
      };
    }
  }

  let tafsir: TafsirEntry | undefined;
  if (tafsirText) {
    tafsir = {
      language: 'arabic',
      dir: 'rtl',
      bcp47: 'ar',
      title: 'التفسير المختصر (Al-Mukhtasar)',
      text: tafsirText,
      attribution: TAFSIR_ATTRIBUTION,
    };
  }

  return {
    surahNumber: surahMeta.number,
    ayahNumber,
    surahNameArabic: surahMeta.nameArabic,
    surahNameTranslit: surahMeta.transliteration,
    surahNameEnglish: surahMeta.englishMeaning,
    juz: juzPage?.juz ?? surahMeta.juzStart,
    page: juzPage?.page ?? 1,
    arabicText,
    arabicAttribution: ARABIC_ATTRIBUTION,
    translations,
    ...(tafsir ? { tafsir } : {}),
  };
}

function hashStringDeterministic(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function globalAyahIndexToRef(globalIndex: number): { surahNumber: number; ayahNumber: number } {
  let remaining = ((globalIndex % QURAN_TOTAL_AYAHS) + QURAN_TOTAL_AYAHS) % QURAN_TOTAL_AYAHS;
  for (const surah of QURAN_SURAHS) {
    if (remaining < surah.ayahCount) {
      return { surahNumber: surah.number, ayahNumber: remaining + 1 };
    }
    remaining -= surah.ayahCount;
  }
  return { surahNumber: 1, ayahNumber: 1 };
}

function normalizeHadithPair(
  collectionId: string,
  collectionName: string,
  engItem: RawHadithSectionResponse['hadiths'][number] | undefined,
  araItem: RawHadithSectionResponse['hadiths'][number] | undefined,
  sectionId?: string,
  sectionTitle?: string
): Hadith {
  const num = String(engItem?.hadithnumber ?? araItem?.hadithnumber ?? '1');
  const araNum = engItem?.arabicnumber ?? araItem?.arabicnumber;
  const grades = (engItem?.grades ?? araItem?.grades ?? []).map((g) => ({
    scholar: g.name,
    grade: g.grade,
  }));
  const ref = engItem?.reference ?? araItem?.reference;
  const referenceText = ref
    ? `${collectionName} ${num} (Book ${ref.book}, Hadith ${ref.hadith})`
    : `${collectionName} #${num}`;

  const translations: Hadith['translations'] = {};
  if (engItem?.text) {
    translations.english = {
      language: 'english',
      text: engItem.text,
      attribution: {
        ...HADITH_ATTRIBUTION,
        version: `eng-${collectionId}`,
      },
    };
  }

  return {
    id: `${collectionId}:${num}`,
    collectionId,
    collectionName,
    hadithNumber: num,
    ...(araNum !== undefined ? { arabicNumber: String(araNum) } : {}),
    ...(sectionId ? { sectionId } : {}),
    ...(sectionTitle ? { sectionTitle } : {}),
    ...(araItem?.text ? { arabicText: araItem.text } : {}),
    translations,
    grades,
    referenceText,
    attribution: HADITH_ATTRIBUTION,
  };
}

// Curated priority reciters sorted first, matching existing player default reciter 54 first.
const PRIORITY_RECITER_IDS = new Set([54, 123, 102, 118, 112, 109, 107, 12, 30, 51, 92]);

export class CurrentContentProvider implements ContentProvider {
  readonly name = 'current' as const;

  async getAvailableQuranLanguages(): Promise<TranslationLanguageMeta[]> {
    return CURRENT_QURAN_LANGUAGES;
  }

  async getAllSurahMetas(): Promise<SurahMeta[]> {
    return QURAN_SURAHS;
  }

  async getSurah(
    surahNumber: number,
    language: TranslationLanguageCode = 'english'
  ): Promise<Surah | null> {
    const surahMeta = getSurahMetaByNumber(surahNumber);
    if (!surahMeta) return null;

    const langMeta =
      CURRENT_QURAN_LANGUAGES.find((l) => l.code === language) ??
      CURRENT_QURAN_LANGUAGES[0];

    const [arabicMap, translationMap, juzPageMap] = await Promise.all([
      getQuranChapterTextMap('ara-qurankhaledhosn', surahNumber),
      getQuranChapterTextMap(langMeta.editionKey, surahNumber),
      getQuranJuzPageMap(),
    ]);

    const verses: Verse[] = [];
    for (let ayah = 1; ayah <= surahMeta.ayahCount; ayah++) {
      const key = `${surahNumber}:${ayah}`;
      const arabicText = arabicMap.get(ayah);
      if (!arabicText) {
        throw new ContentProviderError(`Missing Arabic verse ${key} from upstream provider`);
      }
      verses.push(
        buildVerseFromMaps(
          surahMeta,
          ayah,
          arabicText,
          [{ meta: langMeta, text: translationMap.get(ayah) }],
          juzPageMap.get(key),
          undefined
        )
      );
    }

    return {
      meta: surahMeta,
      verses,
      availableLanguages: CURRENT_QURAN_LANGUAGES,
      attribution: langMeta.attribution,
    };
  }

  async getVerse(surahNumber: number, ayahNumber: number): Promise<Verse | null> {
    const surahMeta = getSurahMetaByNumber(surahNumber);
    if (!surahMeta || ayahNumber < 1 || ayahNumber > surahMeta.ayahCount) {
      return null;
    }

    const [arabicMap, juzPageMap, tafsirMap, ...langMaps] = await Promise.all([
      getQuranChapterTextMap('ara-qurankhaledhosn', surahNumber),
      getQuranJuzPageMap(),
      getTafsirChapterMap(surahNumber),
      ...CURRENT_QURAN_LANGUAGES.map((l) =>
        getQuranChapterTextMap(l.editionKey, surahNumber)
      ),
    ]);

    const key = `${surahNumber}:${ayahNumber}`;
    const arabicText = arabicMap.get(ayahNumber);
    if (!arabicText) {
      throw new ContentProviderError(`Missing Arabic verse ${key}`);
    }

    return buildVerseFromMaps(
      surahMeta,
      ayahNumber,
      arabicText,
      CURRENT_QURAN_LANGUAGES.map((meta, idx) => ({
        meta,
        text: langMaps[idx]?.get(ayahNumber),
      })),
      juzPageMap.get(key),
      tafsirMap.get(ayahNumber)
    );
  }

  async getRandomVerse(options?: {
    surahNumber?: number;
    excludeKeys?: string[];
  }): Promise<Verse> {
    const excludeSet = new Set(options?.excludeKeys ?? []);

    if (options?.surahNumber) {
      const surahMeta = getSurahMetaByNumber(options.surahNumber);
      if (surahMeta) {
        const candidates: number[] = [];
        for (let a = 1; a <= surahMeta.ayahCount; a++) {
          if (!excludeSet.has(`${surahMeta.number}:${a}`)) {
            candidates.push(a);
          }
        }
        const pool = candidates.length > 0 ? candidates : Array.from({ length: surahMeta.ayahCount }, (_, i) => i + 1);
        const ayahNumber = pool[Math.floor(Math.random() * pool.length)];
        const verse = await this.getVerse(surahMeta.number, ayahNumber);
        if (verse) return verse;
      }
    }

    // Whole Quran random selection without repeats within the session
    for (let attempt = 0; attempt < 25; attempt++) {
      const idx = Math.floor(Math.random() * QURAN_TOTAL_AYAHS);
      const { surahNumber, ayahNumber } = globalAyahIndexToRef(idx);
      if (!excludeSet.has(`${surahNumber}:${ayahNumber}`)) {
        const verse = await this.getVerse(surahNumber, ayahNumber);
        if (verse) return verse;
      }
    }

    const fallbackIdx = Math.floor(Math.random() * QURAN_TOTAL_AYAHS);
    const fallbackRef = globalAyahIndexToRef(fallbackIdx);
    const verse = await this.getVerse(fallbackRef.surahNumber, fallbackRef.ayahNumber);
    if (!verse) {
      throw new ContentProviderError('Unable to resolve random verse');
    }
    return verse;
  }

  async getVerseContext(
    surahNumber: number,
    ayahNumber: number,
    radius = 3
  ): Promise<{ surah: SurahMeta; verses: Verse[] } | null> {
    const surahMeta = getSurahMetaByNumber(surahNumber);
    if (!surahMeta || ayahNumber < 1 || ayahNumber > surahMeta.ayahCount) {
      return null;
    }

    const start = Math.max(1, ayahNumber - radius);
    const end = Math.min(surahMeta.ayahCount, ayahNumber + radius);

    const [arabicMap, juzPageMap, ...langMaps] = await Promise.all([
      getQuranChapterTextMap('ara-qurankhaledhosn', surahNumber),
      getQuranJuzPageMap(),
      ...CURRENT_QURAN_LANGUAGES.map((l) =>
        getQuranChapterTextMap(l.editionKey, surahNumber)
      ),
    ]);

    const verses: Verse[] = [];
    for (let a = start; a <= end; a++) {
      const key = `${surahNumber}:${a}`;
      const arabicText = arabicMap.get(a);
      if (!arabicText) continue;
      verses.push(
        buildVerseFromMaps(
          surahMeta,
          a,
          arabicText,
          CURRENT_QURAN_LANGUAGES.map((meta, idx) => ({
            meta,
            text: langMaps[idx]?.get(a),
          })),
          juzPageMap.get(key),
          undefined
        )
      );
    }

    return { surah: surahMeta, verses };
  }

  async getDailySelection(dateIso: string): Promise<{ verse: Verse; hadith: Hadith }> {
    const cleanDate = dateIso.slice(0, 10);
    const verseHash = hashStringDeterministic(`daily-verse:${cleanDate}`);
    const { surahNumber, ayahNumber } = globalAyahIndexToRef(verseHash);

    const hadithHash = hashStringDeterministic(`daily-hadith:${cleanDate}`);
    const col = CURRENT_HADITH_CATALOG[hadithHash % CURRENT_HADITH_CATALOG.length];
    const cat = col.categories[hadithHash % col.categories.length];

    const [verse, categoryData] = await Promise.all([
      this.getVerse(surahNumber, ayahNumber),
      this.getHadithCategory(col.id, cat.id),
    ]);

    if (!verse) {
      throw new ContentProviderError(`Unable to resolve daily verse for ${cleanDate}`);
    }

    const hadiths = categoryData?.hadiths ?? [];
    if (hadiths.length === 0) {
      throw new ContentProviderError(`Unable to resolve daily hadith for ${cleanDate}`);
    }
    const hadith = hadiths[hadithHash % hadiths.length];
    return { verse, hadith };
  }

  async getHadithCollections(): Promise<HadithCollectionMeta[]> {
    return CURRENT_HADITH_CATALOG.map((c) => ({
      id: c.id,
      name: c.name,
      arabicName: c.arabicName,
      totalHadiths: c.totalHadiths,
      categories: c.categories,
      availableLanguages: ['arabic', 'english'],
      attribution: HADITH_ATTRIBUTION,
    }));
  }

  async getHadithCategory(
    collectionId: string,
    categoryId: string
  ): Promise<{
    collection: HadithCollectionMeta;
    categoryTitle: string;
    hadiths: Hadith[];
    total: number;
  } | null> {
    const colSpec = CURRENT_HADITH_CATALOG.find((c) => c.id === collectionId);
    if (!colSpec) return null;
    const catSpec = colSpec.categories.find((cat) => cat.id === categoryId);
    if (!catSpec) return null;

    const [engData, araData] = await Promise.all([
      cachedFetch<RawHadithSectionResponse>(
        `hadith-sec:eng-${collectionId}:${categoryId}`,
        [
          `${HADITH_RAW_BASE}/editions/eng-${collectionId}/sections/${categoryId}.min.json`,
          `${HADITH_CDN_BASE}/editions/eng-${collectionId}/sections/${categoryId}.min.json`,
          `${HADITH_RAW_BASE}/editions/eng-${collectionId}/sections/${categoryId}.json`,
        ],
        { useNextCache: true, timeoutMs: 15000 }
      ),
      cachedFetch<RawHadithSectionResponse>(
        `hadith-sec:ara-${collectionId}:${categoryId}`,
        [
          `${HADITH_RAW_BASE}/editions/ara-${collectionId}/sections/${categoryId}.min.json`,
          `${HADITH_CDN_BASE}/editions/ara-${collectionId}/sections/${categoryId}.min.json`,
          `${HADITH_RAW_BASE}/editions/ara-${collectionId}/sections/${categoryId}.json`,
        ],
        { useNextCache: true, timeoutMs: 15000 }
      ).catch(() => null),
    ]);

    const araByNum = new Map<string, RawHadithSectionResponse['hadiths'][number]>();
    for (const h of araData?.hadiths ?? []) {
      araByNum.set(String(h.hadithnumber), h);
    }

    const hadiths = (engData.hadiths ?? [])
      .filter((h) => h.text && h.text.trim().length > 0)
      .map((engItem) =>
        normalizeHadithPair(
          colSpec.id,
          colSpec.name,
          engItem,
          araByNum.get(String(engItem.hadithnumber)),
          catSpec.id,
          catSpec.title
        )
      );

    return {
      collection: {
        id: colSpec.id,
        name: colSpec.name,
        arabicName: colSpec.arabicName,
        totalHadiths: colSpec.totalHadiths,
        categories: colSpec.categories,
        availableLanguages: ['arabic', 'english'],
        attribution: HADITH_ATTRIBUTION,
      },
      categoryTitle: catSpec.title,
      hadiths,
      total: hadiths.length,
    };
  }

  async getHadithById(collectionId: string, hadithNumber: string): Promise<Hadith | null> {
    const colSpec = CURRENT_HADITH_CATALOG.find((c) => c.id === collectionId);
    if (!colSpec) return null;

    const cleanNum = encodeURIComponent(hadithNumber);
    const [engData, araData] = await Promise.all([
      cachedFetch<RawHadithSectionResponse>(
        `hadith-item:eng-${collectionId}:${hadithNumber}`,
        [
          `${HADITH_RAW_BASE}/editions/eng-${collectionId}/${cleanNum}.min.json`,
          `${HADITH_CDN_BASE}/editions/eng-${collectionId}/${cleanNum}.min.json`,
          `${HADITH_RAW_BASE}/editions/eng-${collectionId}/${cleanNum}.json`,
        ],
        { useNextCache: true, timeoutMs: 12000 }
      ).catch(() => null),
      cachedFetch<RawHadithSectionResponse>(
        `hadith-item:ara-${collectionId}:${hadithNumber}`,
        [
          `${HADITH_RAW_BASE}/editions/ara-${collectionId}/${cleanNum}.min.json`,
          `${HADITH_CDN_BASE}/editions/ara-${collectionId}/${cleanNum}.min.json`,
          `${HADITH_RAW_BASE}/editions/ara-${collectionId}/${cleanNum}.json`,
        ],
        { useNextCache: true, timeoutMs: 12000 }
      ).catch(() => null),
    ]);

    const engItem = engData?.hadiths?.[0];
    const araItem = araData?.hadiths?.[0];
    if (!engItem && !araItem) return null;

    const sectionEntries = Object.entries(engData?.metadata?.section ?? araData?.metadata?.section ?? {});
    const sectionId = sectionEntries[0]?.[0];
    const sectionTitle = sectionEntries[0]?.[1];

    return normalizeHadithPair(
      colSpec.id,
      colSpec.name,
      engItem,
      araItem,
      sectionId,
      sectionTitle
    );
  }

  async getRandomHadith(options?: {
    collectionId?: string;
    excludeIds?: string[];
  }): Promise<Hadith> {
    const excludeSet = new Set(options?.excludeIds ?? []);
    const pool = options?.collectionId
      ? CURRENT_HADITH_CATALOG.filter((c) => c.id === options.collectionId)
      : CURRENT_HADITH_CATALOG;
    const collections = pool.length > 0 ? pool : CURRENT_HADITH_CATALOG;

    for (let attempt = 0; attempt < 12; attempt++) {
      const col = collections[Math.floor(Math.random() * collections.length)];
      if (!col.categories.length) continue;
      const cat = col.categories[Math.floor(Math.random() * col.categories.length)];
      try {
        const data = await this.getHadithCategory(col.id, cat.id);
        const list = data?.hadiths ?? [];
        if (list.length === 0) continue;

        const unseen = list.filter((h) => !excludeSet.has(h.id));
        const candidates = unseen.length > 0 ? unseen : list;
        return candidates[Math.floor(Math.random() * candidates.length)];
      } catch {
        // Retry with another book/collection on transient upstream failure
      }
    }

    throw new ContentProviderError('Unable to load a random hadith right now.');
  }

  async searchHadiths(query: string, collectionId?: string): Promise<Hadith[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const targets = collectionId
      ? CURRENT_HADITH_CATALOG.filter((c) => c.id === collectionId)
      : CURRENT_HADITH_CATALOG;

    const results: Hadith[] = [];
    const seen = new Set<string>();
    const addMatches = (list: Hadith[]) => {
      for (const h of list) {
        if (seen.has(h.id)) continue;
        const text = (h.translations.english?.text ?? '').toLowerCase();
        if (text.includes(q)) {
          seen.add(h.id);
          results.push(h);
          if (results.length >= 40) return true;
        }
      }
      return false;
    };

    // 1. Search matching category/book titles + core foundational sections (small, cached 24h)
    const sectionPairs: { colId: string; catId: string }[] = [];
    for (const col of targets) {
      for (const cat of col.categories) {
        if (cat.title.toLowerCase().includes(q)) {
          sectionPairs.push({ colId: col.id, catId: cat.id });
        }
      }
    }

    const coreFallbacks: { colId: string; catId: string }[] = [
      { colId: 'bukhari', catId: '1' },
      { colId: 'bukhari', catId: '2' },
      { colId: 'bukhari', catId: '78' },
      { colId: 'bukhari', catId: '81' },
      { colId: 'muslim', catId: '1' },
      { colId: 'abudawud', catId: '43' },
      { colId: 'tirmidhi', catId: '27' },
    ].filter((pair) => !collectionId || pair.colId === collectionId);

    const uniqueSections = new Map<string, { colId: string; catId: string }>();
    for (const p of [...sectionPairs.slice(0, 6), ...coreFallbacks]) {
      uniqueSections.set(`${p.colId}:${p.catId}`, p);
    }

    const sectionResponses = await Promise.allSettled(
      Array.from(uniqueSections.values())
        .slice(0, 8)
        .map((p) => this.getHadithCategory(p.colId, p.catId))
    );

    for (const res of sectionResponses) {
      if (res.status === 'fulfilled' && res.value) {
        if (addMatches(res.value.hadiths)) return results;
      }
    }

    // 2. If fewer than 10 matches or a single collection was chosen, run a quick full-edition search with short timeout
    if (results.length < 10) {
      const fullTargets = collectionId ? targets : targets.slice(0, 2);
      const fullResponses = await Promise.allSettled(
        fullTargets.map((col) =>
          cachedFetch<RawHadithSectionResponse>(
            `hadith-full:eng-${col.id}`,
            [
              `${HADITH_CDN_BASE}/editions/eng-${col.id}.min.json`,
              `${HADITH_RAW_BASE}/editions/eng-${col.id}.min.json`,
            ],
            { useNextCache: false, timeoutMs: 7000 }
          ).then((data) => ({ col, data }))
        )
      );

      for (const res of fullResponses) {
        if (res.status === 'fulfilled') {
          const { col, data } = res.value;
          const mapped = (data.hadiths ?? []).map((h) =>
            normalizeHadithPair(col.id, col.name, h, undefined)
          );
          if (addMatches(mapped)) return results;
        }
      }
    }

    return results;
  }

  async getRelatedHadithForVerse(surahNumber: number, ayahNumber: number): Promise<Hadith | null> {
    const surahMeta = getSurahMetaByNumber(surahNumber);
    if (!surahMeta) return null;

    try {
      // Sahih al-Bukhari Book 65: Prophetic Commentary on the Qur'an (Tafseer)
      const tafseerSection = await this.getHadithCategory('bukhari', '65');
      if (tafseerSection && tafseerSection.hadiths.length > 0) {
        const cleanTranslit = surahMeta.transliteration
          .toLowerCase()
          .replace(/^al-|^ash-|^as-|^ar-|^an-|^at-|^az-/g, '')
          .replace(/[^a-z]/g, '');
        const cleanEnglish = surahMeta.englishMeaning.toLowerCase();

        const matched = tafseerSection.hadiths.find((h) => {
          const text = (h.translations.english?.text ?? '').toLowerCase();
          return (
            (cleanTranslit.length >= 4 && text.includes(cleanTranslit)) ||
            (cleanEnglish.length >= 4 && text.includes(cleanEnglish))
          );
        });

        if (matched) return matched;
      }

      // Fallback to Virtues of the Qur'an (Book 66 of Sahih al-Bukhari) deterministically per surah/ayah
      const virtuesSection = await this.getHadithCategory('bukhari', '66');
      if (virtuesSection && virtuesSection.hadiths.length > 0) {
        const idx = hashStringDeterministic(`${surahNumber}:${ayahNumber}`) % virtuesSection.hadiths.length;
        return virtuesSection.hadiths[idx];
      }
    } catch {
      return null;
    }

    return null;
  }

  async getLibraryItems(): Promise<{ items: LibraryItem[]; total: number }> {
    throw new ContentProviderError(
      'Library source is not configured in Phase 1 (LIBRARY_ENABLED=false; awaits Phase 2 IslamHouse API).'
    );
  }

  async getLibraryItemById(): Promise<LibraryItem | null> {
    return null;
  }

  async getAudioReciters(): Promise<AudioReciter[]> {
    const [recitersRes, timingReads] = await Promise.all([
      cachedFetch<RawMp3RecitersResponse>(
        'mp3quran:reciters:eng',
        [`${MP3QURAN_API_BASE}/reciters?language=eng`],
        { useNextCache: true, timeoutMs: 15000 }
      ),
      cachedFetch<RawTimingRead[]>(
        'mp3quran:ayat_timing:reads',
        [`${MP3QURAN_API_BASE}/ayat_timing/reads`],
        { useNextCache: true, timeoutMs: 15000 }
      ).catch(() => [] as RawTimingRead[]),
    ]);

    const timingIds = new Set(timingReads.map((r) => r.id));
    const list: AudioReciter[] = [];

    for (const r of recitersRes.reciters ?? []) {
      const preferredMoshaf =
        r.moshaf.find((m) => m.surah_total === 114 && timingIds.has(m.id)) ??
        r.moshaf.find((m) => m.surah_total === 114) ??
        r.moshaf[0];

      if (!preferredMoshaf) continue;

      const availableSurahs = preferredMoshaf.surah_list
        .split(',')
        .map((n) => Number.parseInt(n.trim(), 10))
        .filter((n) => !Number.isNaN(n));

      if (availableSurahs.length === 0) continue;

      list.push({
        id: String(r.id),
        moshafId: preferredMoshaf.id,
        name: r.name,
        rewaya: preferredMoshaf.name,
        serverUrl: preferredMoshaf.server.endsWith('/')
          ? preferredMoshaf.server
          : `${preferredMoshaf.server}/`,
        availableSurahs,
        hasAyahTiming: timingIds.has(preferredMoshaf.id),
        attribution: AUDIO_ATTRIBUTION,
      });
    }

    list.sort((a, b) => {
      const aPrio = PRIORITY_RECITER_IDS.has(Number(a.id)) ? 0 : 1;
      const bPrio = PRIORITY_RECITER_IDS.has(Number(b.id)) ? 0 : 1;
      if (aPrio !== bPrio) return aPrio - bPrio;
      if (Number(a.id) === 54) return -1;
      if (Number(b.id) === 54) return 1;
      if (a.hasAyahTiming !== b.hasAyahTiming) return a.hasAyahTiming ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return list;
  }

  async getAudioTrack(surahNumber: number, reciterId = '54'): Promise<AudioTrack | null> {
    const surahMeta = getSurahMetaByNumber(surahNumber);
    if (!surahMeta) return null;

    const reciters = await this.getAudioReciters();
    const reciter =
      reciters.find((r) => r.id === reciterId) ??
      reciters.find((r) => r.id === '54') ??
      reciters[0];

    if (!reciter) return null;

    const paddedSurah = String(surahNumber).padStart(3, '0');
    const audioUrl = `${reciter.serverUrl}${paddedSurah}.mp3`;

    let ayahTimings: AyahTiming[] | undefined;
    if (reciter.hasAyahTiming) {
      try {
        const rawTimings = await cachedFetch<RawAyahTimingItem[]>(
          `mp3quran:timing:${reciter.moshafId}:${surahNumber}`,
          [`${MP3QURAN_API_BASE}/ayat_timing?surah=${surahNumber}&read=${reciter.moshafId}`],
          { useNextCache: true, timeoutMs: 12000 }
        );
        if (Array.isArray(rawTimings) && rawTimings.length > 0) {
          ayahTimings = rawTimings
            .filter((t) => typeof t.ayah === 'number' && t.ayah >= 1)
            .map((t) => ({
              ayah: t.ayah,
              startMs: t.start_time,
              endMs: t.end_time,
            }));
        }
      } catch {
        ayahTimings = undefined;
      }
    }

    return {
      reciterId: reciter.id,
      reciterName: reciter.name,
      rewaya: reciter.rewaya,
      surahNumber,
      surahName: surahMeta.transliteration,
      audioUrl,
      ...(ayahTimings ? { ayahTimings } : {}),
      attribution: reciter.attribution,
    };
  }
}
