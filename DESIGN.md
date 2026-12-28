---
name: AnimeTracker
description: A calm, precise personal anime watch-tracker built on real MyAnimeList data.
colors:
  primary: "#3B6EA5"
  ink: "#26201B"
  status-watched: "#10B981"
  status-watching: "#F59E0B"
  status-plan: "#8B5CF6"
  status-dropped: "#D2493C"
  status-forgot: "#64748B"
  status-partial: "#4FA3F7"
  background: "#F5F1EA"
  surface: "#FFFFFF"
  border: "#E6DDCF"
  meter-track: "#DCD2C2"
  text-primary: "#1F1A16"
  text-muted: "#6E6259"
  text-faint: "#857868"
  hover-wash: "#E9EDF3"
  cover-placeholder: "rgba(87,66,45,.08)"
  shadow: "#3A2A1C"
  shadow-dark: "#080604"
  brand-mark-start: "#FF6F61"
  brand-mark-mid: "#C58FC0"
  brand-mark-end: "#4FA3F7"
# Every value the dark palette overrides (`src/theme/useTheme.ts`'s `darkColors`); everything not
# listed here is shared with the light column above, because it sits on saturated colour or is the
# brand mark itself. Light is the base and dark is the diff, in the doc exactly as in the code.
colors-dark:
  primary: "#7BA6D6"
  on-primary: "#17130F"
  ink: "#7A6A58"
  background: "#17130F"
  surface: "#221C16"
  border: "#3A3128"
  meter-track: "#4A4034"
  text-primary: "#F3EDE4"
  text-muted: "#B4A798"
  text-faint: "#8D8071"
  checkbox-unchecked: "#544A3E"
  hover-wash: "#2A3541"
  cover-placeholder: "rgba(255,255,255,.07)"
  band-tint: "rgba(255,255,255,.05)"
  on-gradient: "#17130F"
  shadow: "#080604"
  ground-sm: "#221C16"
  ground-md: "#2C241C"
  ground-lg: "#382E24"
  brand-hero-start: "#6E322C"
  brand-hero-mid: "#55394F"
  brand-hero-end: "#23506F"
typography:
  display:
    fontFamily: "ZenKakuGothicNew_900Black"
    fontWeight: 900
  headline:
    fontFamily: "ZenKakuGothicNew_700Bold"
    fontWeight: 700
  title-font:
    fontFamily: "ZenKakuGothicNew_700Bold, ZenKakuGothicNew_500Medium"
    fontWeight: 700
  title:
    fontFamily: "PlusJakartaSans_700Bold"
    fontWeight: 700
  label:
    fontFamily: "PlusJakartaSans_600SemiBold"
    fontWeight: 600
  body:
    fontFamily: "PlusJakartaSans_400Regular"
    fontWeight: 400
  web-serif:
    fontFamily: "ShipporiMincho_700Bold"
    fontWeight: 700
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "22px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "40px"
  chip-status-active:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "42px"
  chip-status:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-faint}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "42px"
  card-poster:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    width: "184px"
  input-search:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    height: "44px"
  nav-sidebar-row-active:
    backgroundColor: "#EEF3F8"
    textColor: "{colors.text-primary}"
    rounded: "10px"
    height: "44px"
---

# Design System: AnimeTracker

## Overview

**Creative North Star: "The Watch Room"**

AnimeTracker reads like a calm, well-run control room, not a storefront: a steel-blue and slate palette, flat bordered surfaces with no drop shadows, and exactly one color per watch-status so a glance at a status dot tells you more than a sentence of copy would. Nothing here is trying to sell anything — it's a personal, non-commercial tool for a small circle of people who already have real MyAnimeList data, and the whole visual language is built to get out of the way of that data. The one deliberately warm note is the coral→pink→blue brand mark ("AT"); everywhere else, color is meaning, not decoration.

It must never look like, or read as, the official MyAnimeList app — that's a contractual constraint (see `PRODUCT.md`), not a style preference, and it shapes the palette choice as much as anything: nothing here borrows MAL's own blue/white identity.

The system runs on two visual registers from one shared token set. Native (and web under 900px) is a single-column, bottom-tab mobile app. Web at 900px and above becomes a genuine desktop layout — a fixed sidebar, poster-card grids, a two-column Series Detail — using the exact same colors, type, and component shapes, just rearranged for the wider canvas. It's one system wearing two layouts, not two systems.

**Key Characteristics:**
- Warm, bordered surfaces with real depth — a hairline border defines every surface's edge, and a three-step scale says how high it sits: cast light in the light appearance, raised ground in the dark one.
- One hue per watch-status, used nowhere else in the UI.
- Two typefaces doing distinct jobs (a third, reserved one on web only) — see Typography.
- A hard 900px layout swap on web, not a fluid responsive gradient.
- The brand-mark gradient is a signature with exactly four sanctioned uses — the "AT" mark, the sidebar wordmark beside it, the Discover hero, and the Catch up band's top edge — and nowhere else. Two of those draw it as a *field* rather than a mark, through a second token that is damped in dark; see Signature Gradient.

## Colors

Cool and restrained at rest — blue, slate, off-white — with color spent almost entirely on telling one of six watch-statuses apart at a glance.

### Primary
- **Control Blue** (`#3B6EA5`): the one interactive/brand color — primary buttons, active nav/filter states, links, the Series Detail hero gradient's starting stop, the "A" avatar circle.

### Neutral
The neutrals are **warm** — paper and ink, not fog and slate. This is where the system's whole temperature comes from, and it's deliberately the only place: warm neutrals cost nothing semantically, because a neutral carries no meaning, while re-tinting an interactive or status color would change what the app *says*.

- **Warm Paper** (`#F5F1EA`): page background, everywhere.
- **Pure White** (`#FFFFFF`): card/surface background, sits on top of Warm Paper. Deliberately *not* warmed — on a warm ground a white card reads as a lit surface rather than another shade of the same beige, and it's what gives the depth scale something to lift off. It is also all three of light's grounds, which is why the scale costs light nothing.
- **Warm Hairline** (`#E6DDCF`): the one border color used for every card, chip, and input outline **in light**. Dark has exactly one too, and it is not this hex — see Dark neutrals below. One role, two values, the same way the four inks below invert.
- **Warm Ink** (`#1F1A16`): primary text.
- **Muted Ink** (`#6E6259`): secondary text (subtitles, descriptions, genre lines).
- **Faint Ink** (`#857868`): faint text (counts, footnotes, timestamps). Measured **3.82:1 on Warm Paper** and 4.30:1 on Pure White, so it does *not* clear AA's 4.5:1 — an earlier version of this line claimed it did, which was wrong. It stays anyway: this is a private, non-commercial app and WCAG conformance is a recorded out-of-scope decision (see PRODUCT.md's Accessibility & Inclusion note), not an oversight. The cool grey it replaced sat at roughly 2.5:1, so this is a real improvement without being a pass. Don't re-assert AA here without re-measuring; `#6B6054` is the nearest value that would actually clear it.
- **Pale Sand** (`#D3C7B6`): unchecked-checkbox / disabled-adjacent strokes — visually close to Faint Ink and Warm Hairline by design; don't add a fifth near-identical neutral without checking these four first.
- **Track Sand** (`#DCD2C2`): the unfilled channel of a Progress Meter, and **the one sanctioned exception to the rule on the line above** — a fourth warm neutral, between Warm Hairline and Pale Sand, minted deliberately on 2026-10-18 and signed off rather than slipped in. The reason it is not Warm Hairline: what carries a meter's meaning is the *fill against the track*, not the track against the page, and a mid-tone status hue cannot clear 3:1 against any light track (white, the lightest possible, is 2.65:1 against Sky Blue — a ceiling, not a value to tune). Every step lighter is contrast bought where it counts: Track Sand gives 1.77:1 under Sky Blue and 1.70:1 under Signal Green, against 1.59:1/1.52:1 if Pale Sand were reused. The price, accepted: an empty track reads at 1.33:1 on Warm Paper, deliberately quiet, and the seen/skipped boundary is drawn with a 1px channel rather than with tone. The arithmetic is in `__tests__/themeContrast.test.ts`, not in this file's prose.
- **Deep Ink** (`#26201B`): a near-black warm brown reserved for high-contrast inverted surfaces — the selected filter chip on the mobile Library screen, and the floating toast/snackbar background on web. Not a text color.

