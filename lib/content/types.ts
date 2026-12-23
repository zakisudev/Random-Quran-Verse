export type TranslationLanguageCode = 'amharic' | 'oromo' | 'somali' | 'english';

export interface Attribution {
  sourceName: string;
  sourceUrl: string;
  publisher?: string;
  translator?: string;
  version?: string;
  licenseNote?: string;
}

export interface TranslationLanguageMeta {
  code: TranslationLanguageCode;
  label: string;
  nativeLabel: string;
  bcp47: string;
  hreflang: string;
  dir: 'ltr' | 'rtl';
  editionKey: string;
  attribution: Attribution;
}

export interface VerseTranslation {
  language: TranslationLanguageCode;
  editionKey: string;
  text: string;
  attribution: Attribution;
}

export interface TafsirEntry {
  language: 'arabic' | TranslationLanguageCode;
  dir: 'rtl' | 'ltr';
  bcp47: string;
  title: string;
  text: string;
  attribution: Attribution;
}

export interface Verse {
  surahNumber: number;
  ayahNumber: number;
  surahNameArabic: string;
  surahNameTranslit: string;
  surahNameEnglish: string;
  juz: number;
  page: number;
  arabicText: string;
  arabicAttribution: Attribution;
  translations: Partial<Record<TranslationLanguageCode, VerseTranslation>>;
  tafsir?: TafsirEntry;
}

export interface SurahMeta {
  number: number;
  nameArabic: string;
  transliteration: string;
  englishMeaning: string;
  ayahCount: number;
  revelationType: 'Meccan' | 'Medinan';
  juzStart: number;
  juzEnd: number;
  juzs: number[];
}

export interface Surah {
  meta: SurahMeta;
  verses: Verse[];
  availableLanguages: TranslationLanguageMeta[];
  attribution: Attribution;
}

export interface HadithCategoryMeta {
  id: string;
  title: string;
  hadithCount?: number;
}

export interface HadithCollectionMeta {
  id: string;
  name: string;
  arabicName: string;
  totalHadiths: number;
  categories: HadithCategoryMeta[];
  availableLanguages: ('arabic' | TranslationLanguageCode)[];
  attribution: Attribution;
}

export interface HadithGrade {
  scholar: string;
  grade: string;
}

export interface HadithTranslation {
  language: TranslationLanguageCode;
  text: string;
  attribution: Attribution;
}

export interface Hadith {
  id: string;
  collectionId: string;
  collectionName: string;
  hadithNumber: string;
  arabicNumber?: string;
  sectionId?: string;
  sectionTitle?: string;
  arabicText?: string;
  translations: Partial<Record<TranslationLanguageCode, HadithTranslation>>;
  explanation?: string;
  grades: HadithGrade[];
  referenceText: string;
  attribution: Attribution;
}

export type LibraryItemType = 'book' | 'article' | 'audio' | 'video';

export interface LibraryItem {
  id: string;
  title: string;
  author?: string;
  translator?: string;
  language: TranslationLanguageCode | 'arabic';
  type: LibraryItemType;
  description?: string;
  sourceUrl: string;
  downloadUrl?: string;
  format?: string;
  sizeLabel?: string;
  publishedYear?: string;
  category?: string;
  attribution: Attribution;
}

export interface AudioReciter {
  id: string;
  moshafId: number;
  name: string;
  rewaya: string;
  serverUrl: string;
  availableSurahs: number[];
  hasAyahTiming: boolean;
  attribution: Attribution;
}

export interface AyahTiming {
  ayah: number;
  startMs: number;
  endMs: number;
}

export interface AudioTrack {
  reciterId: string;
  reciterName: string;
  rewaya: string;
  surahNumber: number;
  surahName: string;
  audioUrl: string;
  ayahTimings?: AyahTiming[];
  attribution: Attribution;
}

export interface ContentProvider {
  readonly name: 'current' | 'islamhouse';
  getAvailableQuranLanguages(): Promise<TranslationLanguageMeta[]>;
  getAllSurahMetas(): Promise<SurahMeta[]>;
  getSurah(surahNumber: number, language?: TranslationLanguageCode): Promise<Surah | null>;
  getVerse(surahNumber: number, ayahNumber: number): Promise<Verse | null>;
  getRandomVerse(options?: { surahNumber?: number; excludeKeys?: string[] }): Promise<Verse>;
  getVerseContext(
    surahNumber: number,
    ayahNumber: number,
    radius?: number
  ): Promise<{ surah: SurahMeta; verses: Verse[] } | null>;
  getDailySelection(dateIso: string): Promise<{ verse: Verse; hadith: Hadith }>;
  getHadithCollections(): Promise<HadithCollectionMeta[]>;
  getHadithCategory(
    collectionId: string,
    categoryId: string
  ): Promise<{
    collection: HadithCollectionMeta;
    categoryTitle: string;
    hadiths: Hadith[];
    total: number;
  } | null>;
  getHadithById(collectionId: string, hadithNumber: string): Promise<Hadith | null>;
  getRandomHadith(options?: {
    collectionId?: string;
    excludeIds?: string[];
  }): Promise<Hadith>;
  searchHadiths(query: string, collectionId?: string): Promise<Hadith[]>;
  getRelatedHadithForVerse(surahNumber: number, ayahNumber: number): Promise<Hadith | null>;
  getLibraryItems(filters?: {
    language?: string;
    type?: string;
    query?: string;
  }): Promise<{ items: LibraryItem[]; total: number }>;
  getLibraryItemById(id: string): Promise<LibraryItem | null>;
  getAudioReciters(): Promise<AudioReciter[]>;
  getAudioTrack(surahNumber: number, reciterId?: string): Promise<AudioTrack | null>;
}
