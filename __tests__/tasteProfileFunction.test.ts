// Reads the taste-profile Edge Function's source, the same way __tests__/deleteAccount.test.ts and
// __tests__/detailFields.test.ts read theirs, and for the same reason: what matters about this
// function can't be reached from Jest any other way. It calls a third party and talks to a real
// Postgres, and this repo has no harness for either (Jest covers pure src/domain/ logic; a local
// Supabase needs Docker, which isn't running on the dev machine).
//
// What it catches is specifically the regression that would be silent. The PRD's whole compliance
// position — its reading of MAL agreement §3(a)(vii) — rests on one fact: no MAL API response ever
// reaches the model. The database sits between them. A later change that imported a MAL helper into
// this function to "enrich the prompt" would quietly dissolve that argument, and nothing else in
// the build would notice. The function's header comment says not to; a comment does not fail a
// build.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  acceptedCurrentNotice,
  CURRENT_PRIVACY_NOTICE_VERSION as SERVER_NOTICE_VERSION,
} from '../supabase/functions/_shared/privacyNotice';
import { CURRENT_PRIVACY_NOTICE_VERSION } from '../src/domain/consentGate';

const source = readFileSync(join(__dirname, '..', 'supabase', 'functions', 'taste-profile', 'index.ts'), 'utf8');

// The payload builder itself, read for the same reason: step 7 widened what the dropped list
// carries, and the one field §5 finds genuinely barred is an episode count. Asserting that here as
// well as in the function covers both ends of the wire — the thing that composes the payload and
// the thing that forwards it.
const builder = readFileSync(join(__dirname, '..', 'src', 'domain', 'tasteProfile.ts'), 'utf8');

// Where the ranker lives. q7's answer came with two obligations, and this is the second: a reason
// reaches the profile and never the scoring.
const ranker = readFileSync(join(__dirname, '..', 'src', 'domain', 'recommendations.ts'), 'utf8');

