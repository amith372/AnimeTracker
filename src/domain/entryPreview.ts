/**
 * Whose preview is being held, and therefore whether it may be drawn.
 *
 * `EntryImageDialog` is mounted once per Series Detail register and **never unmounts between
 * opens** — the mount is what gives Paper's `Dialog` its exit animation — so whatever it fetched
 * for the last entry is still in its state when the next one opens. Its effect used to clear that
 * state, but `useEffect` runs *after* paint, so entry B's first frame was B's title over **A's
 * cover and A's summary paragraph**. A wrong paragraph under a right title does not read as a
 * loading artefact; it reads as the app's answer.
 *
 * The fix is not to clear faster. It is to make the wrong state **unrepresentable**: the held data
 * carries the `malId` it was fetched for, so data for A simply is not data *for* B, and "ready" is
 * derived rather than tracked. That also removes a second wrong paint the clearing approaches leave
 * behind — on the very first open after mount, with no data held and no "loading" flag yet set,
 * the dialog printed "No summary available for this one.", the app's wording for a genuine MAL
 * absence, about an entry it had not fetched. See `prd/55` q1(a), signed 2026-11-23.
 *
 * This lives in `src/domain/` rather than inline in the component because a test can reach it here
 * — no test in this repo imports a component — and because it is the whole of the decision. The
 * module is thin on purpose; `src/domain/` holds thirty-odd single-purpose modules and its smallest
 * are `title.ts` at 21 lines and `seriesShape.ts` at 31.
 */

/** A preview that has resolved, tagged with the entry it was fetched for.
 *
 * The `malId` is the identity and it must be the **requested** one, captured where the request was
 * made — never read back from current props when the fetch resolves. Reading it late would validate
 * A's data against B's id and approve it, which is the original defect with extra steps. */
export interface HeldEntryPreview {
  malId: number;
  imageUrl: string | null;
  synopsis: string | null;
}

/**
 * The held preview if it belongs to the entry now open, otherwise `null`.
 *
 * It returns the preview rather than a boolean, so a caller needs no second `ready` flag beside it:
 * a non-null result is exactly what both render branches want, and `null` covers all three ways
 * there is nothing to draw — nothing held at all, held for a different entry, and held for this
 * entry but discarded because the dialog was dismissed mid-flight.
 *
 * **`null` means "show the spinner", not "show the empty state".** The distinction is the one a
 * pair of nullable fields could not make: a preview that resolved for *this* entry with both fields
 * empty is a real answer — MAL genuinely has no synopsis for plenty of individual seasons — and it
 * must reach the fallback sentence and an empty cover box. That case returns the held object, which
 * is non-null precisely because something is known about this entry.
 */
export function previewFor(
  held: HeldEntryPreview | null,
  entry: { malId: number } | null,
): HeldEntryPreview | null {
  if (held === null || entry === null) return null;
  return held.malId === entry.malId ? held : null;
}
