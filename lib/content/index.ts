import { getConfiguredContentProvider } from '@/lib/feature-flags';
import { CurrentContentProvider } from './providers/current';
import { IslamHouseContentProvider } from './providers/islamhouse';
import type {
  ContentProvider,
  TranslationLanguageCode,
} from './types';

export * from './types';
export { QURAN_SURAHS, QURAN_TOTAL_AYAHS, getSurahMetaByNumber } from './quran-surahs';

const currentProvider = new CurrentContentProvider();
const islamHouseProvider = new IslamHouseContentProvider();

export function getContentProvider(): ContentProvider {
  const mode = getConfiguredContentProvider();
  return mode === 'islamhouse' ? islamHouseProvider : currentProvider;
}

export async function getAvailableQuranLanguages() {
  return getContentProvider().getAvailableQuranLanguages();
}

export async function getAllSurahMetas() {
  return getContentProvider().getAllSurahMetas();
}

export async function getSurah(surahNumber: number, language?: TranslationLanguageCode) {
  return getContentProvider().getSurah(surahNumber, language);
}

export async function getVerse(surahNumber: number, ayahNumber: number) {
  return getContentProvider().getVerse(surahNumber, ayahNumber);
}

export async function getRandomVerse(options?: { surahNumber?: number; excludeKeys?: string[] }) {
  return getContentProvider().getRandomVerse(options);
}

export async function getVerseContext(surahNumber: number, ayahNumber: number, radius?: number) {
  return getContentProvider().getVerseContext(surahNumber, ayahNumber, radius);
}

export async function getDailySelection(dateIso: string) {
  return getContentProvider().getDailySelection(dateIso);
}

export async function getHadithCollections() {
  return getContentProvider().getHadithCollections();
}

export async function getHadithCategory(collectionId: string, categoryId: string) {
  return getContentProvider().getHadithCategory(collectionId, categoryId);
}

export async function getHadithById(collectionId: string, hadithNumber: string) {
  return getContentProvider().getHadithById(collectionId, hadithNumber);
}

export async function getRandomHadith(options?: {
  collectionId?: string;
  excludeIds?: string[];
}) {
  return getContentProvider().getRandomHadith(options);
}

export async function searchHadiths(query: string, collectionId?: string) {
  return getContentProvider().searchHadiths(query, collectionId);
}

export async function getRelatedHadithForVerse(surahNumber: number, ayahNumber: number) {
  return getContentProvider().getRelatedHadithForVerse(surahNumber, ayahNumber);
}

export async function getLibraryItems(filters?: {
  language?: string;
  type?: string;
  query?: string;
}) {
  return getContentProvider().getLibraryItems(filters);
}

export async function getLibraryItemById(id: string) {
  return getContentProvider().getLibraryItemById(id);
}

export async function getAudioReciters() {
  return getContentProvider().getAudioReciters();
}

export async function getAudioTrack(surahNumber: number, reciterId?: string) {
  return getContentProvider().getAudioTrack(surahNumber, reciterId);
}
