// Nothing invalidates the library on a timer while Realtime is healthy — plan 65, prd/51 q6(a).
//
// **What this guards.** `src/repositories/realtime.ts` used to run an unconditional
// `setInterval(… invalidateQueries(['library', userId]) …, 60_000)` for the life of the process,
// while `queryClient.ts` stated in writing that freshness comes from Realtime "not from polling"
// and set `staleTime: Infinity` on that basis. Because the invalidation was a *prefix* match, one
// tick marked five queries stale — the library, its `meta`, the taste profile, the stored "For you"
// list and the share link — so `staleTime: Infinity` was dead for the whole subtree and the share
// dialog could never be served from cache. The replacement fires on **known gaps** instead: a
// rejoin, a native foreground, and a poll that runs only while the channel is down.
//
// **Why a source scan and not a behavioural test.** `realtime.ts` cannot be imported under Jest at
// all: it reaches `supabaseClient` and, through `queryPersister`, AsyncStorage — the same constraint
// that put `src/domain/persistedQueries.ts` where it is. The repo's precedents for this shape are
// `__tests__/tasteProfileFunction.test.ts` and `__tests__/deadCode.test.ts`.
//
// **Every assertion runs against comment-stripped source**, in both polarities, for the reason
// `__tests__/announcedControls.test.ts` records at length: the file this one reads now carries a
// long comment *about* the timer it no longer has, so a raw-source `not.toContain('setInterval')`
// would fail on prose, and a raw-source positive assertion would be satisfied by prose.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

/** Comments stripped before any assertion is made. `[^\r\n]*` rather than `.*$` and no splitting on
 *  '\n' — this repo has mixed line endings on disk (git rewrites LF to CRLF on checkout), and a
 *  per-line `/\/\/.*$/` silently strips nothing on a CRLF file. Copied from
 *  `__tests__/announcedControls.test.ts`, which learned both halves the hard way. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
}

const REALTIME = 'src/repositories/realtime.ts';
const source = stripComments(readFileSync(join(repoRoot, REALTIME), 'utf8'));

/** The body of one top-level `function name(` declaration, from its signature to the first line
 *  that closes it at column 0. Crude on purpose: every function in this file is top-level and
 *  brace-closed at the left margin, and a real parser would be the only thing harder to trust than
 *  this. Used to make the assertions below about *where* a line sits, not merely that it exists. */
function functionBody(name: string): string {
  const start = source.indexOf(`function ${name}(`);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = source.indexOf('\n}', start);
  expect(end).toBeGreaterThan(start);
  return source.slice(start, end);
}

describe('realtime.ts has no unconditional refresh timer', () => {
  it('starts no interval in startLibraryRealtime', () => {
    // The deleted call site was in this function, beside the AppState listener. Every other
    // mechanism here is event-driven; the only surviving timer is the debounce and the down-poll,
    // and neither is created here.
    expect(functionBody('startLibraryRealtime')).not.toContain('setInterval');
  });

  it('creates an interval in exactly one place, and it is the down-poll', () => {
    const intervals = source.match(/setInterval\(/g) ?? [];
    expect(intervals).toHaveLength(1);
    expect(functionBody('startUnhealthyPoll')).toContain('setInterval(');
  });

  it('names the surviving constant for what it is', () => {
    // q4(c). The old name is the defect's other half: a constant called PERIODIC_MS is what let a
    // conditional backstop read as an unconditional one.
    expect(source).toContain('UNHEALTHY_POLL_MS');
    expect(source).not.toContain('PERIODIC_MS');
  });

  it('invalidates through the debounce and nowhere else', () => {
    // One `invalidateQueries` in the file, inside `requestInvalidate` — so the foreground, the
    // rejoin and the down-poll all collapse into a single refetch when they coincide (finding 4),
    // and no future call site can bypass the 2000 ms window by accident.
    expect(source.match(/invalidateQueries\(/g) ?? []).toHaveLength(1);
    expect(functionBody('requestInvalidate')).toContain('invalidateQueries(');
    expect(functionBody('startUnhealthyPoll')).toContain('requestInvalidate(userId)');
  });
});

describe('the rejoin invalidation is guarded', () => {
  it('does not fire on a channel\'s first SUBSCRIBED', () => {
    // Finding 5: the status callback fires on the initial join too, so an unguarded invalidation
    // here would refetch the library immediately after its first fetch — a doubled cold start on
    // every launch.
    const handler = functionBody('makeStatusHandler');
    expect(handler).toContain('if (hasBeenSubscribed) requestInvalidate(userId)');
    expect(handler).toContain('hasBeenSubscribed = true');
  });

  it('resets the flag and the generation per channel, in resubscribeRealtime', () => {
    // Both belong to the channel being replaced. A module-global flag that survived a sign-in would
    // make the next account's first join look like a rejoin; a stale status callback that was not
    // generation-guarded would start a down-poll for a channel that had just been torn down —
    // `removeChannel` fires CLOSED after the next channel is already installed.
    const body = functionBody('resubscribeRealtime');
    expect(body).toContain('hasBeenSubscribed = false');
    expect(body).toContain('channelGeneration += 1');
    expect(body).toContain('stopUnhealthyPoll()');
    expect(functionBody('makeStatusHandler')).toContain('if (generation !== channelGeneration) return');
  });

  it('stops the down-poll in all three places', () => {
    // Finding 6: on resubscribe, on reaching SUBSCRIBED, and in the disposer. Dropping the first
    // leaves a sign-out during a network outage re-creating queries for the account that left.
    expect(source.match(/stopUnhealthyPoll\(\)/g) ?? []).toHaveLength(4); // 3 call sites + the declaration
    expect(functionBody('makeStatusHandler')).toContain('stopUnhealthyPoll()');
    expect(functionBody('startLibraryRealtime')).toContain('stopUnhealthyPoll()');
  });
});