**Muted Ink is no longer the same hex as the Slate status color.** Those two doubled up in the cool palette and the reuse was deliberate then; in a warm register a cool slate body text is precisely what reads as unconverted. Slate keeps its value as a *status* color only.

#### Dark neutrals

Dark is not a second design. It is this palette with the neutrals inverted, and the rule for reading
the column above is that **a name means the same thing in both appearances** — `border` is still the
one border, `text-muted` is still the subtitle ink. What changes is the number.

Nine values exist only in dark, and until 2026-11-06 none of them appeared in this file at all:

| role | light | dark | why it is not just the light value flipped |
|---|---|---|---|
| `primary` | `#3B6EA5` | `#7BA6D6` | Control Blue on a near-black page is nearly invisible, so it lightens. Which is why `on-primary` has to go **dark** (`#17130F`): white on `#7BA6D6` computes 2.54:1, the warm near-black computes 7.28:1. |
| Deep Ink / `ink` | `#26201B` | `#7A6A58` | The inverted-surface token. In light it is a near-black *behind* white text; in dark that job needs a **raised warm surface**, or the inversion vanishes into the page. Squeezed from both ends: white-on-fill at 4.5:1 caps its luminance at 0.1833, fill-on-surface at 3:1 floors it at 0.1369. `#7A6A58` sits at 0.1515. |
| `border` | `#E6DDCF` | `#3A3128` | A hairline draws a surface's edge, so it has to sit just off the surface it edges — lighter than `#221C16` in dark, darker than `#FFFFFF` in light. Inverting the light hex would give a near-white wire around every card. The two are tuned to the same *strength*, not the same distance: 1.32:1 against the dark surface against light's 1.35:1, so a card's edge reads equally quietly in both. |
| `text-primary` | `#1F1A16` | `#F3EDE4` | Warm Ink inverted, and still warm: a neutral grey here is what reads as an unconverted palette. |
| `text-muted` | `#6E6259` | `#B4A798` | Same inversion, same warmth, holding the same gap below primary. |
| `text-faint` | `#857868` | `#8D8071` | Barely moves, because it is already mid-scale — and the one place dark comes out **ahead**: `#8D8071` computes 4.80:1 on the dark page and 4.38:1 on the dark surface, where Faint Ink on Warm Paper is 3.82:1. The AA shortfall recorded above is a light-appearance shortfall; don't carry the claim across. |
| `checkbox-unchecked` | `#D3C7B6` | `#544A3E` | Pale Sand's opposite number: visible as a stroke on the dark surface without reading as checked. |
| `hover-wash` | `#E9EDF3` | `#2A3541` | The selection wash, desaturated blue lifted off the warm ground rather than the light wash darkened. It is also Paper's `secondaryContainer`, which is what fills the selected segment of the Catch up / Recommended toggle. |
| `meter-track` | `#DCD2C2` | `#4A4034` | Track Sand's opposite number — and dark is the **better** appearance for this component, since a mid-tone status hue clears 3:1 against a near-black track where it cannot against warm paper. |

Two more read as dark-only and are not: `#17130F` is the dark page, named Warm Near-Black and
discussed at length under *The dark depth story*, and `#382E24` is that section's `lg` ground. Both
are documented; neither is a loose value.

The arithmetic behind every figure in that table is in `__tests__/themeContrast.test.ts`, and the
reasoning in full is in `src/theme/useTheme.ts`'s comments. This table is the index, not the record
— when the two disagree, the code is right and this file is stale.

### Status Palette
The six colors below are the system's real semantic core (`src/theme/statusColors.ts`). Each maps 1:1 to exactly one watch-status, everywhere a status renders — the Library list/grid dot, the Series Detail status pill, recommendation-card ratings badges excluded.

- **Signal Green** (`#10B981`) — Watched (complete).
- **Warm Amber** (`#F59E0B`) — Currently watching. Also used at 14% opacity (`rgba(245,158,11,.14)`) as the "new season available" badge tint.
- **Queue Violet** (`#8B5CF6`) — Plan to watch.
- **Muted Clay Red** (`#D2493C`) — Dropped. Deliberately a soft terracotta, not an alarm red — this is a personal tracker, not an error state.
- **Slate** (`#64748B`) — Watched, details forgotten. Note: this exact hex doubles as the app's default muted-text color (`textMuted`) elsewhere — an intentional reuse, not a collision, but a reason not to introduce a separate "muted grey" token.
- **Sky Blue** (`#4FA3F7`) — Watched, partial ("3/5 seasons"). Also the terminal stop of the brand-mark gradient below.

**Three places reuse a status hue for something that is not a status, and that list is closed.** Each was looked at on 2026-10-22 and kept; none of them is a precedent, and each is recorded here so the next reader does not re-raise it.

- **`error: palette.red`** (`src/theme/theme.ts`) — Paper's MD3 `error` slot takes the Dropped hue. The alternative is a second terracotta a few degrees away, for the handful of places Paper draws an error, and two near-identical reds in one app reads worse than one red doing two jobs. **Do not mint a second red.**
- **The "Currently airing" badge** (`src/components/AiringBadge.tsx`) — a Signal Green dot and label on a 12% green wash. Green here is "live right now", which is the convention everywhere outside this app, and the badge spells the words out beside the dot, so the hue is never the only channel. It replaced an all-caps "AIRING" chip in the row's own blue, which read as one more badge among many and said nothing.
- **"Mark all"** (`app/series/[id].tsx`) — an outlined button with Signal Green text, because the button's entire meaning is *make all of this watched*, and watched is green.

### Signature Gradient (brand mark)
- **Brand Mark Gradient** (`#FF6F61` → `#C58FC0` → `#4FA3F7`): coral → pink → sky blue. The system's one saturated, expressive color. It has exactly four sanctioned uses, and that list is the whole list:
  1. The "AT" logo mark, everywhere.
  2. The wide-web sidebar wordmark, as a gradient-clipped text fill beside the mark.
  3. **The Discover hero** — the full banner fill (see Layout).
  4. **The Catch up band's 3px top edge** on wide web — a rule, never a fill, because the cards sitting on that band need a calm ground.
