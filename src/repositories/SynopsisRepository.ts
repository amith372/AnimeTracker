// A show's plot summary — needed by the not-yet-tracked show preview screen
// (src/app/series/preview.tsx), both for the blurb under the genres line and the full-text popup.
// Reuses the same cached per-anime detail fetch as everything else (apiCache.ts), so this never
// costs an extra MAL request beyond what's already cached.
import { getAnimeDetailCached } from './apiCache';

/** Attribution footers MAL appends to its own synopsis text. Fine at the bottom of a scrollable
 * popup, but in a three-line blurb they can eat a whole line of the little space there is — and on
 * a short synopsis they can be most of what's visible. Stripped for display only; we still credit
 * MyAnimeList app-wide (MalAttribution, CLAUDE.md guardrail #4). */
const SOURCE_TAG = /\s*\[(Written by MAL Rewrite|Source:[^\]]*)\]\s*$/i;

/**
 * Cleans MAL's raw synopsis for display: drops the trailing source tag and collapses the hard line
 * breaks MAL embeds mid-paragraph, which otherwise render as ragged short lines in a clamped blurb.
 */
function tidy(raw: string): string {
  return raw.replace(SOURCE_TAG, '').replace(/\r/g, '').replace(/\n{2,}/g, '\n\n').trim();
}

/**
 * What the app says when a fetch *succeeded* and MAL simply has no summary for this show or season.
 *
 * One string, exported, for the two reasons that make a constant worth the import: it was written
 * two ways for one fact — "No summary available." on the preview screen's dialog and "No summary
 * available for this one." in the entry popup — and a test has to be able to pin it, because the
 * whole of plan 71 is that this sentence must be unreachable from a *failed* fetch and must stay
 * reachable from an empty one (prd/57 criteria 1 and 2, q4). The shorter form won: it was already
 * at two of the three sites, and "for this one" was carrying a distinction the dialog's own title
 * already makes.
 *
 * It lives here rather than in `src/domain/`, which holds derivation logic and no UI strings, and
 * here rather than in a component, because this file is what produces the condition it describes.
 * The precedent is `errorMessage.ts`'s `MAL_LINK_LOST_MESSAGE` — a user-facing constant exported
 * from `src/repositories/` precisely so a test can hold it (prd/57 sign-off finding 7).
 */
export const NO_SUMMARY_MESSAGE = 'No summary available.';

/** Returns `null` only for "MAL has no synopsis for this one", and **throws** for everything else.
 *
 * It used to catch everything and return that same `null`, with a comment citing CLAUDE.md
 * guardrail #5 — "Fail gracefully — a missing summary is never worth crashing over." The first half
 * of that guardrail was satisfied and the second was made impossible: it reads "Handle errors,
 * empty responses, and expired tokens without crashing; **surface a retry**", and a caller handed
 * `null` for both outcomes has nothing to offer a retry *of*. Three render sites printed
 * `NO_SUMMARY_MESSAGE` above about a failed request, and two more silently omitted a section the
 * show actually has — no false sentence, the same false belief.
 *
 * Note what is *not* classified here. `mal-anime-detail` flattens every MAL failure into a 500
 * carrying developer text, and 500 is the one status `isUserFacingEdgeStatus` excludes by design,
 * so the only failure this app can name on this path is offline — which `userFacingMessage` already
 * words. Everything else gets the caller's fallback, deliberately: the same distinction
 * `GeneratedCandidateRepository` draws between `NOTICE_NO_MATCHES` and `NOTICE_UNAVAILABLE`, whose
 * catch argues that the specific reason "is either not actionable or not theirs to act on". Naming
 * a 429 apart from a 404 would mean the Edge Function wording its own sentence at a deliberate
 * status, and therefore a deploy — out of scope (prd/57 finding 3 and Scope). */
export async function getSynopsis(malId: number): Promise<string | null> {
  const detail = await getAnimeDetailCached(malId);
  const raw = detail.synopsis?.trim();
  return raw ? tidy(raw) : null;
}