describe('taste-profile Edge Function', () => {
  test('never reaches MyAnimeList', () => {
    // The MAL helpers and the API host are the only ways this function could obtain a MAL
    // response at all, so their absence is the assertion. This is the one the compliance position
    // depends on.
    expect(source).not.toContain('malAuth');
    expect(source).not.toContain('malProxy');
    expect(source).not.toContain('api.myanimelist.net');
  });

  test('no episode count reaches the payload builder, or the prompt', () => {
    // PRD §5's one genuine bar. §4(f) is qualified "obtained through the API", which is what puts
    // a user-typed reason code and a tick-derived drop bucket inside the signed-off payload and an
    // imported `list_status.num_episodes_watched` outside it. So episode-level progress is barred
    // by compliance rather than merely expensive, and q7 asked for this assertion by name — the
    // distinction is far too easy to lose in a later "just make the prompt richer" change.
    //
    // Asserted as a *read* of the field rather than as the bare name, for the reason the
    // taste_profiles test below gives: tasteProfile.ts names the MAL field on purpose, in the
    // comment that explains why it is barred, and a substring check would be satisfied by deleting
    // the explanation. A property access or an object key is what actually puts it on the wire.
    for (const field of ['num_episodes_watched', 'episodesWatched', 'episodeCount', 'num_episodes']) {
      for (const [where, text] of [
        ['the function', source],
        ['the builder', builder],
      ] as const) {
        expect({ where, field, read: new RegExp(`[.\\[]\\s*['"]?${field}\\b`).test(text) }).toEqual({
          where,
          field,
          read: false,
        });
        expect({ where, field, key: new RegExp(`\\b${field}\\s*:`).test(text) }).toEqual({
          where,
          field,
          key: false,
        });
      }
    }
  });

  test('the ranker never reads a drop reason', () => {
    // q7's other obligation (PRD §4, plan 16 item 3). "Repetitive" is a verdict on pacing, and the
    // only thing a genre scorer can do with one is penalise Shounen — the wipe-out
    // DROPPED_GENRE_WEIGHT's comment warns about. A sentence can say the useful version, which is
    // why the reason feeds the profile and the scoring reads progress only.
    expect(ranker).not.toContain('dropReason');
    expect(ranker).not.toContain('DROP_REASON');
    // The type name too, added by plan 56 (`prd/42` criterion 8), which found this assertion
    // already here and extended it rather than writing a second source read over the same file.
    // It matters there specifically: that plan gave the ranker a *second* input from the user's
    // own marks (how far they got), and the obvious next one a reader reaches for is why they
    // stopped — which is the import this line forbids. `DropReason` is how it would arrive, since
    // the codes are a union type and a caller would have to name it.
    expect(ranker).not.toContain('DropReason');
  });

  test('the payload stays three lists of plain strings', () => {
    // Step 7 annotated the dropped entries ("Bravo (Boring, dropped around halfway)") rather than
    // turning them into objects, specifically so this gate could stay as narrow as it was: three
    // known keys, each an array of strings, everything else rejected before the key is spent. A
    // richer wire type would mean loosening the one thing standing between the app and a third
    // party, so the narrowness is asserted rather than left to the next reader's judgement.
    expect(source).toContain("const buckets = ['liked', 'watchedNeutral', 'dropped'] as const;");
    expect(source).toContain("typeof v !== 'string'");
  });

  test('re-checks privacy consent server-side', () => {
    // buildTastePayload already refuses client-side, but that gate is a promise and this is the
    // thing holding the key. Either one failing alone must not be able to send a library.
    expect(source).toContain('privacy_consented_at');
  });

  test('asks WHICH notice, and against the same number the client does', () => {
    // Plan 49 step 6 / prd/35. Two halves, and the second is the one no source-text assertion
    // could make: the comparison lives in `_shared/privacyNotice.ts` because Deno cannot import
    // `src/domain/consentGate.ts`, so the duplicate is IMPORTED AND EXECUTED here beside the
    // original and the two numbers compared. Bumping one alone — the forgettable half of prd/35
    // q4's choice of an integer over a content hash — fails here and nowhere else.
    expect(source).toContain('privacy_notice_version');
    expect(source).toContain('acceptedCurrentNotice(meta)');
    expect(SERVER_NOTICE_VERSION).toBe(CURRENT_PRIVACY_NOTICE_VERSION);
  });

  test('the server gate refuses a null and an older version, and accepts a later one', () => {
    // Derived from the clause, not from the function: a null version is an account that accepted
    // some notice nobody recorded (everything predating the migration), which §14 cannot treat as
    // consent to this one; a missing timestamp is an account that never accepted anything at all;
    // and a LATER version is someone better informed than this deployment, which must not be
    // refused — a deployed function can be older than the client bundle that wrote the row.
    const at = '2026-12-03T00:00:00.000Z';
    expect(acceptedCurrentNotice(null)).toBe(false);
    expect(acceptedCurrentNotice({ privacy_consented_at: null, privacy_notice_version: SERVER_NOTICE_VERSION })).toBe(
      false,
    );
    expect(acceptedCurrentNotice({ privacy_consented_at: at, privacy_notice_version: null })).toBe(false);
    expect(acceptedCurrentNotice({ privacy_consented_at: at, privacy_notice_version: SERVER_NOTICE_VERSION - 1 })).toBe(
      false,
    );
    expect(acceptedCurrentNotice({ privacy_consented_at: at, privacy_notice_version: SERVER_NOTICE_VERSION })).toBe(
      true,
    );
    expect(acceptedCurrentNotice({ privacy_consented_at: at, privacy_notice_version: SERVER_NOTICE_VERSION + 1 })).toBe(
      true,
    );
  });

  test('requires a signed-in caller', () => {
    // Without this, the consent check has no account to check against and the key is open to the
    // anon key, which every client bundle carries.
    expect(source).toContain('getRequestUserId');
  });

  test('reads the provider key from the environment, never a literal', () => {
    // Guardrail #1's rule, applied to the second provider key the app has: an Edge Function
    // secret, never a committed constant and never an EXPO_PUBLIC_ var.
    expect(source).toContain("Deno.env.get('GROQ_API_KEY')");
    expect(source).not.toMatch(/gsk_[A-Za-z0-9]/);
  });

  test('does not write the taste_profiles row', () => {
    // The client upserts it under its own RLS, so the profile and the fingerprint it came from are
    // written together by the one party that knows both — see TasteProfileRepository. A write from
    // here would be a row with no fingerprint, i.e. permanently stale.
    //
    // Asserted as the table access rather than the bare name, unlike delete-account's api_cache
    // assertion: that function's source genuinely never names the table, whereas this one's header
    // comment names taste_profiles on purpose, to say it isn't the writer. A substring check would
    // be satisfied by deleting that sentence.
    expect(source).not.toContain("from('taste_profiles')");
  });
});
