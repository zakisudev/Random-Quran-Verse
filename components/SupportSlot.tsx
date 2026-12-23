import React from 'react';
import {
  areSponsorSlotsEnabled,
  isDonationsEnabled,
  isPartnerBadgeEnabled,
} from '@/lib/feature-flags';

/**
 * Reserved Phase 2 sponsor/support slot.
 * Renders nothing in Phase 1 while SPONSOR_SLOTS_ENABLED, DONATIONS_ENABLED,
 * and PARTNER_BADGE_ENABLED are false, and stays cleanly separated from verse text.
 */
export function SupportSlot() {
  const sponsors = areSponsorSlotsEnabled();
  const donations = isDonationsEnabled();
  const partner = isPartnerBadgeEnabled();

  if (!sponsors && !donations && !partner) {
    return null;
  }

  return (
    <aside
      aria-label="Community support"
      className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--text-secondary)]"
    >
      {partner && (
        <p className="font-medium text-[var(--text-primary)]">
          Content partner integration active.
        </p>
      )}
      {sponsors && (
        <p className="mt-1">Sponsor slot enabled for Phase 2 approved partners.</p>
      )}
      {donations && (
        <p className="mt-1">Support &amp; sadaqah jariyah slot enabled for Phase 2.</p>
      )}
    </aside>
  );
}
