// `webAria` — the three web-only ARIA state attributes and the rule for when each is emitted.
//
// **Every expected value below is derived on paper from `docs/research/aria-state-attributes.md`,
// before the function was run.** That is not a formality here: the whole defect plan 70 fixes is a
// prop that is silently dropped, and `tsc` cannot catch a wrong `aria-*` attribute either, because
// react-native-web drops an unknown one without a word. A test written by reading what the function
// returned would record the mistake rather than find it.
//
// The three rules, each sourced in that file:
//
//   1. `pressed` emits `false` — `button` has **no implicit value**, so absence means "not a
//      toggle", which is a different control from a toggle that is off.
//   2. `selected` is emitted **only when true** — `option` and `tab` both carry
//      `Implicit Value for Role: Default for aria-selected is false`, so an explicit `false` adds
//      nothing. The user's answer, 2026-11-23, taken over the recommendation.
//   3. `currentPage` is emitted only when true — a **choice**, not a spec fact: ARIA 1.2 does not
//      state that an authored `aria-current="false"` is equivalent to absence.
//
// So the asymmetry is `pressed` against the other two, and NOT (as plan 70's sign-off had it)
// `pressed` and `selected` against `currentPage`. That correction came from step 0's reading and it
// changes an emitted value, which is why it has its own test below.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { webAria } from '@/a11y/webAria';

const repoRoot = join(__dirname, '..');

describe('rule 1 — a toggle button that is off still says so', () => {
  test('pressed: false emits the attribute', () => {
    // Derived, not observed: absence resolves to `undefined` on a role with no implicit value, and
    // `undefined` means "does not support being pressed". Dropping the attribute would turn every
    // unselected chip into a plain command button.
    expect(webAria({ pressed: false })).toEqual({ 'aria-pressed': false });
  });

  test('pressed: true emits it too', () => {
    expect(webAria({ pressed: true })).toEqual({ 'aria-pressed': true });
  });

  test('pressed left out emits nothing, because not every chip is a toggle', () => {
    // `AppChip`'s `selected` has no default any more, exactly so this case exists: the preview
    // screen's two "add with this status" chips are one-shot actions with no selection concept, and
    // announcing `aria-pressed="false"` would give them a toggle state they do not have.
    expect(webAria({ pressed: undefined })).toEqual({});
  });
});

describe('rule 2 — selected is emitted only when true', () => {
  test('selected: true emits the attribute', () => {
    expect(webAria({ selected: true })).toEqual({ 'aria-selected': true });
  });

  test('selected: false emits NOTHING, which is the half that was re-answered', () => {
    // `option` and `tab` default to false by their own Implicit Value for Role, so absence already
    // means what an explicit `false` would say. This is the one figure in this file that would have
    // been the other way round under plan 70's sign-off, before step 0's reading corrected it.
    expect(webAria({ selected: false })).toEqual({});
  });

  test('a row would need the opposite rule — and no row exists, which is why this is safe', () => {
    // ⚠️ The whole cost of rule 2, pinned so it cannot be forgotten silently. `role="row"` has no
    // implicit value, so there absence means "not selectable" and an explicit `false` is
    // load-bearing. The rule is safe only while no site in this repo uses that role.
    const roleSites: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
        const rel = `${dir}/${entry.name}`;
        if (entry.isDirectory()) walk(rel);
        else if (/\.tsx?$/.test(entry.name)) {
          const source = readFileSync(join(repoRoot, rel), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/[^\r\n]*/g, '');
          if (/accessibilityRole="row"|role="row"/.test(source)) roleSites.push(rel);
        }
      }
    };
    walk('app');
    walk('src');
    expect(roleSites).toEqual([]);
  });
});

describe('rule 3 — the current page is stated, never denied', () => {
  test('currentPage: true emits aria-current="page"', () => {
    // `page` is the token ARIA names for exactly this, and `aria-current` is the only one of these
    // attributes that is **global** — which is what makes it legal on `role="link"`, where
    // `aria-selected` is not.
    expect(webAria({ currentPage: true })).toEqual({ 'aria-current': 'page' });
  });

  test('currentPage: false emits nothing — a choice, and labelled as one', () => {
    // ARIA 1.2 does NOT say an authored `aria-current="false"` is equivalent to absence; its
    // MUST-NOT-expose sentence names "not present or … an empty string or undefined" and its values
    // table gives `false` a meaning. Absence is the idiom, so absence is what this emits — but the
    // justification is editorial, not normative, and the module's comment says so.
    expect(webAria({ currentPage: false })).toEqual({});
  });
});

describe('the vocabulary is closed', () => {
  test('nothing in, nothing out', () => {
    expect(webAria({})).toEqual({});
  });

  test('all three at once, each following its own rule', () => {
    // No site does this; it is here because the three rules are independent and a shared
    // early-return or a chained ternary would break exactly this case.
    expect(webAria({ pressed: false, selected: false, currentPage: false })).toEqual({
      'aria-pressed': false,
    });
    expect(webAria({ pressed: true, selected: true, currentPage: true })).toEqual({
      'aria-pressed': true,
      'aria-selected': true,
      'aria-current': 'page',
    });
  });

  test('aria-checked is deliberately NOT in this module', () => {
    // It is typed by RN (so it needs no cast) and it is **Required** rather than Supported on
    // `checkbox` and `radio` — ARIA §5.2.2's "MUST provide a non-empty value" — so a site may never
    // omit it. A function whose contract is "sometimes omits the key" is the wrong home for it, and
    // the five sites that write it write it directly.
    const source = readFileSync(join(repoRoot, 'src/a11y/webAria.ts'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\r\n]*/g, '');
    expect(source).not.toContain("'aria-checked'");
    expect(source).not.toContain('checked?');
  });
});