- **Two tokens, one gradient.** `brandGradient` is the mark and the wordmark (uses 1 and 2); `brandHeroGradient` is the same three hues drawn as a *field* (uses 3 and 4). They are separate tokens because they part company in the dark appearance: a 36px mark can be full-chroma anywhere and is **pinned in both appearances** — an icon that changes with the system appearance is a different icon — while a 200px band of the same hues on a `#17130F` page was by a wide margin the brightest area in the app, so the field variant is **damped in dark** to `#6E322C → #55394F → #23506F`. White hero copy still clears AA on all three damped stops (9.7 / 10.1 / 8.6:1); the arithmetic lives in `__tests__/themeContrast.test.ts` rather than in this file's prose.
- **The Android themed icon is the A alone, not the AT lockup.** On Android 13+ with "Themed icons" on, the launcher drops the colour artwork and tints a single-colour layer (`assets/android-icon-monochrome.png`, cut by `scripts/assets/generate-monochrome.py`). That layer carries the brush **A** and nothing else — no tile, no character, no petals, no T. It is half the monogram on purpose: the artwork is a raster with no vector master, the T is a warm mid-band stroke that no luminance threshold reaches, and the alternatives were a commissioned redraw or shipping no themed layer at all. The A is fitted to the same 66dp safe zone as the colour foreground and lands at 7.60% ink on the 432px canvas, against the placeholder chevron it replaces at 7.35% — so it reads at the same weight as the tinted icons beside it. **This is the one place the brand is deliberately not the full lockup**; everywhere a person can see type and colour together, it is AT.
- **Why Discover gets a hero and no other screen does.** Discover is the only surface a user arrives at without already knowing what they want; every other screen opens onto their own data. The hero is built around the search input rather than decorating a title, so the gradient marks the one place the app asks a question instead of answering one. A matching hero was built for "For you" and removed: that screen opens onto a list you already own, and a full-bleed gradient in front of it is ceremony between the user and their own library.

