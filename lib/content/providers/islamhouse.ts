import {
  AudioReciter,
  AudioTrack,
  ContentProvider,
  Hadith,
  HadithCollectionMeta,
  LibraryItem,
  Surah,
  SurahMeta,
  Verse,
} from '../types';

const NOT_CONFIGURED_MSG =
  'IslamHouse / QuranEnc / HadeethEnc provider (Phase 2) is not configured yet. Set CONTENT_PROVIDER=current for Phase 1.';

/**
 * Phase 2 Provider Stub (QuranEnc, HadeethEnc, IslamHouse Library).
 *
 * Phase 2 implementation checklist:
 * - QuranEnc translations/tafsir:
 *   - Discover exact Oromo/Somali/English keys from QuranEnc list endpoint
 *   - Offer both Amharic keys `amharic_zain` and `amharic_sadiq`
 *   - GET /api/v1/translation/sura/{translation_key}/{sura_number}
 *   - GET /api/v1/translation/aya/{translation_key}/{sura_number}/{aya_number}
 * - HadeethEnc hadith:
 *   - Verify endpoints from https://hadeethenc.com/en/home#downloads and https://dev.islamiccontent.org
 *   - Support Arabic, Amharic, Oromo, English with explanation, grade, and source reference
 * - IslamHouse library:
 *   - Fetch server-side from https://dev.islamiccontent.org API using server-only env ISLAMHOUSE_API_KEY
 * - MP3Quran audio stays shared or reuses AudioProvider logic
 * - Update Attribution objects to credit QuranEnc / HadeethEnc / IslamHouse + version numbers
 */
export class IslamHouseContentProvider implements ContentProvider {
  readonly name = 'islamhouse' as const;

  async getAvailableQuranLanguages(): Promise<never> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getAllSurahMetas(): Promise<SurahMeta[]> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getSurah(): Promise<Surah | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getVerse(): Promise<Verse | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getRandomVerse(): Promise<Verse> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getVerseContext(): Promise<{ surah: SurahMeta; verses: Verse[] } | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getDailySelection(): Promise<{ verse: Verse; hadith: Hadith }> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getHadithCollections(): Promise<HadithCollectionMeta[]> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getHadithCategory(): Promise<{
    collection: HadithCollectionMeta;
    categoryTitle: string;
    hadiths: Hadith[];
    total: number;
  } | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getHadithById(): Promise<Hadith | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getRandomHadith(): Promise<Hadith> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async searchHadiths(): Promise<Hadith[]> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getRelatedHadithForVerse(): Promise<Hadith | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getLibraryItems(): Promise<{ items: LibraryItem[]; total: number }> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getLibraryItemById(): Promise<LibraryItem | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getAudioReciters(): Promise<AudioReciter[]> {
    throw new Error(NOT_CONFIGURED_MSG);
  }

  async getAudioTrack(): Promise<AudioTrack | null> {
    throw new Error(NOT_CONFIGURED_MSG);
  }
}
