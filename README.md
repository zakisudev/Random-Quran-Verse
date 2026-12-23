# Random Quran Verse (`quran.zakisu.com`)

A calm, modern Next.js App Router application for exploring, reading, listening to, and reflecting upon the Holy Quran and authentic Hadith in Arabic, Amharic, Afaan Oromo, Somali, and English.

Built by [Zekaria Mohammed Hussien](https://zakisu.com).

## Architecture Overview

- **Framework:** Next.js App Router (`app/`), React Server Components by default, TypeScript, Tailwind CSS v4 + semantic CSS design tokens (`app/globals.css`).
- **Content Adapter Layer (`lib/content/`):**
  - `lib/content/types.ts` defines normalized types (`Verse`, `Surah`, `SurahMeta`, `Hadith`, `LibraryItem`, `AudioTrack`, each carrying an `Attribution` object).
  - `lib/content/providers/current.ts` implements `ContentProvider` against Phase 1 sources (`fawazahmed0/quran-api`, `fawazahmed0/hadith-api`, and `mp3quran.net` API v3).
  - `lib/content/providers/islamhouse.ts` stubs the Phase 2 provider interface (`QuranEnc`, `HadeethEnc`, `IslamHouse`).
  - `lib/content/index.ts` selects the provider via `CONTENT_PROVIDER` (`current` | `islamhouse`). Pages and UI components import only from `@/lib/content`.

## Local Development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To run type-checking, linting, and production build verification locally:

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Environment Variables

See `.env.example`:

- `CONTENT_PROVIDER`: `current` (Phase 1 default) or `islamhouse` (Phase 2).
- `LIBRARY_ENABLED`: `false` by default in Phase 1 (returns 404 for `/library` and omits it from `sitemap.xml`). Set to `true` in Phase 2.
- `SPONSOR_SLOTS_ENABLED`: `false` by default (monetization disabled in Phase 1).
- `DONATIONS_ENABLED`: `false` by default.
- `PARTNER_BADGE_ENABLED`: `false` by default.
- `NEXT_PUBLIC_SITE_URL`: Canonical base URL (`https://quran.zakisu.com`).
- `NEXT_PUBLIC_GA_ID`: Optional Google Analytics 4 measurement ID.
- Phase 2 server-only secrets (`ISLAMHOUSE_API_KEY`, etc.) must **never** use the `NEXT_PUBLIC_` prefix.

## ISR Revalidation Intervals & Attribution

- **Quran Surah pages (`/read/[language]/[surah]`):** `revalidate = 86400` (24 hours) via Next.js fetch caching and SSG (`generateStaticParams` for all 114 surahs × active languages).
- **Hadith collection & category pages (`/hadith/...`):** `revalidate = 86400` (24 hours).
- **Homepage (`/`) & Daily Reflection (`/daily`, `/hadith`):** `revalidate = 3600` (1 hour) so daily deterministic selections roll cleanly while keeping edge TTFB fast.
- **Audio endpoints (`/api/audio`):** `s-maxage=86400, stale-while-revalidate=86400`.
- **Attribution & Version Metadata:** Stored inside the active provider's `Attribution` objects (`lib/content/providers/current.ts` in Phase 1; `lib/content/providers/islamhouse.ts` in Phase 2) and rendered automatically on every verse, surah, hadith, daily card, and library item via `<AttributionLine />`.

## Deploying to Vercel & Custom Domain (`quran.zakisu.com`)

Do **not** use static export (`output: 'export'`); ISR, `next/og` image generation, API routes, and permanent redirects require a standard Node/Vercel deployment.

1. Push the repository to GitHub and import it into Vercel (Framework Preset: **Next.js**).
2. Configure environment variables (`CONTENT_PROVIDER=current`, `LIBRARY_ENABLED=false`, `NEXT_PUBLIC_SITE_URL=https://quran.zakisu.com`).
3. Deploy and verify the generated `.vercel.app` URL.
4. Add `quran.zakisu.com` in Vercel **Project Settings → Domains**.
5. In your DNS provider for `zakisu.com`, create a **CNAME** record:
   - **Type:** `CNAME`
   - **Name / Host:** `quran`
   - **Value / Target:** `cname.vercel-dns.com` (or the project-specific CNAME target shown by Vercel)
6. Wait for DNS propagation and automatic HTTPS certificate provisioning in Vercel.

## Phase 2 Swap Checklist (QuranEnc / HadeethEnc / IslamHouse)

1. Paste Abdullah Radman's confirmed partner terms into the specification / review license constraints for monetization flags.
2. Implement `lib/content/providers/islamhouse.ts` against:
   - **QuranEnc API:** `/api/v1/translation/sura/{translation_key}/{sura_number}` and `/api/v1/translation/aya/{translation_key}/{sura_number}/{aya_number}` (discover exact Oromo/Somali/English keys from the QuranEnc list endpoint; offer both Amharic keys `amharic_zain` and `amharic_sadiq`).
   - **HadeethEnc API:** verify endpoints from `hadeethenc.com/en/home#downloads` and `dev.islamiccontent.org` (Arabic, Amharic, Afaan Oromo, English with explanation, grade, and reference).
   - **IslamHouse Library API:** fetch server-side via `dev.islamiccontent.org` with server-side `ISLAMHOUSE_API_KEY`.
   - **MP3Quran Audio:** keep existing MP3Quran v3 reciter + `ayat_timing` integration.
3. Verify `Attribution` fields (`sourceName`, `sourceUrl`, `publisher`, `translator`, `version`) on every normalized entity.
4. Flip environment variables (`CONTENT_PROVIDER=islamhouse`, `LIBRARY_ENABLED=true`, and monetization/partner flags only as explicitly permitted by confirmed partner terms).
5. Run `npm run typecheck && npm run lint && npm run build` and redeploy so ISR serves updated content seamlessly on identical URLs.