### Interaction Wash
- **Hover Wash** (`#EEF3F8`): a very light Control-Blue-tinted background, used for both the active-route/active-filter state and hover feedback on plain row-shaped pressables (sidebar nav rows, Library's status filter rows, wide-web status chips). Formalizes a value that was already being hand-typed in two places before the colorize pass below.
- **Cover Placeholder** (`rgba(87,66,45,.08)`): a soft warm wash standing in for a missing/loading cover image on surfaces sitting directly on Warm Paper/Pure White (poster tiles, grid cards, recommendation cards). Also the fill of the wide-web Catch up band. The gradient hero banners keep their own translucent-white placeholder instead; they already sit on color.

### Named Rules
**The One Status, One Color Rule.** Each of the six status colors means exactly one watch-status, everywhere in the app. Never reuse Signal Green, Warm Amber, Queue Violet, Muted Clay Red, Slate, or Sky Blue for anything that isn't that status — including charts, badges, or one-off accents. The three exceptions are named and closed under Status Palette above (`error`, the airing badge, "Mark all"); anything not on that list is a violation, and the list does not grow by precedent.

**The Borrowed-Blue Ban.** Never introduce a blue closer to MyAnimeList's own brand blue than Control Blue already is, and never pair blue-on-white in a way that could be mistaken for MAL's own UI chrome (contractual — see `PRODUCT.md`).

**The Token Rule.** Anything with a colour in it lives in `Palette` (`src/theme/colors.ts`); nothing that draws lives in a module const beside it. This is structural, not tidiness: `useTheme.ts` builds the dark appearance as a spread of `Palette` with the moving keys overridden, so a colour declared *outside* that type cannot be overridden, cannot be re-measured when a second appearance is added, and is therefore light-only **by construction rather than by choice**. That is the one shape of bug the file can have, and it is how the brand gradient came to paint the brightest field in the app onto a near-black page, and how the depth scale went its whole life without dark steps. A palette entry may still be *deliberately* appearance-invariant — `brandGradient` and `heroGradientStart` both are — but it has to say so, by being left out of `useTheme.ts`'s override list on purpose. Pinned is a decision; unreachable is an accident.

## Typography

**Display / Title Font:** Zen Kaku Gothic New (500 Medium / 700 Bold / 900 Black)
**Body Font:** Plus Jakarta Sans (400 Regular / 500 Medium / 600 SemiBold / 700 Bold)
**Web-Only Serif:** Shippori Mincho (700 Bold) — reserved, not general-purpose (see Named Rules). **700 Bold is the only weight shipped**: `ShipporiMincho_800ExtraBold` was loaded under no style name and was removed 2026-10-21, and `__tests__/fontPayload.test.ts` now fails on a face loaded that nothing draws. It reaches web alone through the `webSerifFont.web.ts` / `webSerifFont.ts` resolver split — a platform *resolution* boundary, not a runtime guard, because Metro does not tree-shake and a `Platform.OS` check left the whole 42MB family in the native graph.

**Character:** A blocky, confident geometric sans (Zen Kaku Gothic New) carries anime titles and screen headlines; a plainer, highly legible UI sans (Plus Jakarta Sans) carries everything else. The pairing reads as calm and functional, not editorial — nothing here is trying to look like a magazine.

### Hierarchy
- **Display** (900, Zen Kaku Gothic New): configured for the largest MD3 display-scale text; rarely invoked directly today, reserved for a rare, very large moment.
- **Headline** (700, Zen Kaku Gothic New): screen-level titles — "Library" / "Discover" / "For you" headers, the Series Detail hero title.
- **Title font** (700 Bold / 500 Medium, Zen Kaku Gothic New, via the shared `SeriesTitleText` component): every actual anime/show/season title, wherever it renders — Library rows and grid cards, Series Detail, poster tiles, recommendation cards, the entry-image popup. This is a distinct rule from Headline above; see Named Rules.
- **Title** (700 Bold / 600 SemiBold, Plus Jakarta Sans): component-level titles — list-row and card titles that are not a show's own name.
- **Label** (600 SemiBold / 500 Medium, Plus Jakarta Sans): chips, buttons, filter counts, small UI labels.
- **Body** (400 Regular, Plus Jakarta Sans): paragraph text, subtitles, descriptions, genres line.

### Named Rules
**The Title Font Rule.** Any text that names an actual anime, show, or season always renders through `SeriesTitleText` (Zen Kaku Gothic New, Bold or Medium) — never the plain body font, regardless of which screen or component it's in. This is what visually separates "what show is this" from all surrounding UI chrome.

**The Section Label Rule.** Every label that names a *section* — the group above a list, a column, a chip row or a dialog's choices — renders through `SectionLabel` (`src/components/SectionLabel.tsx`): **sentence case, 12px, `letterSpacing: 0`, Faint Ink**, at all ten sites. Never uppercase and never tracked. There were nine of these hand-rolled before it, as literal upper-case strings (not `textTransform`, so there was no one switch to throw) across four sizes and three letter-spacing values; a tenth upper-cased at render and so was invisible to the grep that counted nine. Tracking exists to rescue caps, so with the caps gone it goes too, and the size and Faint Ink are what make these recede. `__tests__/sectionLabel.test.ts` reads the source tree and fails if a tracked or shouted heading comes back. **One deliberate consequence:** the reconcile screen's heading was `textMuted` and is now `textFaint` like the other nine — a real contrast drop on that one surface, taken rather than carved out, since an exception is how the nine became nine.

**The Web Serif Exception.** Shippori Mincho appears in exactly three places, only on web at ≥900px: the sidebar wordmark ("AnimeTracker"), the page-level headline titles (Library / Discover / For you), and the Series Detail hero title on wide web. It never appears on native, never below the 900px breakpoint, and never substitutes for the Title Font Rule above — an anime title on the wide-web Series Detail hero still reads as a headline moment, not a `SeriesTitleText` title, so this is the one place Zen Kaku Gothic New is deliberately not used for a show's name.

## Layout

Two registers, one hard breakpoint (900px, `useIsWideWeb`), no in-between state — below it, mobile; at or above it, desktop. Native never crosses into the desktop register regardless of screen size.

**A tablet therefore gets the phone register, deliberately.** `app.json:11` declares `supportsTablet: true`, and the rule above admits no exception for size, so an iPad runs the single-column bottom-tab layout at full tablet width rather than the sidebar. That is a decision, not an oversight — but it is an **unchecked** one: this dev environment has no Mac, no iPad and no simulator for one, so nothing in this document has been looked at above phone width on native.

**Owed: the measure.** There is no rule here yet for where a wide block's content *ends*, because the code has no single number for it — six wide screens currently reach eight different content right edges, spread over 499px. A `layout.contentMeasure`, and the rule that goes with it ("at ≥900px every block begins and ends on the measure"), belong in this section and are deliberately **not written yet**: writing the rule first would make this document assert something the app does not do, which is the exact failure the 2026-10-22 documentation pass existed to close. It has its own PRD, sequenced after plan 28. This line is the placeholder, and it comes out when that lands.

**Mobile / narrow web:** single-column, edge-to-edge screens, bottom-tab navigation between Library / Discover / For you, safe-area-aware headers, horizontal-scrolling chip rows for filters, vertical lists for content. Gutters and padding follow the spacing scale (4 / 8 / 12 / 16 / 24px), with screen-edge padding typically 16px (`spacing.lg`).

**Wide web (≥900px):** a fixed 232px left sidebar (logo, wordmark, three nav rows, MAL attribution footer) sits beside the routed content, which itself often splits into its own two-column body — e.g. Library's ~200px status-filter column beside a flexible poster grid, or Series Detail's flexible entries list beside a fixed 240px status-chip column. **Poster/grid cards come in two column widths, and which one a grid wears is the grid's own** — corrected 2026-12-28 (plan 101 q2 (a)); this line named one of them and called it the rule. The **Library's** grid is the ~184px column with 22px gaps (`GRID_CARD_WIDTH` and `GRID_GAP` in `app/(tabs)/index.tsx`). **“For you” and Discover** share a ~178px column with 16px gaps (`WEB_CARD_WIDTH` and `WEB_CARD_GAP` in `src/components/WebPosterCard.tsx`, where 178 is a 158px cover column plus a 10px gutter on each side) — **one number, because they draw one card**, which is what *“the same layout as the for you”* was asked for and means. A third width would need a reason here. React Native has no native CSS grid, so neither is `grid-template-columns: repeat(auto-fill, minmax(...))`: the Library's and Discover's grids **measure their own box and derive a `numColumns`** from it (`gridColumnsForCards`), which is auto-fill's behaviour by arithmetic rather than by keyword, while For you wraps with flex and caps its *column* to whole cards instead (`gridWidthForCards`). Saying “approximated via flex-wrap” described all three until the Library stopped doing it.

**The 480px onboarding column** (`layout.onboardingColumn`). Three of the four onboarding screens — account, privacy, reconcile — cap their content at 480px and centre it, leaving Warm Paper either side. **Login is the exception, and deliberately so** (plan 74 / `prd/60` q1): it centres its column but caps its three *text* blocks at this number individually, because its controls shrink-wrap and a 480px box round the brand mark and the pill would be a visible change on a wide window. The visible result is the same measure on all four; the mechanism is not, and this line claimed otherwise until 2026-12-14. Before this they set padding alone, so on a 1920px window every text field and pill button drew ~1870px wide and the privacy notice ran about 260 characters a line. 480 less the 16px gutters leaves 448 of content: roughly 64 characters at `bodyMedium`'s 14px, inside the 45–75 a line should hold. **The form and the prose share one number** because the prose is set at 14px, where a wider column would overrun the measure rather than improve it — and 480 is the Discover searchbar's existing cap rather than a fifth unrelated width. Unlike everything else in this register it is **not gated on the 900px breakpoint**: the same style is already correct on a phone, where the cap never binds, so there is no second layout to keep in step.

### Screen headers — three shapes, one per kind of arrival
- **Discover** opens on a **hero**: a brand-gradient banner carrying the screen name, one orientation line, and the search input itself. Bottom corners are 30px on mobile (reusing the Series Detail banner's "big media moment" exception rather than inventing a second treatment); on wide web it bleeds the full content width with square corners.
- **For you** opens on a **header band**: title, one subtitle line, and the refresh action, sharing the page background and closed by a single Warm Hairline rule. No surface of its own — a background *and* a rule separates twice, which makes a header read as a sheet floating above the page rather than the top of one.
- **Library** keeps its own header row (logo mark, title, search, count, overflow menu) — denser than the other two because it carries real controls.

## Elevation & Depth

Depth is real, and it comes from a three-step scale (`shadows` in `src/theme/colors.ts`, spread through `depth()`) working *with* the hairline border and the background/surface contrast — not instead of them. A surface still gets its border; the step says how far off the page it sits.

- **`sm`** — resting surfaces that separate from the page without announcing themselves: mobile Library rows, the Catch up band.
- **`md`** — things you can pick up: poster art (Library grid covers, poster tiles), recommendation cards.
- **`lg`** — the one or two things per screen sitting above everything else: the wide-web Detail hero card, the Discover hero, and every Paper dialog and menu.

Each step is two halves — a **cast shadow** and a **ground**, the surface a card at that step draws. Two rules make the cast read as light rather than as smudge:

- **Every step carries a vertical offset and a soft blur.** Light comes from above, so a shadow falls below. A zero-offset shadow is a glow — decoration pretending to be depth.
- **The cast color is a warm near-black, never grey or pure black.** On a warm ground a neutral-grey shadow reads as dirt. Tinting the shadow toward the surface it falls on is what keeps depth looking like light. It is `#3A2A1C` in light and `#080604` in dark — see below for why that is not the same hex twice.

`elevation` rides along in each step for Android, which ignores the other props entirely, and `depth()` is what picks between them: `shadow*` on native, `boxShadow` on web, built from the same four numbers so the two cannot drift. Do not hand-write either — a step is spread, never retyped.

### The dark depth story

**In light the scale is cast light. In dark it is raised ground.** That is one scale measured twice, not two designs, and the reason is arithmetic rather than taste.

A shadow can only darken what is behind it, and the dark page is already Warm Near-Black `#17130F`. The darkest a *fully opaque* true-black cast can take it is **1.09:1** — shallower than light's *shallowest* step, `sm`, at 1.13:1. Three distinguishable levels cannot be cut out of a 1.00–1.09 band; the attempt lands them about three levels of 8-bit apart, which banding on a cheap panel erases. Raising the ground has the whole range instead, which is what MD3 does in dark and why.

So dark's three steps are grounds climbing off the page:

| step | dark ground | vs. the page | vs. the step below |
|---|---|---|---|
| `sm` | `#221C16` | 1.10:1 | 1.10:1 |
| `md` | `#2C241C` | 1.21:1 | 1.10:1 |
| `lg` | `#382E24` | 1.39:1 | 1.15:1 |

`lg`'s 1.39:1 is light `lg`'s 1.35:1 matched, so the top of the scale reads the same height in both appearances. `sm` is dark's own `surface`, `#221C16`, unchanged — so the scale is anchored on a value already signed off, and only `md` and `lg` are new. In light all three grounds are Pure White `#FFFFFF` — the hex `surface` already drew at every one of these call sites, so **light did not move when this landed**.

The cast does not go away in dark; it still draws a surface's *edge*, at light's own offsets, blurs and opacities. It only stops being a glow. `#3A2A1C` is below Warm Paper but *above* a `#17130F` page, so compositing it at `lg`'s 0.16 gave `#1D1711` — a halo lighter than the page, around every card in the app. `#080604` is the same warm hue taken below the page, so the cast darkens in dark exactly as it does in light. **This is what "a card's ground is never lighter than the page" means: the halo, not the card.** A card's ground is lighter than its page in dark on purpose — that is the scale.

The grounds are also Paper's `elevation.level1/2/3` (`src/theme/theme.ts`), so a Paper dialog and a hand-rolled card cannot land on different steps. `level4`/`level5` resolve to `lg` rather than to Paper's own defaults, which in dark are a cool violet-grey: the scale has three steps on purpose, so a component asking for a fourth gets the highest one we have rather than another designer's color.

Gradients are the other depth cue, and they are separate from this scale: the brand mark, the Discover hero, and the Series Detail / Preview hero banner (Control Blue → `heroGradientEnd`). A gradient surface takes a cast but no ground — it draws its own.

Paper's own components may still carry a small native platform default *elevation* that isn't explicitly stripped — Snackbar is the remaining one, since Dialog and Menu now draw their ground from the scale. Treat it as a known minor exception, not a pattern to extend.

### Named Rules
**The Depth-With-Borders Rule.** A new surface gets a 1px Warm Hairline border *and* the step matching its role — never a shadow alone. The border is what defines the surface's edge at rest; the step only says how high it sits. Reach for `shadows.sm`/`md`/`lg` rather than hand-rolling shadow props, so a surface can't quietly invent a fourth elevation.

**Take both halves of a step, or say why not.** A real surface draws `backgroundColor: colors.shadows.<step>.ground` *and* spreads `depth(colors.shadows.<step>)`. The ground is read explicitly rather than arriving inside the spread, because six of the ten call sites are a gradient, a cover wrapper or Paper's Searchbar, all of which bring their own ground — and a key that silently overrode theirs in one appearance only is the shape of bug this section exists to prevent. Taking the cast alone is correct for those six and wrong for a card: a card with no ground is on the page in dark, however deep its shadow says it is.

**Shadow the artwork, not the column.** Where a card is a transparent column with a title underneath (Library grid cards, poster tiles), the shadow belongs on the cover wrapper, not the outer card — otherwise it outlines the text block too. This is what makes a poster grid read as objects lying on a surface.

## Shapes

Radius scale: `xs` 6px, `sm` 8px, `md` 12px, `lg` 16px, `xl` 22px, `pill` 999px (fully round). Cards lean on `lg`, cover art is derived from its drawn width (see The Cover-Art Shape Rule below) and the brand mark from the size it is drawn at (The Brand-Mark Shape Rule); search inputs and status/filter chips lean on `pill` or near it (`md`-adjacent, 10–11px, for the sidebar's nav rows). Borders are always 1px Warm Hairline; no double borders or inset strokes.

Two observed one-offs sit outside the scale: the mobile Series Detail/Preview banner's 30px bottom corners (a deliberate "big media moment" exception, larger than any token) and the wide-web `DetailHeroCard`'s 20px card radius (close to but not literally `xl`/22px — should just become `radii.xl` rather than staying its own magic number). **Two is exhaustive as of 2026-11-22, and it was not before.** The brand mark *multiplied* its own radius — `size * (radii.md / 40)`, a flat 0.3 of the side — so it put six more values outside the scale (7.8, 10.2, 10.8, 14.4, 19.2, 22.8) across seven call sites, and this line read "two" through all of them. A radius that is never written down is invisible to a design review, which reads rendered screens; the six are gone because `markRadius` now bands them onto the scale. So **re-derive this count rather than trusting it** the next time a radius is computed instead of named.

### Named Rules
**The Scale-First Rule.** Before hardcoding a new corner radius, check whether `xs`/`sm`/`md`/`lg`/`xl`/`pill` already covers it, or extend the scale in `src/theme/colors.ts` — don't add a one-off literal.

**The Cover-Art Shape Rule.** A cover's corner radius is a function of how wide the cover is drawn, and of nothing else. `coverRadius(width)` (`src/theme/colors.ts`) is the only place that decides it — `sm` below 72px, `md` from 72 to 140, `lg` above 140 — and `src/components/CoverImage.tsx` is the only thing that applies it, at all thirteen cover sites. The bands are the existing scale, not three new numbers. Before this, those sites carried four radii with no relationship to size: a 104px hero cover took 16 while a 158px card cover took 12 and the 200px entry popup took 12 as well, and one site wrote a raw `8` instead of naming a token. **The same object drawn at three roundnesses reads as three objects** — that is the whole reason, and it is why a call site does not get to choose. Two exceptions, both of them places the width rule cannot speak: a cover clipped by its own parent passes radius 0, and a cover inset inside a rounded container takes the **concentric** radius (outer − inset), which is what the For-you card's 6px is — not a fourth band.

**The Brand-Mark Shape Rule.** The brand mark's corner radius is a function of the size it is drawn at, and of nothing else. `markRadius(size)` (`src/theme/colors.ts`) is the only place that decides it — `xs` below 32px, `sm` from 32 to 71, `md` from 72 to 140, `lg` above 140 — and `src/components/AtLogoMark.tsx` is the only thing that applies it, at all seven mark sites (26 the share page's brand row, 36 the sidebar and both Library headers, 48 the share page's "isn't being shared" state, 64 the privacy notice, 76 the login screen). It is the Cover-Art Shape Rule's reason applied to a second object — **the same object drawn at six roundnesses reads as six objects** — and the bands are the scale, not new numbers. **It is a separate function rather than `coverRadius` because the mark has a ceiling cover art does not:** the artwork is a baked raster that loses ink above a ~0.25 corner fraction (measured on `assets/mark.webp` — 0.25 clips zero pixels, 0.30 clips 48), which is why the scale grew `xs` 6 for the 26px row, where `sm` 8 is 0.308 and would clip as badly as the formula it replaced. A photograph has no such edge, so the two rules share their bands and not their bottom step.

**The hazard that comes with `xs`, stated because the pixels hide it.** The For-you card's cover radius is `radii.lg - 10` = 6 and **must stay that subtraction** — it is the concentric exception named above, pinned as such by `__tests__/coverRadius.test.ts`. Rewriting it as `radii.xs` changes nothing on screen and deletes a documented exception to the width rule: same number, two meanings, and only one of them is a scale step.

## Components

Chosen direction: **tactile and responsive** — components should give visible feedback on interaction, not sit dead until touched. Two treatments, two hooks, one rule.

The two **treatments** are the whole vocabulary: a row-shaped element takes the Hover Wash as a background, and a poster/grid card takes a **0.92 opacity dip** instead — a card cannot take the padding a wash needs without shifting its cover art off its exact size. A bare text link (a "View all", a "Read more", a back link) takes the card treatment for the same reason: there is no box to wash.

The two **hooks** are the same treatments on the two input devices. `useHover` (`src/hooks/useHover.ts`) is hover, and is a deliberate no-op off web. `usePressFeedback` (`src/hooks/usePressFeedback.ts`) is the finger, applied through `Pressable`'s `({ pressed })` style callback at all 32 reachable hand-rolled `Pressable`s — which works identically on native and on web. **Press-in and release are both instant**: a ~120ms ease-out on release was specified and dropped on 2026-10-22, because RN 0.86 has no typed CSS-transition style props and this tree carries neither `Animated` nor Reanimated. **Never `android_ripple`** — a ripple drawn into a view `removeClippedSubviews` has detached is the known bad pairing, and the style callback has no such problem.

At a site with a selected state, follow `!active && pressed && pressStyle`: washing over an already-active row reads as the selection being taken away rather than as a press.

Paper-managed components (`Card`, `Button`, `Chip` used as-is) rely on Paper's own state layer and are out of scope — this rule covers only the pressables this codebase built the primitive for. **An earlier version of this section said native got "Paper's built-in ripple/press-opacity", which was true of Paper's components and of nothing else:** React Native's own `Pressable` has no default feedback at all, so until `usePressFeedback` landed every one of the 33 hand-rolled pressables was silent under a finger while this document said otherwise.

### Named Rules
**The Touch-Target Rule.** Every interactive element is at least **48dp** on its short side, and that number exists exactly once: `minTouchTarget` in `src/theme/colors.ts`. It is 48 rather than 44 because 48dp is Android's Material floor and 44pt is iOS's HIG floor, and the taller of the two is the one that gets met — `__tests__/touchTargets.test.ts` *derives* it as `Math.max(48, 44)` rather than reading the constant back, so the reason survives the value. **Twelve style objects name it and nothing in the tree hardcodes 42, 44 or 48**; the test scopes itself to exactly those three literals, which are the two heights that have ever been a target here plus the floor itself.

The twelve are two different claims and should not be read as one. **Seven are the target** — `AppChip`'s own `target`, Discover's "View all", the Library's overflow-menu row and wide filter row, the Add dialog's status rows, `EntryRow`'s `compact` density, and the web sidebar's nav rows. **Five are squeeze guards** on a horizontal row: RN's horizontal `ScrollView` defaults to `flexShrink: 1`, so a tall sibling `FlatList` crushes the row and clips every chip's text — measured live at **30dp** with a full Library list. Those five carry `flexShrink: 0` alongside the height, and two of them carry the floor *plus* their content container's padding, because the guard has to cover the row's whole content height or the squeeze eats the padding instead of the chip.

**One component is the chip** (`src/components/AppChip.tsx`), and it is a bare `Pressable` rather than Paper's `Chip` for a touch-target reason. Paper's MD3 Chip sizes to its label (~32dp) and reaches its row's height only because a scroll view's content container stretches its children on the cross axis — so a `minHeight` on the Chip paints a taller `Surface` with the **ripple still at the label's height**, a `minHeight` on the row does nothing at all inside a *wrapping* View, and an `alignItems: 'center'` anywhere on the path silently cancels the whole mechanism. **All three were real bugs in this app.** A `Pressable` *is* the target, so one `minHeight` means the same thing in a scrolling row, a wrapping row and a stacked column, and no caller has to know which it is in.

Two properties of how the floor is applied, each pinned by that test:
- **It is applied last**, after the caller's `style`, which is the difference between a floor and a default: a call site cannot lower it, so a twelfth chip cannot be written wrong.
- **`justifyContent: 'center'` travels with the height**, not with the shape. A `minHeight` with no main-axis rule leaves one line of label pinned to the top of the taller box — a control that measures 48 and looks misaligned — and a site overriding the shape would otherwise drop it.

**The history is the reason this is a rule and not a number.** Eleven call sites each owned their own height, so a fix could only ever be applied eleven times, and three separate passes applied it five: each stopped at the first style key that matched and left the sibling two lines below untouched — the wide-web status chip beside the mobile one, the two share-page filter rows beside the genre row that was lifted, the Library filter row whose `minHeight` its own content container cancelled. The scope above is the whole scope; **narrowing it is a change to this rule, not a tidy-up.**

### Buttons
- **Shape:** fully round (`pill`, 999px).
- **Primary:** Control Blue background, white text, ~18px horizontal padding, 40px height (matches Discover's "Add" button).
- **Outlined/Ghost:** Control Blue border and text on a transparent/white background; fills solid on press or hover.

### Chips
- **Style:** `md` radius (12px, or the 10–11px near-`md` variant used in web nav/status rows), 1px Warm Hairline border, Pure White background at rest.
- **Selected/active state:** Control Blue fill, white text, border matches fill. On the mobile Library screen specifically, the selected filter chip uses Deep Ink instead of Control Blue — a deliberate one-off for that single control, not a general rule.

### Cards / Containers
- **Corner style:** `lg` (16px) for a card's own outer shape; `xl`-equivalent (~20–22px) for the Series Detail hero card. The **cover art inside** a card is not a fixed `lg` — it takes `coverRadius(width)`, so a 110px poster tile's cover is 12 where a 158px grid card's is 16 (see The Cover-Art Shape Rule).
- **Background:** Pure White on Warm Paper.
- **Depth strategy:** both halves of the step matching the card's role — ground *and* cast — `sm` for resting rows, `md` for poster cards, `lg` for a screen's hero card. See Elevation & Depth.
- **Border:** 1px Warm Hairline.
- **Internal padding:** follows the spacing scale, typically `md`–`lg` (12–16px).

### Inputs / Search
- **Style:** `pill` radius, Pure White (or Warm Paper on the wide-web Library header) background, 1px Warm Hairline border. The Discover hero's search input is the one exception: it sits on the gradient with no border and `md`'s cast instead (no ground — it draws `onGradient`), because a hairline disappears against a saturated fill.
- **Focus:** relies on the platform's native text-input focus affordance; no custom focus ring implemented today.

### Navigation
- **Native / narrow web:** bottom tab bar, three items (Library / Discover / For you), active tab tinted Control Blue, inactive tinted Slate.
- **Wide web:** fixed left sidebar — logo mark + wordmark, three nav rows each with a small status dot (filled Control Blue when active, Pale Sand when not) and a `#EEF3F8` background wash on the active row, MAL attribution pinned to the bottom.
- **Leaving a screen that has no tab bar** (today only Series Detail) is one `close` button in the **top-right corner of the gradient hero**, last in the same action row as the heart and the bin, in both registers. Icon-only: an × in a corner already reads as "leave this screen", and the *destination* — which is wherever you came from, not always the Library — is carried by the button's hover caption and its `accessibilityLabel` instead of by visible words. **Never hardcode that destination's name.** It comes from `useBackDestination()`, over `src/domain/backDestination.ts`, because a control that says "Back to library" while going back to For you is the exact defect this replaced. Surfaces that are full sentences anyway — a load failure, a "not in your library" empty state, the Preview screen's text link — keep visible words and take their wording from the same hook.

### Entry rows — the list of a show's seasons and films
Five places draw this list — Series Detail, the not-yet-tracked Preview, Reconcile, the monthly
sync's new-shows checklist, and the shared `EntryPicker` used by the Add dialog and the drop sheet -
and they share three rules — and, since 2026-10-25, three of the five share the row itself.
(It read "four screens" until 2026-10-23 and left out new-shows, which is the one a returning user
meets every month.)

- **The row is the tick target, not the 24px box.** The box is a visual spec; ticking is the app's
  primary verb and the thing a reconcile pass does hundreds of times, so the press area is the row —
  including the padding beside the box. `SquareCheckbox` is presentational whenever the row owns the
  gesture (pass no `onPress`): two nested responders risk a tap that visibly does nothing, and two
  checkbox roles announce the same entry twice.
- **There is one tickable row, and it is a component**: `src/components/EntryRow.tsx`, drawn by
  Reconcile, the new-shows checklist and `EntryPicker` (prd/12-one-entry-row.md, 2026-10-25). It
  replaced two near-verbatim copies of itself — reconcile's `EntryRow` and the picker's `PickerRow`,
  the same ~60 lines twice — and the only thing a caller chooses is **density**, one prop carrying
  three paired values: `comfortable` (52px, `bodyLarge`, its own `spacing.xl` inset, for a
  full-bleed card that does not pad its children) or `compact` (48px — the floor, see The Touch-Target Rule — `bodyMedium`, no inset, inside
  the 460px-capped dialog, because four pixels a row is most of a season on a six-season show). A
  fourth value would mean splitting it back into two components rather than a third variant. **Two
  entry kinds are shown but not tickable**, each saying why in its subtitle rather than drawing a
  box that does nothing: one marked won't-watch (a plain tick would be lossy in one direction), and
  the one tracked by story arc (its watch state is derived from its arc checkboxes, so a direct
  write is overwritten by the next arc tick) — won't-watch resolving first, deliberately, as the
  more specific statement.
- **A row with another control in it stays a row of siblings, never one `Pressable` wrapping them.**
  react-native-web turns `accessibilityRole="button"` into a real `<button>` and a Paper
  `IconButton` renders another; nesting them logs `validateDOMNesting` on every render. So Detail's
  rows — which carry ⓘ and × buttons — give the tick `Pressable` the row's left and vertical padding
  and leave the buttons outside it, with `accessibilityRole="checkbox"` (not in that role map, so it
  renders a `div`). Rows with no inner control use the single-`Pressable` shape outright. **This is
  also why Detail and the Preview stay out of the shared component above, permanently**: Detail's
  row is siblings, and Preview's has no tick at all (the row opens the ⓘ popup), so one component
  serving either would need a prop that switches its whole DOM structure — two components wearing
  one name. `__tests__/entryRowShape.test.ts` fails if a surface hand-rolls the tick shape again, if
  that role is "improved" to `button`, or if Detail's siblings are folded into one wrapping
  `Pressable`.
- **Seasons and films are two headed halves, seasons first, and a half with nothing in it gets no
  heading** — the same rule the counts phrase and the Progress Meter follow. `groupEntriesByKind`
  (`src/domain/series.ts`) is the one place that decides this, so a film reads "Movie 1" under its
  own heading on every one of the five. A show with only one kind — most of them — renders with
  no headings at all rather than a lone label over a list it excludes nothing from. **This was
  true of one of the five until 2026-10-23** (build_plan.md 22c): the helper had a single caller
  while this document stated the rule for all of them, `EntryPicker` re-implemented the split and
  labelled a lone half, and the other three passed the list flat — which put a film between two
  seasons. `__tests__/entryKindGroups.test.ts` now fails if a site goes back to either shape.

### Progress — two forms, and which is which
The system has exactly two progress shapes, and they are not interchangeable.

- **Gradient Progress Bar** (`src/components/GradientProgressBar.tsx`): one Control-Blue→Signal-Green bar, 5px, for a **determinate task in flight** — today only the import screen's fetch. It is the only sanctioned use of a gradient outside the brand mark's four, because a task in progress is the one place a moving blend reads as motion rather than decoration.
- **Progress Meter** (`src/components/ProgressMeter.tsx`): **how far through a show you are**, drawn on every surface a tracked series' status appears on — Library list row and grid card, Series Detail in both registers, the reconcile queue's rows, the public share page — but **only on a series that is part-way through**, some entries resolved and some not (`isPartWayThrough`, gated inside the component so no call site can differ). Narrowed from "wherever a status appears" on 2026-10-22: on a finished or an unstarted series the label and the track *cannot* disagree, so the bar restates the sentence beside it by construction rather than by taste. The counter-argument — that the empty track is the baseline the fill is read against — was declined on this file's own measurement: at the 1.33:1 recorded on the line about Track Sand it is a divider under five rows in six, not a baseline, and a baseline too quiet to read as one pays a mark's cost without buying the comparison. Flat fills in the series' own status hue, so the meter and the status dot beside it are the same colour and the row reads as one statement.

The Meter's rules, each of which is a thing that could have gone the other way:
- **One track per half, stacked — seasons above movies — and never one track for both.** Summing them is the collapse the dual count exists to prevent: 5/5 seasons and 0/3 films is a finished show with three films outstanding, not a 62%-full bar. The share page drew exactly that until 2026-10-18.
- **A 0/0 half draws nothing at all**, matching the label, which already drops an empty half rather than writing "0/0 seasons". The part-way gate above it is **per series, never per half**: 5/5 seasons over 0/3 films has neither half individually in progress, so a per-half rule would delete the one case this component exists for — and when the gate passes, every half the series has is drawn.
- **A `WATCHED_FORGOT` series gets no counts phrase, and is meant to get no meter either.** The status asserts the per-entry marks are *unknown*, so "0/2 seasons" prints an unknown as a zero under a label saying the show was watched — the only place two of these components contradict each other about the same show. The **phrase** is suppressed on the **status**, not on the counts, so a stray resolved entry cannot defeat it. The **meter is not suppressed with it**: the part-way gate reads the halves and never the status, so a `WATCHED_FORGOT` series with some entries resolved and some not still draws a track — under no counts, which is the contradiction this bullet exists to close, half-closed. The share page is the only surface that closes it, and by accident of structure rather than by rule: its meter is drawn *inside* the `counts.length > 0` branch, so suppressing the phrase there suppresses the track with it. Series Detail's own `figures` gate says as much in its comment — "may still have a meter to draw". Same hole as the screen-reader bullet below, and both want the same sitting. **`DROPPED` keeps both** — "dropped 0/4 seasons in" is informative, not contradictory.
- **On Series Detail the two registers put it in different places, on purpose.** On a phone the counts phrase and the meter sit beside the entry list they count. On wide web they are the hero card's `figures` slot, because that slot was ~70% empty and the screen's headline figure was sitting below the fold at y ~460 — the enclosure reads as a frame around nothing otherwise. Two things follow, and both were decisions: the wide status **pill drops to the status *kind*** ("Part-way through") rather than the full `statusLabel`, since a pill reading "Watched 3/5 seasons" above a line reading "3/5 seasons" says it twice — and on a series with a gap says it in *two different numbers*, the label counting the consecutive run where the rollup counts the plain tally; and the meter there is drawn **white on a white wash** rather than in the status hue, because the hero gradient is appearance-invariant and Sky Blue — the hue of the status the meter draws for most of the time it draws at all — is a blue fill on a blue field. No body copy went onto the gradient either way.
- **Equal-width tracks, never proportional.** The common case is many seasons and one film; a proportional film track would be a stub reading as "the film hardly matters", when the two halves are meant to be comparable *as progress*.
- **Skipped ("won't watch") entries are drawn in the same hue at 40% opacity**, after the watched slice, with a 1px channel of Track Sand between them. They count as resolved — that is what the mark means — so they fill the track; they were never watched, so they do not fill it in the same tone.
- **Flat fills, no gradient and no SVG.** The Library is one list over the whole library; a gradient per half per row is a native view per 5px stripe.
- **No per-track labels.** The counts phrase sits directly beside or above every meter, and a word per track would not survive a ~110px grid card.
- **It says nothing to a screen reader, and on three of its six call sites that is a hole rather than a rule kept.** The component is `accessibilityElementsHidden` on the warrant that every surface drawing it already spells the same counts into the text beside it. The warrant holds on the share page, which draws the meter inside its counts branch, and on Series Detail in both registers, where `progressText` sits beside it — bar the `WATCHED_FORGOT` case named one bullet up. It does **not** hold on the **Library's list row, the Library's grid card, or a reconcile row**: the only text those three put beside the track is `statusLabel`, which drops to the bare status *kind* for anything that is not `WATCHED_PARTIAL` (`src/domain/statusLabel.ts`). Since the part-way gate reads the halves and not the status, a part-way series carrying a **manual** status draws a track whose adjacent text is "Currently watching" or "Dropped" — no counts in the text, and none in the row's own `accessibilityLabel` either, which spells `statusLabel` and nothing more. `CURRENTLY_WATCHING` is the common case, not the `DROPPED` one the rule three bullets up deliberately keeps both for. **Found by plan 26's review, verified against the code 2026-11-07, and not fixed in code** — the fix is the counts phrase in those three `accessibilityLabel`s, never a label on the track (see No per-track labels above).

### The Status Dot (signature component)
The single most repeated pattern in the system: a small (7–8px) filled circle in one of the six status colors, always paired with the status's text label immediately beside it. Any new surface that shows a show's watch-status reuses this exact pairing rather than inventing a second status indicator — and the dot is never the only channel, which is what the adjacent label is for.

Where it draws, as of 2026-10-22: every Library list row and grid card; the Series Detail hero's status pill; **the Library's status filter chips in both registers**, where the dot is what teaches the six hues in the one place all six are listed together; **the Add dialog's five status rows**, for the same reason one level down — the dialog is where a status is chosen for the first time. On a phone those filter chips carry the dot through Paper's `icon` **function** source, so the circle is the app's own `View` and `PaperProvider`'s icon setting never sees it; note that with an `icon` present Paper stops drawing its own selected checkmark, so selection reads off the filled chip and its white text alone, exactly as it already did in the wide column.

**The Series Detail status editor's chip row deliberately has no dot**, and `__tests__/statusDotSurfaces.test.ts` fails if one appears there. Five chips, one of them selected, each already spelling its own status: a dot per chip is six hues competing on one row of a screen that has already said which status this show is, in the pill above it.

## Do's and Don'ts

### Do:
- **Do** reserve each of the six status colors for its one meaning — never repurpose Signal Green, Warm Amber, Queue Violet, Muted Clay Red, Slate, or Sky Blue for anything else, outside the three exceptions named and closed under Status Palette (The One Status, One Color Rule).
- **Do** render every real anime/show/season title through `SeriesTitleText` (Zen Kaku Gothic New) — see The Title Font Rule.
- **Do** keep the wide-web layout gated behind the hard 900px breakpoint (`useIsWideWeb`) rather than a fluid responsive gradient.
- **Do** use `radii.pill` for inputs and chips, `radii.lg` for a card's own shape, `coverRadius(width)` via `CoverImage` for every piece of cover art, and `markRadius(size)` via `AtLogoMark` for the brand mark — and extend the scale in `src/theme/colors.ts` before hardcoding a new radius value (The Scale-First Rule, The Cover-Art Shape Rule, The Brand-Mark Shape Rule).
- **Do** give new interactive elements visible feedback on *both* inputs — the Hover Wash for row-shaped pressables, a 0.92 opacity dip for poster/grid cards and bare text links — through the shared `useHover` (pointer) and `usePressFeedback` (finger) hooks, never a one-off per component and never `android_ripple`. A hand-rolled `Pressable` with no `({ pressed })` style is a control that does nothing visible when touched.

### Don't:
- **Don't** add any new surface that sums the seasons and movies halves into one number or one bar — the dual count is the product's one real idea, and a single fraction hides whichever half is unfinished. Draw a Progress Meter, which cannot sum them.
- **Don't** use the brand-mark gradient (coral → pink → sky blue) outside the **four** uses named under Signature Gradient — the "AT" mark, the wide-web sidebar wordmark beside it, the Discover hero, and the Catch up band's 3px top edge. Never a button, a card fill, or a decorative accent anywhere else, and never a *fill* beneath content that needs a calm ground. (An earlier version of this line named only the first two, which made the Discover hero look like a violation of a rule it was never outside; the stale line was the defect, not the hero.) Two further gradients are sanctioned and are not this one: the Series Detail / Preview hero banner (Control Blue → `heroGradientEnd`) and the import screen's `GradientProgressBar` (Control Blue → Signal Green).
- **Don't** hand-roll shadow props on a surface — spread `depth(colors.shadows.sm`/`md`/`lg)`, take the step's `ground` with it, and keep the border (see The Depth-With-Borders Rule). A shadow without a border, a card with no ground, or a fourth improvised elevation all break the scale.
- **Don't** use Shippori Mincho outside the three confirmed wide-web chrome spots, and never for an actual show/season title (see The Web Serif Exception).
- **Don't** introduce a blue closer to MyAnimeList's own brand identity than Control Blue, or otherwise make the UI read as MAL's own app — this is contractual, not a style call (see `PRODUCT.md`).
- **Don't** add a new near-duplicate neutral (there are already **four** close neighbours — Warm Hairline, Faint Ink, Pale Sand and Track Sand — each with a specific job, and Track Sand was itself the one sanctioned addition, signed off rather than slipped in); reuse one of those four before minting a fifth, and if you do mint one, say on its line why none of the four could do the job. And don't reach for a *cool* grey: the neutrals are warm on purpose, and one cool grey in the middle of them reads as a bug.
