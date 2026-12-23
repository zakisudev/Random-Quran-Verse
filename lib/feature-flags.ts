export type ContentProviderName = 'current' | 'islamhouse';

export function getConfiguredContentProvider(): ContentProviderName {
  const raw = process.env.CONTENT_PROVIDER?.trim().toLowerCase();
  if (raw === 'islamhouse') {
    return 'islamhouse';
  }
  return 'current';
}

export function isLibraryEnabled(): boolean {
  return process.env.LIBRARY_ENABLED?.trim().toLowerCase() === 'true';
}

export function areSponsorSlotsEnabled(): boolean {
  return process.env.SPONSOR_SLOTS_ENABLED?.trim().toLowerCase() === 'true';
}

export function isDonationsEnabled(): boolean {
  return process.env.DONATIONS_ENABLED?.trim().toLowerCase() === 'true';
}

export function isPartnerBadgeEnabled(): boolean {
  return process.env.PARTNER_BADGE_ENABLED?.trim().toLowerCase() === 'true';
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    return raw.replace(/\/+$/, '');
  }
  return 'https://quran.zakisu.com';
}
