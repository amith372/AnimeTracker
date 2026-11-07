# Critique ignore list

Findings matching the entries below are dropped silently by `$impeccable critique`. This file is
the only prior-run input a critique reads.

## WCAG / assistive-technology conformance — out of scope, decided 2026-10-14

AnimeTracker is a private, strictly non-commercial app used by the developer and a small circle of
people they know (see PRODUCT.md's Users and Accessibility & Inclusion sections). Formal
accessibility conformance is a deliberate non-goal, not an unknown. These were measured, priced,
and declined — re-raising them each run costs a review slot that a real defect should get.

Ignore:

- **Text contrast below WCAG AA (4.5:1) or AAA.** Includes `textFaint` (`#857868`, measured 3.80:1
  on Warm Paper), the status-hue-on-own-tint badges (amber "New season!" 1.74:1, `AiringBadge`
  green 2.27:1, amber rating badge 1.93:1), `heroMutedText` on the hero gradient (3.53–4.05:1),
  and white text on the brand-mark gradient (2.35–2.73:1). DESIGN.md records the real figures.
- **Non-text / UI-component contrast below 3:1** (WCAG 1.4.11). Includes the unchecked
  `SquareCheckbox` border (`checkboxUnchecked` `#D3C7B6`, 1.66:1) and the status dots.
- **Missing `accessibilityRole="header"`** and the absence of a heading structure on web.
- **Orphaned or invalid ARIA role nesting** — `menuitem` without a `menu` parent, `tab` without
  `tablist`, `radio` without `radiogroup`.
- **No focus-visible styling / no keyboard-only navigation path** on the wide-web layer, and
  sidebar nav rows being `Pressable` with `accessibilityRole="link"` rather than real anchors.
- **Font-scale clipping above ~1.3×** — the two deliberate `maxFontSizeMultiplier` caps, and fixed
  `webCard` / chip-row heights that clip rather than grow.
- **Missing `accessibilityLabel` on decorative or nested elements** — cover-art `<Image>` nested
  inside a parent that already carries a label, and `AtLogoMark`.

## Deliberately NOT ignored

Called out so the scope above isn't read wider than it is. Each of these reads as an
accessibility finding but fails for every user, so it stays in review:

- **Touch targets under 44pt / 48dp.** A ~32dp control is a mis-tap for an average thumb, not only
  an assistive-technology concern, so **every** sub-44 target stays in review wherever it is: a
  Paper `Chip` that sizes from its own label, `discover.tsx`'s ≈18dp "View all" (the only way into
  a full category), the ≈28dp chip on the share page strangers read, and any hand-rolled
  `Pressable` that lands under the minimum. A comment claiming a target was fixed while the code
  does not make it is the same finding, not a lesser one.

  **One example corrected, 2026-10-22 — the scope above is unchanged.** These lines used to cite
  `app/series/[id].tsx`'s status chips as *the* case: a comment claiming 44 over a `minHeight`
  sitting on the parent `ScrollView` rather than on the chip. That premise is false in this build.
  The row's `minHeight: 44` does reach the chip — measured twice, at 88 device px on a 2× DPR
  screen — because the chips are the `ScrollView`'s only children and stretch to its cross axis.
  Reporting that screen on the strength of these three lines alone would be reporting something
  the app does correctly, which is why the example is gone and nothing else here is.
- **`accessibilityLabel` missing on icon-only controls.** An unlabeled glyph with no text is
  undiscoverable to a sighted first-timer too — it is a copy/affordance problem that happens to
  also be an a11y one, so a new one is still a finding.

  **Re-counted 2026-10-25 (build_plan.md plan 24): none remain.** These lines said "6 unlabeled
  `IconButton`s, including two `dots-vertical` overflow menus and two `arrow-left` backs", and the
  2026-10-20 review revised that to three. In the tree as it stands **all eight `IconButton`s carry
  a label** — both `dots-vertical` menus read "More options", `preview.tsx`'s `arrow-left` takes its
  label from `useBackDestination()` so the glyph says where it goes, and Detail's bare back arrow is
  gone entirely (it became the × corner exit, plans 11/17). Counted over the working tree, which is
  what a critique reads; `HEAD` alone is older, since much of that work is still uncommitted. The
  scope above is unchanged — the count was the stale part, not the rule.
- **Illegible content on a filled `primary` surface** — white-on-`#7BA6D6` at 2.54:1 for every
  filled button and active chip, which is plain illegibility in the mainline rather than a
  conformance target.

  **The instance that named this is closed, 2026-10-25 (build_plan.md plan 24).** These lines cited
  `onPrimary` as a hardcoded `#FFFFFF` in `src/theme/theme.ts` across both themes. It is now a
  palette token (`colors.ts`'s `onPrimary`, with the reasoning on its own line), overridden to the
  page's warm near-black `#17130F` in `darkColors` (`useTheme.ts`) at 7.3:1, and read through
  `palette.onPrimary` by the Paper theme (`theme.ts`, which also routes `onSecondary` and
  `onTertiary` through it). Left here as a rule rather than pruned, like the touch-target example
  above: a *new* hardcoded white on a lightened `primary` is the same finding, and a run that
  re-reported the old one would be reporting something the app now does correctly.
