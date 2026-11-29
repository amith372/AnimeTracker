// The wire contract of SPECS.md §8's one write path — plan 55 step 2 (`prd/41` q3 + q5, answered
// together because both of that PRD's own recommendations were wrong and the corrections interact).
//
// Deliberately free of imports and of `Deno.` globals, exactly like `_shared/oauthOrigin.ts` and
// for the reason that module's header gives: it can then be imported and EXECUTED by Jest
// (`__tests__/pushTargets.test.ts`) instead of having its source text asserted against the way
// `__tests__/deleteAccount.test.ts` is forced to. Deno writes the specifier with the `.ts`
// extension and Jest writes it without; no `moduleNameMapper` is needed for that to work.
//
// **What this is: a wire gate. What it is NOT: a decision.** `src/domain/malPush.ts`'s
// `buildPushTargets` decides which entries get pushed and as what, it stays client-side, and
// `CLAUDE.md`'s Conventions require that ("an Edge Function's job is 'make the MAL call with the
// right credential and hand back the DTO,' not 'decide what the DTO means'"). Refusing
// `status: "dropped"` as outside the wire contract is not deciding what to push — it is declining
// to send something SPECS.md §8 says this app never sends. The precedent is in-tree twice over:
// `taste-profile` and `taste-candidates` both carry a `readPayload` gate that checks the shape of
// what arrived and refuses it without interpreting it.
//
// Why the gate exists at all: before it, `mal-push` was the only one of the thirteen Edge Functions
// that read a client body and checked nothing — its `const { targets }: { targets: PushTarget[] } =
// await req.json()` was a type annotation, erased at build — and it is the only one that WRITES.
// `SPECS.md` §8 describes the push's scope as a property of this application, and until this module
// existed it was in fact a property of one client-side pure function the Edge Function's own header
// said it does not consult.
//
// **Stated narrowly, because the finding is easy to oversell** (`prd/41`'s "stated narrowly"
// paragraph): the caller holds their own OAuth grant against their own list, so nothing here is
// privilege escalation, and `manga/{id}/my_list_status` and `dropped` are both documented MAL
// endpoints and values. The bite is that §8's promise lived nowhere the wire could enforce it.

/**
 * MAL's three wire values for a list status — the exact strings `MalPushRepository`'s
 * `STATUS_TO_MAL` maps the domain's uppercase `PushStatus` onto, and the only three this app ever
 * sends. `SPECS.md` §8:204 is why widening this is a §3(a)(xii) decision and its own PRD rather
 * than an edit here.
 */
export const PUSH_STATUSES = ['plan_to_watch', 'watching', 'completed'] as const;

export type PushStatus = (typeof PUSH_STATUSES)[number];

export interface PushTarget {
  malId: number;
  status: PushStatus;
}

/**
 * The one sentence a refused body produces. It is shown to the user **verbatim**:
 * `errorMessage.ts`'s `isUserFacingEdgeStatus` is true for any 4xx, and `edgeFunctions.ts` rethrows
 * an unwrapped 4xx body as a `UserFacingError`, so this string has to be written for a person
 * rather than for a developer.
 *
 * It names neither the schema nor the field on purpose (`prd/41` q4). A malformed body is a
 * **client bug**, not a user error — no action the user takes fixes it — and the second half is
 * true of every state this can be reached in, because the gate runs before the loop issues its
 * first PUT. **It is unreachable from the real client**, which decides the wording as much as
 * anything: recorded here so a future reader does not go hunting for the user journey that
 * produces it.
 */
export const INVALID_TARGETS_MESSAGE =
  'Something went wrong preparing the export. Nothing was sent to MyAnimeList.';

/**
 * Validates a `mal-push` request body's `targets` and returns them typed, or `null` to mean
 * "refuse the whole request".
 *
 * **The whole body is refused, never filtered.** A half-accepted push is worse than a refused one:
 * the user would be told how many entries were exported, with no way to learn that the rest were
 * silently dropped on the way out rather than failed at MAL. One `null` here, one 400, nothing
 * sent.
 *
 * Three shape rules, and they are shape-only:
 *  - `targets` is an array. `[]` is **valid** and answers `{updated: 0, failed: 0}` — an empty
 *    array is a well-formed body, and the real client short-circuits before it ever sends one.
 *  - each `malId` is a positive integer. `Number.isInteger` rejects `NaN`, `Infinity`, `1.5` and
 *    `"12"` alike, and `> 0` rejects `0` and negatives — which is what keeps the path builder below
 *    from ever interpolating something that is not an id.
 *  - each `status` is one of `PUSH_STATUSES`, compared against the literal list rather than against
 *    a `string` type that erases at build.
 *
 * **What it deliberately does not check**, each because checking it would be a decision rather than
 * a shape (`prd/41`'s Edge cases):
 *  - whether a `malId` is in the user's library — the function cannot know without a Postgres read
 *    per target, and membership is domain logic.
 *  - duplicate ids — craftable, harmless and idempotent, since every PUT sets `status` and nothing
 *    increments. Deduping would be deciding what to push.
 *  - anything about `status` beyond the three strings. Which of the three a given entry gets is
 *    `buildPushTargets`' judgement and is not re-derived here.
 */
export function parsePushTargets(body: unknown): PushTarget[] | null {
  if (typeof body !== 'object' || body === null) return null;
  const targets = (body as { targets?: unknown }).targets;
  if (!Array.isArray(targets)) return null;

  const parsed: PushTarget[] = [];
  for (const target of targets) {
    if (typeof target !== 'object' || target === null) return null;
    const { malId, status } = target as { malId?: unknown; status?: unknown };
    if (typeof malId !== 'number' || !Number.isInteger(malId) || malId <= 0) return null;
    if (typeof status !== 'string' || !(PUSH_STATUSES as readonly string[]).includes(status)) return null;
    // Rebuilt rather than passed through, so nothing a caller attached beside these two fields can
    // reach the loop. `malPutAuthed` is already handed `{ status }` and nothing else, which is what
    // makes §8:205's "never touches score, dates, episode counts, tags, or comments" true today —
    // this keeps the target itself as narrow as the field set already is.
    parsed.push({ malId, status: status as PushStatus });
  }
  return parsed;
}

/**
 * The only way `mal-push` is allowed to spell a MAL list-status path. Both halves of success
 * criterion 3 live here: the endpoint shape is written once in this module, so no caller can reach
 * `manga/{id}/my_list_status` by composing its own string, and the id is re-checked at the point of
 * interpolation rather than only at the gate.
 *
 * The re-check is not redundant with `parsePushTargets`. It is unreachable through the function's
 * real path — the gate runs first — but it is what makes the guarantee structural instead of
 * sequential: a later edit that builds a target some other way (a retry list, a test fixture, a
 * second caller) cannot interpolate a non-id, and gets a thrown Error rather than a malformed PUT.
 * `malPutAuthed` keeps its generic `path` signature, which `prd/41` q3 chose on layering grounds —
 * hardcoding one endpoint's shape into a generic HTTP helper is the thing not to do.
 */
export function malListStatusPath(malId: number): string {
  if (typeof malId !== 'number' || !Number.isInteger(malId) || malId <= 0) {
    throw new Error('malListStatusPath needs a positive integer MAL id.');
  }
  return `anime/${malId}/my_list_status`;
}
