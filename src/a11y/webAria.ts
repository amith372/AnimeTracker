// The three ARIA state attributes this app needs that React Native does not type, and the rule for
// when each one is emitted.
//
// **Why a module at all — and NOT for the reason plan 70 was signed off on.** React Native types
// exactly five `aria-*` state props: `busy`, `checked`, `disabled`, `expanded`, `selected`
// (`ViewAccessibility.d.ts`). `aria-pressed` and `aria-current` are **forwarded by react-native-web
// and declared by neither RN nor this repo**, which has no `.d.ts` of its own under `strict` — all
// of that is true and was verified again when this landed.
//
// **What does not follow, and what the plan assumed: that writing them costs a cast.** It does not.
// **TypeScript does not type-check a JSX attribute whose name contains a hyphen**, at all — probed
// 2026-11-26 on a `Pressable`: `zzz-nonsense={x}` compiles clean while `zzzNonsense={x}` is a
// TS2322. So `aria-pressed={selected}` inline needs neither a cast nor an ambient declaration, and
// q2's choice between "one small typed helper" and "the repo's first `.d.ts`" was a choice between
// two things, neither of which was required. **This module holds no cast. Do not add one, and do
// not re-read its absence as an oversight.**
//
// **The reason that survives is the one step 0's reading produced: the three rules below are not the
// same rule, and two of them cannot be written at a call site without being re-derived there.**
// `aria-selected` and `aria-current` are omitted when false, which inline is `{selected || undefined}`
// — a fragment that looks like a mistake, carries no citation, and would be copied to the next site
// by whoever reads it. One function, one table of rules, one place the ARIA reading is cited.
//
// **And the hyphen finding is a hazard, not just a convenience.** If `tsc` ignores the name, then
// `aria-presed={x}` compiles, react-native-web drops it silently, and nothing anywhere complains —
// the same failure mode as the twelve `accessibilityState` props this plan exists to end. The
// attribute names therefore appear exactly once each, here, and `__tests__/webAria.test.ts` is what
// holds them.
//
// **And `aria-pressed` / `aria-current` are web-only, not merely untyped.** A grep across all of
// `node_modules/react-native/Libraries/`, `types/` and `types_generated/` returns nothing for
// either — no declaration *and no runtime handling*. RN merges exactly five `aria-*` keys into
// `accessibilityState` and these are not among them. So at a toggle button there is no single prop
// both platforms read, and `AppChip` is a deliberate two-prop site rather than pretending otherwise.
//
// **The three rules, and they are NOT symmetric. Each is cited, and the asymmetry is not where it
// looks like it should be.** The authority is `docs/research/aria-state-attributes.md`, read off the
// W3C ARIA 1.2 Recommendation (`REC-wai-aria-1.2-20230606`) — cite that file, not this comment, and
// never ARIA 1.3, which is a Working Draft with no standing.
//
//   1. **`pressed` emits `false`.** `button` carries **no "Implicit Value for Role"**, so an absent
//      `aria-pressed` resolves to `undefined` — "does not support being pressed", i.e. an ordinary
//      command button, which is a different control from a toggle that is off. The role's own prose
//      spends a sentence on exactly that. (Note what is *not* the reason: `aria-pressed="false"` is
//      not special. `aria-checked`'s values table gives `false` the identical sentence.)
//   2. **`selected` is emitted ONLY WHEN TRUE.** `option` and `tab` both carry
//      `Implicit Value for Role: Default for aria-selected is false`, so on a conforming user agent
//      a tab with no `aria-selected` is **already** false rather than undefined — an explicit
//      `false` adds nothing those two roles did not already carry. **This was the user's answer on
//      2026-11-23, taken over the recommendation**, which was to emit it symmetrically with
//      `pressed`.
//      ⚠️ **The condition that makes it wrong, recorded because it is the whole cost of that
//      answer: `role="row"`.** A `row` has **no** implicit value, so there absence means
//      `undefined` = "the element is not selectable", and a true-only rule cannot say "selectable
//      but not selected". **No site in this repo uses `role="row"`** (verified 2026-11-23, and
//      `__tests__/webAria.test.ts` says so again). **If one ever takes this prop, this rule is wrong
//      and must change with it** — do not reach for `webAria({ selected })` on a row.
//   3. **`currentPage` is emitted only when true**, as `aria-current="page"`. This one is **a
//      choice, not a spec fact**, and the difference matters: ARIA 1.2's MUST-NOT-expose sentence is
//      conditioned on "not present or … an empty string or undefined" and does **not** name an
//      authored `false`, whose own values table entry gives it a meaning. So `aria-current="false"`
//      is legal; whether a user agent treats it as absent belongs to Core-AAM 1.2, which the
//      reading deliberately did not fetch. Absence is the idiom, and that is why it is used — not
//      because the spec says the two are equivalent.
//
// **`aria-checked` is deliberately absent from this module.** It is typed by RN, so it needs no
// cast, and its rule is the opposite of the two above: it is **Required** rather than Supported on
// `checkbox` and `radio` (ARIA §5.2.2, "MUST provide a non-empty value"), so a site may never omit
// it. Five sites write it directly for that reason, each with its own comment. A function whose
// contract is "sometimes omits the key" is the wrong home for an attribute that may never be
// omitted.
//
// **`tsc` cannot catch a wrong attribute here, which is why the rules are written down rather than
// inferred.** react-native-web drops an unknown `aria-*` prop silently — the same failure mode as
// the twelve `accessibilityState`/`accessibilityHint` props this plan exists to end.

/** What a caller means, in the app's own words, rather than in attribute names. */
export type WebAriaState = {
  /** A toggle button's pressed state. `false` IS emitted; `undefined` means "not a toggle". */
  pressed?: boolean;
  /** A tab's or option's selected state. Emitted only when `true` — rule 2 above. */
  selected?: boolean;
  /** "This is the page you are on", for a nav `link`. Emitted only when `true` — rule 3 above. */
  currentPage?: boolean;
};

/** Exactly the attributes this module may produce, so a test can name them and a reader can see
 * that nothing else is in the vocabulary. `aria-current` is narrowed to `'page'`: it takes a token
 * list, and `page` is the one this app has a use for. */
export type WebAriaAttributes = {
  'aria-pressed'?: boolean;
  'aria-selected'?: true;
  'aria-current'?: 'page';
};

/**
 * Turns a state into the `aria-*` attributes to spread onto a `Pressable`, applying the three rules
 * in the header. Returns `{}` when there is nothing to say, which spreads to nothing.
 *
 * It is a plain function rather than a hook because it reads no theme, no platform and no layout:
 * on native these attributes are inert and spreading them is a no-op, so there is nothing to branch
 * on. A `Platform.OS` check here would only hide that fact.
 */
export function webAria({ pressed, selected, currentPage }: WebAriaState): WebAriaAttributes {
  return {
    ...(pressed === undefined ? null : { 'aria-pressed': pressed }),
    ...(selected ? { 'aria-selected': true as const } : null),
    ...(currentPage ? { 'aria-current': 'page' as const } : null),
  };
}
