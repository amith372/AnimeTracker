// Not a domain test — it reads the Edge Function tree's source, the same way
// __tests__/deleteAccount.test.ts, __tests__/sharedLibraryFunction.test.ts and
// __tests__/tasteProfileFunction.test.ts read theirs, and for the same reason: these are
// service_role functions against a real Postgres, and this repo has no harness for one (Jest
// covers pure src/domain/ logic; a local Supabase needs Docker, which isn't running on the dev
// machine). The behaviour that needs a real database is the step's user-run check against the live
// project; what lives here is the regression a manual check will never catch.
//
// Plan 63 step 2, prd/49-the-season-that-cannot-be-written.md q5(a). What it guards:
// `mal-monthly-sync`'s new-season insert built nine keys and no `user_id`, against a column that
// is `not null` with no default (`series.user_id`, in 20260807000000_series_schema.sql) and no
// trigger to fill it —
// so the one write that feature performs raised 23502 every time, and the `NEW` badge
// (`new_season_available = true`, written only on the line *after* that insert) had never once
// been drawn from real data. **It is the only server-authored library write in the app**: every
// other writer has `auth.uid()` in scope, so this is the only row literal in the repo that has to
// carry an owner id by hand — and the one that omitted it was perfectly well typed, which is why a
// typecheck is not the thing that catches this.
//
// **The rule, and why it is this one.** Every object literal anywhere under `supabase/functions/`
// that names a `series_id:` key must also name a `user_id:` key. Two simpler assertions were
// considered and both are worthless here:
//
//  - `expect(source).toContain('user_id')` **passes on the unfixed file**. `mal-monthly-sync`'s
//    `syncUserSeries` has `.eq('user_id', userId)` and its cron branch destructures `{ user_id }`,
//    neither of which has anything to do with the write. The usual trap is a `toContain` satisfied
//    by a comment; this one is a line worse — satisfied by unrelated working code.
//  - Anything keyed to `.insert({` **matches nothing in this repo**. The row literal is built in a
//    `const` and passed to `.insert()` separately.
//
// **Its limits, named here rather than discovered later.** A row assembled by spreading
// (`{ ...base, mal_id }`) or handed back by a helper evades the rule entirely — the same limit
// every source scan in this directory carries, and the reason this test was mutation-checked (red
// with the `user_id` key removed, green again) rather than trusted. A *quoted* key (`'user_id':`)
// would be blanked by the string-stripper below and read as a violation: that fails loudly rather
// than passing silently, which is the right direction for a scan to be wrong in.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const FUNCTIONS_DIR = 'supabase/functions';
const MONTHLY_SYNC = `${FUNCTIONS_DIR}/mal-monthly-sync/index.ts`;
const SHARED_LIBRARY = `${FUNCTIONS_DIR}/shared-library/index.ts`;

/** Every `.ts` file under supabase/functions/, as [repo-relative path, body] pairs. */
function functionSources(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (rel: string): void => {
    for (const entry of readdirSync(join(repoRoot, rel), { withFileTypes: true })) {
      const child = `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(child);
      else if (entry.name.endsWith('.ts')) out.push([child, readFileSync(join(repoRoot, child), 'utf8')]);
    }
  };
  walk(FUNCTIONS_DIR);
  return out;
}

/**
 * The same text with every comment, and the *contents* of every string, replaced by spaces — one
 * space per character, newlines kept, so every offset and line number still matches the original.
 *
 * Both halves are load-bearing, and each answers one of the three places `series_id` appears in
 * this tree today. Blanking comments is what stops `shared-library/index.ts`'s prose mention from
 * being read as code. Blanking string contents is what stops `.eq('series_id', seriesId)` — a
 * column name passed as an argument, not a key being written — from being read as a row literal,
 * and it also neutralises the braces and colons inside template literals, which would otherwise
 * throw off the brace matching below.
 *
 * Assumes no regular-expression literals in this tree (verified: there are none), since an
 * unescaped quote inside one would open a string that isn't there.
 */
function blankCommentsAndStrings(body: string): string {
  const out = body.split('');
  const blank = (from: number, to: number): void => {
    for (let i = Math.max(from, 0); i < Math.min(to, out.length); i += 1) if (out[i] !== '\n') out[i] = ' ';
  };
  let i = 0;
  while (i < body.length) {
    const c = body[i];
    const next = body[i + 1];
    if (c === '/' && next === '/') {
      const end = body.indexOf('\n', i);
      const stop = end === -1 ? body.length : end;
      blank(i, stop);
      i = stop;
    } else if (c === '/' && next === '*') {
      const end = body.indexOf('*/', i + 2);
      const stop = end === -1 ? body.length : end + 2;
      blank(i, stop);
      i = stop;
    } else if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < body.length) {
        if (body[j] === '\\') {
          j += 2;
          continue;
        }
        if (body[j] === c) break;
        j += 1;
      }
      blank(i + 1, j);
      i = j + 1;
    } else {
      i += 1;
    }
  }
  return out.join('');
}

/** The `{` opening the innermost object or block enclosing `at`, or -1 if `at` is inside none. */
function enclosingOpenBrace(code: string, at: number): number {
  let depth = 0;
  for (let i = at; i >= 0; i -= 1) {
    if (code[i] === '}') depth += 1;
    else if (code[i] === '{') {
      if (depth === 0) return i;
      depth -= 1;
    }
  }
  return -1;
}

/**
 * The key names declared directly inside the literal opened at `open` — its *own* keys, never a
 * nested literal's. Depth is counted over all three bracket kinds, so a key inside a nested
 * object, a call's arguments or an array is skipped rather than credited to this literal.
 *
 * A ternary at this depth (`{ a: cond ? b : c }`) contributes `b` as a spurious key name. Harmless:
 * the only way that could matter is a branch whose identifier is literally `user_id`.
 */
function ownKeys(code: string, open: number): string[] {
  const keys: string[] = [];
  let depth = 0;
  for (let i = open + 1; i < code.length; i += 1) {
    const c = code[i];
    if (c === '{' || c === '(' || c === '[') {
      depth += 1;
      continue;
    }
    if (c === '}' && depth === 0) break;
    if (c === '}' || c === ')' || c === ']') {
      depth -= 1;
      continue;
    }
    if (depth !== 0 || c !== ':') continue;
    const identifier = /([A-Za-z_$][A-Za-z0-9_$]*)\s*$/.exec(code.slice(0, i));
    if (identifier) keys.push(identifier[1]);
  }
  return keys;
}

interface RowLiteral {
  /** Repo-relative path, so a failure names the file rather than a byte offset. */
  path: string;
  /** 1-indexed line of the `series_id:` key itself. */
  line: number;
  keys: string[];
}

/** Every object literal in the Edge Function tree that names a `series_id:` key. */
function literalsNamingSeriesId(): RowLiteral[] {
  const out: RowLiteral[] = [];
  for (const [path, body] of functionSources()) {
    const code = blankCommentsAndStrings(body);
    for (const match of code.matchAll(/\bseries_id\s*:/g)) {
      const at = match.index ?? 0;
      const line = body.slice(0, at).split('\n').length;
      const open = enclosingOpenBrace(code, at);
      if (open === -1) throw new Error(`${path}:${line} names series_id: outside any braces — the scan cannot read it`);
      out.push({ path, line, keys: ownKeys(code, open) });
    }
  }
  return out;
}

const subjects = literalsNamingSeriesId();

describe('Edge Function row literals name the owner they are written for', () => {
  // Without this the whole file is vacuous: a scan that finds no subject passes every assertion
  // below while proving nothing at all. There is exactly one subject in the tree today
  // (mal-monthly-sync's new-season insert) and no reason to pin that number — a second legitimate
  // literal naming both keys should extend this test, not break it.
  test('the scan has a subject to make an assertion about', () => {
    expect(subjects.length).toBeGreaterThan(0);
  });

  test.each(subjects.map((subject) => [`${subject.path}:${subject.line}`, subject] as const))(
    '%s names user_id alongside series_id',
    (_where, subject) => {
      expect(subject.keys).toContain('series_id');
      expect(subject.keys).toContain('user_id');
    },
  );

  test('the one subject today is the monthly sync, the only server-authored library write', () => {
    expect(subjects.map((subject) => subject.path)).toContain(MONTHLY_SYNC);
  });

  test('a comment that mentions series_id is not a subject', () => {
    // shared-library/index.ts discusses `id`/`series_id` in prose. A scan that read comments would
    // report it as a literal missing its owner — a failure with nothing behind it. The first
    // assertion keeps this non-vacuous: it fails if that prose ever goes, rather than passing
    // because there was nothing left to ignore.
    expect(readFileSync(join(repoRoot, SHARED_LIBRARY), 'utf8')).toContain('series_id');
    expect(subjects.map((subject) => subject.path)).not.toContain(SHARED_LIBRARY);
  });

  test('a column name passed as a string is not a subject', () => {
    // mal-monthly-sync reads its seasons with `.eq('series_id', seriesId)`. The stripper is the
    // only thing that tells that apart from a key being written.
    const monthlySync = readFileSync(join(repoRoot, MONTHLY_SYNC), 'utf8');
    expect(monthlySync).toContain(".eq('series_id'");
    expect(blankCommentsAndStrings(monthlySync)).not.toContain("'series_id'");
  });
});
