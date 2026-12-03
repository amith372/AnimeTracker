# Does `accessible={true}` + `accessibilityLabel` hide a React Native view's descendants from a screen reader? — primary-source reading, **native only**

Read for the **native half** of the question `aria-state-attributes.md`'s second reading answered for
the web: a Library row is a `Pressable` (so `accessible: true`) carrying a full `accessibilityLabel`,
three descendant subtrees are hidden with `aria-hidden={true}`, and four descendant subtrees are not
hidden and repeat the parent's label verbatim. **The repo therefore acts on two incompatible beliefs
at once**, and this file is what a later step cites instead of re-deriving which one holds on a
device.

**The two platforms do not agree, and that is the headline.** On **iOS** the answer is as close to
"collapsed" as the sources get. On **Android** it is **neither** of the question's two options:
the descendants are **not** removed from the accessibility tree — nothing in React Native removes
them and no Android API call is made that would — and yet no primary source says a screen reader
announces them. **The question's dichotomy is the thing this reading overturns first.**

## Answers first

1. **iOS — `accessible` → `isAccessibilityElement`**, in both renderer paths
   (`React/Views/RCTViewManager.m`:177, `React/Fabric/…/RCTViewComponentView.mm`:398), and
   reactnative.dev says so in as many words. **Apple's current documentation for that property says
   nothing whatever about subviews** (finding 2). The explicit statement exists in exactly one Apple
   document, **retired in 2012**: a container whose contents must be reachable "must not be
   accessible" itself (finding 3). React Native's own iOS code is built on that assumption — it
   synthesises a label by walking the descendants, which would be pointless if they were reachable
   (finding 4). → findings 1–4.
2. **Android — `accessible` → `View.isFocusable`, and nothing else.** No
   `importantForAccessibility`, no `screenReaderFocusable`, no delegate: one line,
   `view.isFocusable = accessible` (`ReactViewManager.kt`:96-98). The delegate that does exist is
   installed by **`accessibilityRole`**, not by `accessible`, and its first act is to *undo* the
   focusability and importance that AndroidX had just set — with a comment naming "announcement
   coalescing" as the reason (finding 5). → findings 5, 6.
3. **No — `importantForAccessibility="yes"` is not `"no-hide-descendants"` for descendants.** Android's
   own constant docs: `_YES` is "The view is important for accessibility.", full stop;
   `_NO_HIDE_DESCENDANTS` is "The view is not important for accessibility, nor are any of its
   descendant views." → finding 7.
4. **Android's grouping guidance says the children's descriptions are *presented*, not suppressed** —
   container `android:screenReaderFocusable="true"` plus each child `android:focusable="false"`, so
   that "accessibility services can present the inner elements' content descriptions, one after the
   other, in a single announcement". **It says nothing about a container that also has a
   `contentDescription`**, which is the repo's case, and the whole page is XML-only. → findings 8, 9.
5. **Sub-question 5's premise is false.** reactnative.dev's `accessible` prop says **nothing** about
   grouping children. What it says is a hedge — "this does not necessarily mean that the view will be
   focused by VoiceOver or TalkBack" — and that hedge **is** platform-split, naming two different
   mechanisms for the two platforms. → finding 10.
6. **Yes, loudly.** iOS and Android differ, and the difference is wider than `accessible`: React
   Native's own default for `accessible` on `<Text>` is itself platform-split, `true` on iOS and
   "only if pressable" on Android (`Libraries/Text/Text.js`:145-150). **So on iOS every child `Text`
   is an accessibility element nested inside one, and on Android every child `Text` is a
   non-focusable node inside a focusable parent — which is precisely the shape Android's own grouping
   recipe asks for.** → findings 11, 12.

**Bottom line for the repo.** The three `aria-hidden`s are **not** native no-ops: on Android they map
to `importantForAccessibility="no-hide-descendants"`, which Android's own reference says removes the
view *and its descendants* from accessibility — a framework guarantee, not a screen-reader guess. The
four unhidden verbatim duplicates are **almost certainly harmless on iOS** and **not provably harmless
on Android**: the nodes are still there, and whether TalkBack speaks them in addition to the parent's
`contentDescription` is a question no primary source answers. → finding 13.

- **Sources, all fetched and read in full:**
  1. **React Native 0.86.2 — this repo's own `node_modules/react-native`.** Read, not fetched; the
     version is pinned by `node_modules/react-native/package.json`'s `"version": "0.86.2"`. Cited as
     **[RN0862]**, always with file + line. **This is the only source in the list that is the thing
     actually running on the user's device**, which is why it outranks the docs wherever they differ.
  2. https://reactnative.dev/docs/accessibility — **React Native's Accessibility guide**. Cited as
     **[RNDOC-A11Y]**.
  3. https://reactnative.dev/docs/view — **React Native's `View` props reference**. Cited as
     **[RNDOC-VIEW]**.
  4. https://reactnative.dev/docs/0.86/accessibility and https://reactnative.dev/docs/0.86/view —
     **the 0.86-versioned copies of the two pages above**, fetched because the unversioned URLs serve
     **0.88** docs against a **0.86.2** dependency. Cited as **[RNDOC-A11Y-086]** / **[RNDOC-VIEW-086]**.
     **They are word-for-word identical on every sentence quoted below** (checked), so no claim here
     turns on the mismatch — but see "What this did not settle" for the one it would have.
  5. https://developer.android.com/reference/android/view/View — **the `android.view.View` API
     reference**: the `IMPORTANT_FOR_ACCESSIBILITY_*` constants, `setScreenReaderFocusable`,
     `android:screenReaderFocusable`, `setContentDescription`, `getImportantForAccessibility`. Cited
     as **[AVIEW]**.
  6. https://developer.android.com/guide/topics/ui/accessibility/views/principles-views — **Android's
     accessibility principles guidance for the View system**, which is where "Groups of related
     content" is written for `ViewGroup`. Cited as **[APRIN-VIEWS]**. **This is the page the question
     was pointing at**; the unversioned sibling is Compose-only (next entry).
  7. https://developer.android.com/guide/topics/ui/accessibility/principles — the **same guidance
     rewritten for Jetpack Compose**. Cited as **[APRIN-COMPOSE]** and read only to establish that it
     is *not* about the View system: it says `mergeDescendants`, never `screenReaderFocusable`.
  8. https://developer.apple.com/documentation/uikit/uiaccessibilityelement/isaccessibilityelement —
     **Apple's current reference for `isAccessibilityElement`**. Cited as **[AXELEM]**. Read via
     Apple's own JSON endpoint (`/tutorials/data/…json`), which is the documentation host's own data
     feed for the page and not a third-party mirror.
  9. https://developer.apple.com/documentation/objectivec/nsobject-swift.class/accessibilityElements —
     **`accessibilityElements`**, read because it is the one *current* Apple page whose sample code
     bears on the question. Cited as **[AXELEMS]**.
  10. https://developer.apple.com/documentation/uikit/supporting-voiceover-in-your-app — **Apple's
      current VoiceOver article**, read for its "group accessibility elements" section. Cited as
      **[AXVO]**.
  11. https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/iPhoneAccessibility/Making_Application_Accessible/Making_Application_Accessible.html
      — **"Making Your iOS App Accessible", from the Accessibility Programming Guide for iOS**, in
      Apple's **Documentation Archive**. Cited as **[AXARCHIVE]** and **every claim from it is
      labelled as coming from a retired document**, on the footing this directory gives a Working
      Draft. **It is the only source anywhere in this reading that states the iOS rule outright**,
      which is itself finding 3.
  12. Also read, and found to say nothing on the question, so recorded as silences rather than cited:
      `documentation/objectivec/nsobject-swift.class/isAccessibilityElement` (**an empty page** — no
      abstract, no discussion, declarations only), `documentation/uikit/uiaccessibilitycontainer`
      (abstract only, no content sections), and `documentation/uikit/uiaccessibilityelement`.
- **Not read, deliberately:**
  **react-native-web and the whole web half** — settled by this directory's
  `aria-state-attributes.md`, second reading (2026-11-30), which established that on web
  `role="button"`'s children-presentational rule is a **SHOULD NOT** ending "However, the text
  content of any excluded descendants is included", and that an `aria-label` changes the accessible
  *name* and not the *exposure*. **So the hiding attributes are load-bearing on web**, and nothing
  below contradicts that or re-opens it. **Core-AAM** was likewise not re-read: the same file records
  that its **Android** cells are `TBD`, so it cannot speak for the platform this question is about.
  **TalkBack's and VoiceOver's own source** — neither is published.
- **Read:** 2026-12-03
- **Each source's own stated date, version and status, verbatim:**
  - **[RN0862]**: `"version": "0.86.2"` in `node_modules/react-native/package.json`. **The package
    ships no `CHANGELOG.md`** (checked: `README.md` is the only Markdown file at its root), so **the
    release in which any behaviour below changed cannot be established from the dependency** — see
    "What this did not settle".
  - **[RNDOC-A11Y]**: page footer `Last updated on Oct 27, 2026`; `<meta name=docusaurus_version
    content=0.88>`. Built with `Docusaurus v3.10.2`. Footer carries `Copyright © Meta Platforms,
    Inc.` with **no year**.
  - **[RNDOC-VIEW]**: `Last updated on Oct 27, 2026`; version meta `0.88`.
  - **[RNDOC-A11Y-086]**: `Last updated on Oct 19, 2026`; version meta `0.86`.
  - **[RNDOC-VIEW-086]**: `Last updated on Oct 13, 2026`; version meta `0.86`. **Note the two 0.86
    pages carry different dates from each other and both are older than their 0.88 counterparts**,
    which is what a versioned docs snapshot should look like.
  - **[AVIEW]**: in-page `Last updated 2026-08-28 UTC.`; HTTP `last-modified: Fri, 28 Aug 2026
    21:12:40 GMT` — **the same day, to within the page's resolution**, unlike several sources in this
    directory. Each member additionally carries its own `Added in API level N`, quoted at the point it
    matters.
  - **[APRIN-VIEWS]**: in-page `Last updated 2026-10-23 UTC.`; HTTP `last-modified: Fri, 23 Oct 2026
    23:22:48 GMT`.
  - **[APRIN-COMPOSE]**: in-page `Last updated 2026-11-13 UTC.`; HTTP `last-modified: Fri, 13 Nov
    2026 15:49:10 GMT` — **three weeks newer than the View-system page**, which is the direction to
    expect and a reason to check which of the two a future reading is quoting.
  - **[AXELEM]**: **the page states no date of its own, by any spelling** — Apple's documentation
    carries no "last updated" line and no revision history. The JSON's HTTP `Last-Modified: Thu, 08
    Oct 2026 15:26:46 GMT` is all there is, and it is a property of the server's build, not of the
    content. **It does state availability**: `iOS 3.0`, `iPadOS 3.0`, `Mac Catalyst 13.1`, `tvOS`,
    `visionOS 1.0`. **This silence is the same one `mal-api-v2-fields.md` records for MAL's
    reference** and is treated the same way.
  - **[AXELEMS]**: no stated date; HTTP `Last-Modified: Thu, 08 Oct 2026 15:30:28 GMT`. Availability
    `iOS 8.0` / `iPadOS 8.0` / `Mac Catalyst 13.1` / `tvOS` / `visionOS 1.0`.
  - **[AXVO]**: no stated date, no availability block.
  - **[AXARCHIVE]**: the page's own footer, verbatim: `Copyright © 2012 Apple Inc. All Rights
    Reserved.` … `Updated: 2012-02-16`. Its HTML `<meta name=copyright>` says `Copyright 2018 Apple
    Inc. All Rights Reserved.` and HTTP says `Last-Modified: Fri, 30 Jan 2026 23:12:41 GMT` — **three
    dates fourteen years apart for one document, two of them from the hosting rather than the
    writing**. The site section is titled `Documentation Archive`. **Read it as a 2012 document**, and
    see finding 3 for what weight that leaves it.

**How it was read, and its limitations.** Deliberately the same method as both readings in
`aria-state-attributes.md`, so the three are comparable.

1. **Nine `curl` fetches of seven HTML pages and six Apple JSON documents; the React Native source
   was read off disk.** Byte sizes as served: **[RNDOC-A11Y]** 218,786 B, **[RNDOC-VIEW]** 99,887 B,
   **[RNDOC-A11Y-086]** 218,909 B, **[RNDOC-VIEW-086]** 100,637 B, **[AVIEW]** 4,467,247 B,
   **[APRIN-COMPOSE]** 344,233 B, **[APRIN-VIEWS]** 147,288 B, **[AXARCHIVE]** 59,039 B,
   **[AXELEM]** 9,850 B of JSON. **No `WebFetch` summarisation was used and no model-written
   paraphrase was carried forward**: each HTML page was de-tagged with a local script and read as
   text (**[AVIEW]** 879,237 B of text, **[APRIN-COMPOSE]** 29,129 B, **[APRIN-VIEWS]** 19,234 B,
   **[RNDOC-A11Y]** 30,574 B, **[AXARCHIVE]** 30,862 B), and each Apple JSON was walked
   structurally rather than regex-scraped.
2. **Quotation is byte-exact**, from those bytes. **Emphasis inside a quote is added here and said to
   be added.** Two de-tagging artefacts to know about, because they shape how quotes read:
   reactnative.dev wraps every inline code span, so a sentence arrives with its `<code>` words on
   their own lines and has been rejoined here with the backticks restored — **no word was added or
   dropped, and each rejoined sentence was re-read against the surrounding lines**; and Android's
   reference wraps at the source's own column, so a two-line quote is two lines in the page.
3. **The React Native source is quoted, not summarised, and every line number was taken from `grep
   -n` on the file in this repo** — not from memory of the upstream repository, which is a different
   tree at a different commit.
4. **Every "the source is silent" claim came from a search over the whole downloaded page or file**,
   and the searched term is named at the point it matters.
5. **Nothing was observed. No screen reader was run, no device was touched, and no accessibility tree
   was dumped.** This machine cannot install TalkBack — a standing constraint of this project, not a
   choice made here — and there is no Mac, so VoiceOver is equally out of reach. **Everything below
   is documentation and source code: a statement about what an implementation is meant to do and what
   React Native asks it to do, never a measurement of what a user hears.** Findings 9 and 13 are
   mostly about where that boundary falls, and "What this did not settle" is the honest extent of it.
6. **One correction to a claim this reading nearly made, kept as a warning.** An early pass concluded
   that `getTalkbackDescription`, `isSpeakingNode` and `hasNonActionableSpeakingDescendants` are
   **dead code** in `ReactAccessibilityDelegate.kt`, on a `grep` that excluded the defining file.
   **That was wrong**: `ReactAccessibilityDelegate.kt`:186 calls `getTalkbackDescription` from inside
   `onInitializeAccessibilityNodeInfo`, so the whole cluster is live and finding 6 turns on exactly
   when. **A "nothing calls this" claim needs a search that includes the file the function lives in.**

---

## Corrections — read this first

**Four of the six sub-questions carry a premise that the sources do not support.** Each is sourced in
the numbered finding named.

1. **The question's dichotomy is wrong for Android, and there is a third state it does not name.**
   "Exposed to assistive technology" and "collapsed into the parent and never reachable" are not the
   only options. Android's own grouping guidance describes a third: the children stay in the
   accessibility tree, are not independently focusable, and **their descriptions are presented
   together with the parent's, in one announcement** — [APRIN-VIEWS] says "accessibility services can
   present the inner elements' content descriptions, one after the other, in a single announcement",
   and [AVIEW]'s `setScreenReaderFocusable` says such a view will "include non-focusable Views from
   its subtree when providing feedback". **Neither hidden nor separately announced.** The repo's
   question — "is `aria-hidden` doing real work" — has a different answer in that third state than in
   either of the two the question offers. → findings 8, 9.
2. **Sub-question 5 asks for a verbatim quote that does not exist.** reactnative.dev's `accessible`
   prop **says nothing about grouping children**, on either the 0.88 or the 0.86 copy of either page.
   The nearest sentence is a disclaimer about focus, not about exposure, and the two *pages* do not
   even agree with each other: [RNDOC-VIEW] says `accessible` "indicates that the view **is an
   accessibility element and** discoverable by assistive technologies", where [RNDOC-A11Y] says it
   "indicates that the view **is** discoverable by assistive technologies" and drops the clause.
   (Emphasis added to both.) **Do not cite the React Native docs for a grouping claim** — cite
   [APRIN-VIEWS] for Android and [AXARCHIVE] for iOS, and know what each is worth. → finding 10.
3. **Sub-question 2 lists four candidate mechanisms and `accessible` uses none of the other three.**
   It is not `importantForAccessibility`, not `screenReaderFocusable`, and it does not install an
   `AccessibilityDelegate`. It is `View.isFocusable`, one assignment, three times over in three view
   managers. **The delegate is installed by `accessibilityRole` (or `accessibilityState`,
   `accessibilityActions`, `testID`, `role`, …) and never by `accessible`** — and the delegate's
   constructor **actively reverses** the focusability and importance that AndroidX's
   `ExploreByTouchHelper` had just set, naming "announcement coalescing" as what it is protecting.
   **So the mechanism that most looks like the answer is the one React Native goes out of its way not
   to use.** → findings 5, 6.
4. **"Apple's own documentation states what happens to the subviews of an accessibility element" is
   false of Apple's *current* documentation.** [AXELEM]'s entire Discussion is two sentences about
   default values. The current `UIAccessibilityContainer` page is an abstract with no body. The
   `NSObject` copy of `isAccessibilityElement` is **an empty page**. The rule is stated in one place
   only, a guide **last updated 2012-02-16** and filed under `Documentation Archive`. **Cite it, and
   cite its date in the same sentence** — a fourteen-year-old retired document is the best Apple
   offers here, and saying so is the finding. → findings 2, 3.

Two premises the sources **did** support, recorded so they are not re-checked: `Pressable` really
does default `accessible` to `true` (`Libraries/Components/Pressable/Pressable.js`:252,
`accessible: accessible !== false`), and `View.js`:71-76 really does map a strictly-`true`
`aria-hidden` onto both `accessibilityElementsHidden` and `importantForAccessibility:
'no-hide-descendants'`. **`Libraries/Text/Text.js`:138-143 carries the identical mapping**, which
matters because two of the repo's three hidden subtrees are not `View`s.

---

## 1. Finding — on iOS, `accessible` sets `isAccessibilityElement`, in both renderer paths, and the docs say so. **CONFIRMED.**

**[RN0862]**, legacy renderer, `React/Views/RCTViewManager.m`:177 — one line, and the mapping is in
the prop declaration itself:

> ```
> RCT_REMAP_VIEW_PROPERTY(accessible, reactAccessibilityElement.isAccessibilityElement, BOOL)
> ```

**[RN0862]**, new renderer, `React/Fabric/Mounting/ComponentViews/View/RCTViewComponentView.mm`:396-399:

> ```
>   // `accessible`
>   if (oldViewProps.accessible != newViewProps.accessible) {
>     self.accessibilityElement.isAccessibilityElement = newViewProps.accessible;
>   }
> ```

and the label, four lines later at :401-404, going to the same object:

> ```
>   // `accessibilityLabel`
>   if (oldViewProps.accessibilityLabel != newViewProps.accessibilityLabel) {
>     self.accessibilityElement.accessibilityLabel = RCTNSStringFromStringNilIfEmpty(newViewProps.accessibilityLabel);
>   }
> ```

**[RNDOC-A11Y]** states the mapping explicitly, verbatim (code spans rejoined per limitation 2):

> On Android, `accessible` will be translated into native `focusable`. On iOS, it translates into
> native `isAccessibilityElement`.

**[RNDOC-A11Y-086]** carries that sentence **unchanged**, so it holds for the pinned version.

**So the iOS question reduces entirely to a UIKit question**: what does UIKit do with the subviews of
a `UIView` whose `isAccessibilityElement` is `YES`? Findings 2–4 are the three places that could
answer it.

## 2. Finding — Apple's current documentation for `isAccessibilityElement` **says nothing about subviews**. **This is a silence, and it is the most consequential one in the file.**

**[AXELEM]**'s abstract, verbatim and complete:

> A Boolean value indicating whether the item is an accessibility element an assistive application can
> access.

**[AXELEM]**'s Discussion, verbatim and **complete** — it is one sentence plus a qualifier:

> The default value for this property is `false`. If the receiver is a UIKit control, the default
> value is `true`.

**That is the whole page.** No statement about subviews, descendants, containment, traversal or
VoiceOver's swipe order. Searched across the page's JSON: the words `subview` and `descendant` do not
occur.

**Three adjacent Apple pages were opened to see whether the rule had simply moved, and it has not:**

- **`documentation/objectivec/nsobject-swift.class/isAccessibilityElement`** — the `NSObject`
  (informal-protocol) copy of the same property, which is the one a plain `UIView` actually answers.
  **It is an empty page**: `primaryContentSections` contains `declarations` and nothing else, the
  abstract is the empty string, and there is no Discussion. Its sibling
  `…/accessibilityElementsHidden` is empty in exactly the same way. **So the property React Native
  sets has, on Apple's own site, no prose at all.**
- **`documentation/uikit/uiaccessibilitycontainer`** — abstract only, no content sections. The
  abstract, verbatim: "Provide a set of methods that view subclasses use to make subcomponents
  accessible as separate elements."
- **`documentation/uikit/uiaccessibilityelement`** — has an Overview, but it is about representing
  **non-view** items. Verbatim: "You can use `UIAccessibilityElement` to provide information about an
  icon or text image that isn't automatically accessible because it doesn't inherit from `UIView` (or
  `UIControl`). A view that contains such nonview items creates an instance of
  `UIAccessibilityElement` to represent each item that needs to be accessible." **Nothing about what
  happens to real subviews of a real accessibility element.**

**So the sources do not say, in any current Apple document.** Findings 3 and 4 are what is left.

## 3. Finding — Apple **does** state the rule, in exactly one document, and it was retired in 2012. **CONFIRMED, with its date attached.**

**[AXARCHIVE]**, "Make the Contents of Custom Container Views Accessible", verbatim, with emphasis
added:

> If your application displays a custom view that contains other elements with which users interact,
> you need to make the contained elements separately accessible. **At the same time, you need to make
> sure that the container view itself is not accessible.** The reason is that users interact with the
> contents of the container, not with the container itself.

and the same document's code comment, verbatim:

> ```
> /* The container itself is not accessible, so MultiFacetedView should return NO in isAccessiblityElement. */
> - (BOOL)isAccessibilityElement
> {
>  return NO;
> }
> ```

(The misspelling `isAccessiblityElement` is Apple's own, kept.) The document frames the whole
distinction earlier, verbatim:

> From the perspective of accessibility, a custom view is either an individual view or a container
> view. An *individual view* does not contain any other views that need to be accessible. […] A
> *container view*, on the other hand, contains other elements with which users can interact.

**Read it for what it says and no further.** It says *being* an accessibility element and *having
reachable contents* are the two sides of a choice an author makes — which is the strongest available
primary-source support for "descendants are collapsed". **It does not say UIKit enforces that**, and
it is not a statement about what `isAccessibilityElement = YES` *causes*; it is a design instruction
about what to set. **And its footer reads `Updated: 2012-02-16`.**

**One current Apple page corroborates it — in code, without saying it.** **[AXELEMS]**' Discussion
sample, verbatim, first line of the method:

> ```
>     // Create accessibility elements.
>     func updateAccessibility() {
>         isAccessibilityElement = false
> ```

**Apple's own 2026-era recipe for exposing a container's contents begins by setting
`isAccessibilityElement = false`** — the archived rule, demonstrated rather than stated. The
surrounding prose explains the *benefit* in the terms the question cares about, verbatim: "For
example, VoiceOver can swipe through the chart slices individually, announcing each slice's label and
percentage value rather than providing only a single, uninformative description for the entire
chart." **"A single description for the entire chart" is what an accessibility element with a label
gets you**, which is as close as a current Apple page comes to the answer.

## 4. Finding — React Native's own iOS code is **built on the assumption that descendants are unreachable**, and the mechanism it uses to cope is why `aria-hidden` on a descendant is inert once the parent has a label. **CONFIRMED, and this is the finding with the direct repo consequence.**

**[RN0862]** carries, in both renderers, a recursive descendant-label synthesiser. `React/Views/RCTView.m`:90-110:

> ```
> static NSString *RCTRecursiveAccessibilityLabel(UIView *view)
> {
>   // Result string is initialized lazily to prevent useless but costly allocations.
>   NSMutableString *str = nil;
>   for (UIView *subview in view.subviews) {
>     // Skip subviews that have accessibilityElementsHidden set to YES
>     if (subview.accessibilityElementsHidden) {
>       continue;
>     }
>     NSString *label = subview.accessibilityLabel;
>     if (!label) {
>       label = RCTRecursiveAccessibilityLabel(subview);
>     }
> ```

and the getter that calls it, `React/Views/RCTView.m`:241-251, verbatim and complete:

> ```
> - (NSString *)accessibilityLabel
> {
>   NSString *label = super.accessibilityLabel;
>   if (label) {
>     return label;
>   }
>   if (self.isAccessibilityElement) {
>     return RCTRecursiveAccessibilityLabel(self);
>   }
>   return nil;
> }
> ```

The new renderer has the same pair at `RCTViewComponentView.mm`:1434-1457 and :1460-1470, guarded
identically (`if (label) { return label; }` then `if (self.isAccessibilityElement)`).

**Four things follow, and the third is the one the repo needs.**

- **React Native would not need this function at all if descendants were reachable.** Its existence,
  its guard on `self.isAccessibilityElement`, and the fact that it runs **only** when there is no
  author-supplied label together encode the belief that an accessibility element's subviews
  contribute nothing on their own. **That is framework behaviour inferred from framework code, not a
  vendor statement** — but it is React Native betting its iOS accessibility on finding 3.
- **It honours `accessibilityElementsHidden` on a subview** ("Skip subviews that have
  accessibilityElementsHidden set to YES"), which is what `aria-hidden={true}` sets on iOS
  (`View.js`:71-72, `Text.js`:138-139). **So `aria-hidden` on a descendant does real work on iOS — in
  this path only.**
- **And this path does not run for the repo's rows.** `super.accessibilityLabel` is non-nil whenever
  `accessibilityLabel` was set, so the getter returns at its first line and the recursion never
  happens. **With a full `accessibilityLabel` on the `Pressable`, `aria-hidden` on a descendant
  changes nothing about what iOS reports** — not because it was overridden, but because the only code
  that reads it is unreachable. The three hidden subtrees and the four unhidden ones are in the same
  position on iOS: neither contributes.
- **One divergence between the two renderers, recorded because it is a real inconsistency in the
  source and not an artefact of reading it.** The legacy renderer joins sibling labels with a
  **space** (`RCTView.m`:108, `[str appendString:@" "]`); the new renderer joins them with a **comma
  and a space** (`RCTViewComponentView.mm`:1452, `[result appendString:@", "]`). **Same function
  name, same purpose, different output.** It only shows up in the no-explicit-label path, so it does
  not reach the repo's rows — but any unlabelled `accessible` `View` in this app reads differently
  depending on which renderer the build uses, and nothing in either file says which that is.


## 5. Finding — on Android, `accessible` sets `View.isFocusable` and **nothing else**. **CONFIRMED, and it rules out three of the four mechanisms the question named.**

**[RN0862]**, `ReactAndroid/src/main/java/com/facebook/react/views/view/ReactViewManager.kt`:95-98,
verbatim and complete:

> ```
>   @ReactProp(name = "accessible")
>   public open fun setAccessible(view: ReactViewGroup, accessible: Boolean) {
>     view.isFocusable = accessible
>   }
> ```

**The identical three lines appear in two other managers** —
`views/text/ReactTextViewManager.kt`:238-241 (`view: ReactTextView`) and
`views/image/ReactImageManager.kt`:101-104 (`view: ReactImageView`) — and
`views/text/PreparedLayoutTextViewManager.kt`:114 declares the same prop. **Searched across the whole
of `ReactAndroid/src/main/java/com/facebook/react/`: those four are the only
`@ReactProp(name = "accessible")` declarations that exist.** So there is no fifth, differently
behaving implementation hiding somewhere.

**What that is not.** `importantForAccessibility` is set only by its **own** prop
(`uimanager/BaseViewManager.java`:472-484, the four-branch `if` over `auto` / `yes` / `no` /
`no-hide-descendants`), and `screenReaderFocusable` only by **its** own
(`BaseViewManager.java`:486-491, itself gated on `Build.VERSION.SDK_INT >= Build.VERSION_CODES.P`).
**Searched across `ReactAndroid`: `setScreenReaderFocusable` is called in exactly one place, that prop
setter** — so **React Native never sets `screenReaderFocusable` implicitly**, and the attribute
Android's own grouping guidance asks for (finding 8) is one this app does not set. `accessibilityLabel`
is a third, independent path: `BaseViewManager.java`:330-334 stores it in a tag and calls
`updateViewContentDescription`, which at :415-448 joins the label with any `accessibilityState`
busy/mixed strings and `accessibilityValue.text` using `", "` and calls
`view.setContentDescription(…)`. **Four props, four separate mechanisms, no coupling between them.**

**And `focusable` is a fifth, which matters because `Pressable` sets it too.**
`Pressable.js`:258 passes `focusable: focusable !== false`, and
`ReactViewManager.kt`:377-392 makes that prop install an `OnClickListener` as well as setting
`isFocusable`, with its own comment, verbatim:

> ```
>       // Clickable elements are focusable. On API 26, this is taken care by setClickable.
>       // Explicitly calling setFocusable here for backward compatibility.
>       view.isFocusable = true
> ```

**So the repo's row arrives at Android as a `ViewGroup` that is focusable *and* clickable *and*
carries a `contentDescription`** — three independent reasons for an accessibility service to treat it
as a thing in its own right, and finding 9 is about what that does to the children.

## 6. Finding — the delegate is installed by `accessibilityRole`, not by `accessible`, and its first act is to **undo** what AndroidX just did — to preserve *announcement coalescing*. **CONFIRMED, and this is the strongest in-source evidence of intent either platform offers.**

**(a) What installs it.** `uimanager/ReactAccessibilityDelegate.kt`:587-608, verbatim:

> ```
>     public fun setDelegate(
>         view: View,
>         originalFocus: Boolean,
>         originalImportantForAccessibility: Int,
>     ) {
>       // if a view already has an accessibility delegate, replacing it could cause
>       // problems, so leave it alone.
>       if (
>           !ViewCompat.hasAccessibilityDelegate(view) &&
>               (view.getTag(R.id.accessibility_role) != null ||
>                   view.getTag(R.id.accessibility_state) != null ||
>                   view.getTag(R.id.accessibility_actions) != null ||
>                   view.getTag(R.id.react_test_id) != null ||
>                   view.getTag(R.id.accessibility_collection_item) != null ||
>                   view.getTag(R.id.accessibility_links) != null ||
>                   view.getTag(R.id.role) != null)
>       ) {
> ```

**`accessible` is not in that list, and neither is `accessibilityLabel`.** The `accessibility_role`
tag is what `accessibilityRole` sets (`BaseViewManager.java`:342-349). It is called from
`BaseViewManager.java`:660-662 on every prop transaction:

> ```
>   protected void updateViewAccessibility(@NonNull T view) {
>     ReactAccessibilityDelegate.setDelegate(
>         view, view.isFocusable(), view.getImportantForAccessibility());
>   }
> ```

— note it passes the view's **current** focusability, i.e. whatever finding 5's one line left there.

**(b) What it then does, and the comment that is the finding.**
`ReactAccessibilityDelegate.kt`:62-69, verbatim, with emphasis added:

> ```
>   init {
>     // We need to reset these two properties, as ExploreByTouchHelper sets focusable to "true" and
>     // importantForAccessibility to "Yes" (if it is Auto). If we don't reset these it would force
>     // every element that has this delegate attached to be focusable, and **not allow for
>     // announcement coalescing**.
>     hostView.isFocusable = originalFocus
>     hostView.importantForAccessibility = originalImportantForAccessibility
>   }
> ```

**React Native deliberately keeps descendants un-forced so that they *can* be coalesced.** The class
extends `androidx.customview.widget.ExploreByTouchHelper` purely for its action plumbing and
**declines its virtual hierarchy outright** — `getAccessibilityNodeProvider(host)` is overridden at
:299-301 to `return null`, `getVirtualViewAt` returns `INVALID_ID` (:279-281), and
`getVisibleVirtualViews` is `Unit` (:283). **So no virtual tree replaces the real children**: the
real `View` subtree is what an accessibility service walks.

**(c) The one place React Native itself folds children in, and the condition that excludes the repo's
rows.** `onInitializeAccessibilityNodeInfo` ends, at :177-186, verbatim:

> ```
>     val missingContentDescription = info.contentDescription.isNullOrEmpty()
>     val missingText = info.text.isNullOrEmpty()
>     val missingTextAndDescription = missingContentDescription && missingText
>     val hasContentToAnnounce =
>         accessibilityActions != null ||
>             accessibilityState != null ||
>             accessibilityLabelledBy != null ||
>             accessibilityRole != null
>     if (missingTextAndDescription && hasContentToAnnounce) {
>       info.contentDescription = getTalkbackDescription(host, info)
>     }
> ```

and `getTalkbackDescription` (:944-1008) walks the children when there is nothing else, under its own
comment, verbatim:

> ```
>       // If there are child views and no contentDescription the text of all non-focusable
>       // children,
>       // comma separated, becomes the description.
> ```

picking each child by `isSpeakingNode(childNodeInfo, child) && !isAccessibilityFocusable(childNodeInfo, child)`
(:994-995) and joining with `", "`.

**Read the guard carefully, because it inverts the intuition.** A `Pressable` **with** an
`accessibilityLabel` has a non-empty `contentDescription`, so `missingTextAndDescription` is false and
**this branch does not run at all**. React Native does nothing: no child text is gathered, no child
node is altered, the author's `contentDescription` stands and the children are left exactly as the
framework built them. **The branch exists for the opposite case** — a role with no label, where React
Native synthesises the grouped announcement itself. **So for the repo's rows, React Native's Android
code neither hides the descendants nor folds them in. It declines to act.**

**(d) React Native's own model of which nodes a service will stop on**, which is what it is relying on
when it declines. `isAccessibilityFocusable` (:862-874), verbatim at its decisive line:

> ```
>       // Always focus "actionable" nodes.
>       return node.isScreenReaderFocusable || isActionableForAccessibility(node)
> ```

with `isActionableForAccessibility` (:880-897) being `node.isClickable || node.isLongClickable ||
node.isFocusable`, or one of `ACTION_CLICK` / `ACTION_LONG_CLICK` / `ACTION_FOCUS`. And the doc
comment on `hasNonActionableSpeakingDescendants` (:722-733, the NOTE at :726-727), verbatim, with emphasis added:

> ```
>      * Determines if the supplied [View] and [AccessibilityNodeInfoCompat] has any children which
>      * are not independently accessibility focusable and also have a spoken description.
>      *
>      * **NOTE: Accessibility services will include these children's descriptions in the closest
>      * focusable ancestor.**
> ```

**That sentence is React Native asserting the third state of correction 1: a non-focusable speaking
child is not skipped, it is *absorbed*.** It is a comment in a dependency, not a vendor statement —
but finding 8 is Android saying the same thing in its own voice.

## 7. Finding — `importantForAccessibility="yes"` is **not** `"no-hide-descendants"` for descendants, and Android's constant docs settle it in two sentences. **CONFIRMED.**

**[AVIEW]**, the two constants, verbatim and complete, each with its own availability:

> IMPORTANT_FOR_ACCESSIBILITY_YES
>  Added in API level 16
> public static final int IMPORTANT_FOR_ACCESSIBILITY_YES
> The view is important for accessibility.
> Constant Value: 1 (0x00000001)

> IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
>  Added in API level 19
> public static final int IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
> The view is not important for accessibility, nor are any of its
> descendant views.
> Constant Value: 4 (0x00000004)

For completeness, the other two: `_AUTO` (API 16, value 0) is "Automatically determine whether a view
is important for accessibility." and `_NO` (API 16, value 2) is "The view is not important for
accessibility." — **note `_NO` says nothing about descendants either**, and
`ReactAccessibilityDelegate.kt`:826-831 reflects exactly that asymmetry, treating `_NO` as
non-speaking only when `node.childCount <= 0` while treating `_NO_HIDE_DESCENDANTS` as non-speaking
unconditionally.

**What the property governs**, from [AVIEW]'s `getImportantForAccessibility`, verbatim:

> Gets the mode for determining whether this View is important for accessibility.
> A view is important for accessibility if it fires accessibility events and if it
> is reported to accessibility services that query the screen.

**So "important" is a property of the view, and only one of the four values reaches further.**
**[RNDOC-A11Y]** says the same thing from React Native's side, verbatim: "The
`importantForAccessibility` property will resolve this by controlling if a view fires accessibility
events and if it is reported to accessibility services. It can be set to `auto`, `yes`, `no` and
`no-hide-descendants` (the last value will force accessibility services to ignore the component and
all of its children)." — **"the last value"**, singular.

**This is what makes the repo's three `aria-hidden`s load-bearing on Android**, and it is the one
part of the whole question that rests on a documented framework guarantee rather than on a screen
reader's judgment: `aria-hidden={true}` → `importantForAccessibility: 'no-hide-descendants'`
(`View.js`:71-76, `Text.js`:138-143) → `View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS`
(`BaseViewManager.java`:481-483) → "The view is not important for accessibility, nor are any of its
descendant views." **Nothing in that chain depends on TalkBack deciding anything.**

## 8. Finding — Android's own grouping guidance says the children's descriptions are **presented**, in one announcement, and names `focusable` as the equivalent lever. **CONFIRMED, and it is the source that answers correction 1.**

**[APRIN-VIEWS]**, "Groups of related content", verbatim (code spans rejoined per limitation 2), with
emphasis added:

> If your app displays several UI elements that form a natural group, such as details of a song or
> attributes of a message, arrange these elements within a container, which is usually a subclass of
> `ViewGroup`. Set the container object's `android:screenReaderFocusable` attribute to `true`, and
> each inner object's `android:focusable` attribute to `false`. **This way, accessibility services
> can present the inner elements' content descriptions, one after the other, in a single
> announcement.** This consolidation of related elements helps users of assistive technology discover
> the information on the screen more efficiently.

followed immediately by, verbatim:

> Note: On Android 4.4 (API level 19) and lower, the `android:screenReaderFocusable` attribute isn't
> available, so set the container's `android:focusable` attribute instead.

**That Note is the bridge to React Native's actual behaviour**: Android itself nominates
`android:focusable` on the container as the substitute for `screenReaderFocusable`, which is exactly
and only what `accessible={true}` sets (finding 5).

**[AVIEW]** makes the same equivalence from the API side. `setScreenReaderFocusable`, verbatim, with
emphasis added:

> setScreenReaderFocusable
>  Added in API level 28
> public void setScreenReaderFocusable (boolean screenReaderFocusable)
> Sets whether this View should be a focusable element for screen readers
> **and include non-focusable Views from its subtree when providing feedback.**
> Note: this is similar to using `android:focusable`,
> but does not impact input focus behavior.

and its parameter doc, verbatim: "Whether the view should be treated as a **unit** by screen reader
accessibility tools." (Emphasis added.) The XML attribute's own entry adds the sentence that says what
the default leaves to the screen reader, verbatim:

> Whether this view should be treated as a focusable unit by screen reader accessibility
> tools. See `View.setScreenReaderFocusable(boolean)`. The default
> value, `false`, leaves the screen reader to consider other signals, such as
> focusability or the presence of text, to decide what it focus.

(The grammatical slip "to decide what it focus" is Android's own, kept.)

**Three things to take from this, and the third is a problem.**

- **"Include non-focusable Views from its subtree when providing feedback" is the third state.** The
  subtree is neither hidden nor independently announced; it is folded into the unit's feedback. It
  agrees with React Native's :726-727 comment word for word in substance.
- **The repo's rows already have the shape Android asks for**, by accident rather than design:
  container focusable (finding 5), children non-focusable (finding 11 — React Native's own Android
  default for a non-pressable `<Text>`). **What the repo does not set is `screenReaderFocusable`
  itself**, which on API 28+ is the documented spelling; it relies on the API-19-and-lower substitute
  on every API level.
- **The default-value sentence names "the presence of text" as a signal a screen reader may use to
  decide what to focus.** Read literally, a child `TextView` holding text is a candidate for focus by
  Android's own account, and **nothing on the page says a focusable ancestor removes it from
  consideration.** That is the gap finding 9 is about.


## 9. Finding — **the decisive Android question is not answered by any source, and React Native holds the belief in a comment it only acts on in an experimental path.** **This is the file's central silence, and the place a future session will be tempted to over-read.**

The question Android's guidance does not reach: **a focusable `ViewGroup` that carries a
`contentDescription` of its own — does a screen reader still speak its non-focusable children's
text?** [APRIN-VIEWS]'s recipe has no `contentDescription` on the container; [AVIEW]'s
`setScreenReaderFocusable` says the subtree is "include[d] … when providing feedback" without saying
what happens when the unit already has feedback of its own; and [AVIEW]'s `setContentDescription`,
read in full, **never mentions descendants at all** — verbatim, its operative paragraph:

> Sets the `View`'s content description.
> A content description briefly describes the view and is primarily used
> for accessibility support to determine how a view should be presented to
> the user. In the case of a view with no textual representation, such as
> `ImageButton`, a useful content description
> explains what the view does.

**[RN0862] holds the answer as a belief, states it in a comment, and acts on it in exactly one
branch.** `ReactAndroid/.../views/view/ReactViewGroup.kt`:1003-1065 overrides
`addChildrenForAccessibility`, and its middle branch reads, verbatim:

> ```
>         // If this view can coopt, turn the focusability off its children but add them to the tree
>       } else if (isFocusable && (contentDescription == null || contentDescription == "")) {
>         safeAddChildrenForAccessibility(outChildren)
>         for (i in 0..<childCount) {
>           ReactAxOrderHelper.disableFocusForSubtree(getChildAt(i), axOrderParentOrderList)
>         }
>         // if this view is focusable and has a contentDescription then we don't care about its
>         // descendants for accessibility
>       } else if (isFocusable && !(contentDescription == null || contentDescription == "")) {
>         return
>       }
> ```

**"if this view is focusable and has a contentDescription then we don't care about its descendants for
accessibility"** is the repo's second belief, written down by the framework, with a `return` that
drops the subtree from the accessibility child list.

**But read the enclosing condition.** That whole block is guarded by `axOrderParentOrderList != null`
(:1045), which is non-null only when an ancestor set the **experimental** `accessibilityOrder` prop —
`ReactViewManager.kt`:100-105 refuses the prop outright unless
`ReactNativeFeatureFlags.enableAccessibilityOrder()` is on. **With no `experimental_accessibilityOrder`
anywhere in the tree, control reaches the final `else` at :1062-1064:**

> ```
>     } else {
>       safeAddChildrenForAccessibility(outChildren)
>     }
> ```

which is `super.addChildrenForAccessibility(outChildren)` wrapped in a `try/catch` (:1067-1073, for an
`IllegalArgumentException` the comment attributes to "Android 16 … fast re-parenting"). **The
framework default. Every child goes in.**

**So the state of the evidence on Android is exactly this, and no further:**

| Question | Answer | Source |
|---|---|---|
| Are the descendants removed from the accessibility tree? | **No.** React Native adds them via the framework default and alters nothing. | [RN0862] `ReactViewGroup.kt`:1062-1064; delegate declines at :177-186 (finding 6c) |
| Does React Native fold their text into the parent's `contentDescription`? | **No — not when a label is set.** That branch runs only when the description is empty. | [RN0862] `ReactAccessibilityDelegate.kt`:177-186 |
| Is a non-focusable, non-clickable child independently accessibility-focusable? | **No**, on React Native's model of the platform rule. | [RN0862] `ReactAccessibilityDelegate.kt`:862-874 |
| Will a screen reader include a non-focusable speaking child in the ancestor's announcement? | **Yes**, per React Native's comment and Android's `setScreenReaderFocusable`. | [RN0862] :726-727; [AVIEW] |
| Does the ancestor's own `contentDescription` **replace** that, or get **prefixed** to it? | **No source says.** React Native believes "replace" — twice, in two comments — and only acts on it behind a feature flag. | nothing primary; [RN0862] `ReactViewGroup.kt`:1057-1058 and `ReactAccessibilityDelegate.kt`:964-968 |

**The last row is the whole of the uncertainty, and it is TalkBack's to answer.** TalkBack is not
open source and Android publishes no specification of its utterance composition; `aria-state-attributes.md`
records that even Core-AAM leaves every Android cell `TBD`. **Do not resolve this row by reasoning
from the four above it.**

## 10. Finding — React Native's docs make **no** grouping claim; what they make is a hedge, and the hedge **is** platform-split. **The sub-question's premise is overturned; its conclusion partly survives.**

**[RNDOC-A11Y]**'s `accessible` entry, verbatim and **complete**, code spans rejoined, with emphasis
added:

> When `true`, indicates that the view is discoverable by assistive technologies such as screen
> readers and hardware keyboards. **Note that this does not necessarily mean that the view will be
> focused by VoiceOver or TalkBack. There are a number of reasons for this, such as VoiceOver
> disallowing nested accessibility elements, or TalkBack opting to focus some parent element
> instead.**
>
> By default, all touchable elements are accessible.
>
> On Android, `accessible` will be translated into native `focusable`. On iOS, it translates into
> native `isAccessibilityElement`.

and the example that follows, with its caption, verbatim:

> In the above example, accessibility focus is only available on the first child view with the
> `accessible` property, and not for the parent or sibling without `accessible`.

**[RNDOC-VIEW]**'s entry for the same prop is shorter and worded differently, verbatim and complete:

> When `true`, indicates that the view is an accessibility element and discoverable by assistive
> technologies such as screen readers and hardware keyboards. By default, all the touchable elements
> are accessible.

**Three readings of that, in order of how far they go.**

- **There is no grouping claim.** Searched over the whole de-tagged [RNDOC-A11Y]: the word "group"
  occurs **twice**, both times inside the `radiogroup` accessibility-role table entry ("Used to
  represent a group of radio buttons."). **Neither page anywhere says that `accessible={true}` groups
  or collapses or hides a view's children.** The word "descendant" occurs only in the
  `no-hide-descendants` value and in `experimental_accessibilityOrder`'s description.
- **The hedge is platform-split, and the split is the useful part.** It names **two different**
  mechanisms: for iOS, "VoiceOver disallowing nested accessibility elements" — which is a claim about
  exposure, and the only sentence in any current first-party document that states it; for Android,
  "TalkBack opting to focus some parent element instead" — which is a claim about *focus choice*,
  deliberately weaker, and consistent with finding 9's silence. **React Native's own documentation
  therefore describes the two platforms as behaving for two different reasons**, exactly as findings
  1–4 and 5–9 do.
- **"Note that this does not necessarily mean…" is a disclaimer, not a specification**, and it is
  written about the view carrying the prop, not about its children. It cannot be cited for what
  happens to a descendant.

**[RNDOC-A11Y-086]** and **[RNDOC-VIEW-086]** carry all of the above **word for word**, so the 0.88/0.86
docs mismatch changes nothing here.

## 11. Finding — **the platforms differ, and React Native's own `<Text>` default is the second, larger asymmetry.** **CONFIRMED, and this is the answer to sub-question 6.**

**[RN0862]**, `Libraries/Text/Text.js`:145-150, verbatim and complete:

> ```
>   const _accessible = Platform.select({
>     ios: accessible !== false,
>     android:
>       accessible == null ? onPress != null || onLongPress != null : accessible,
>     default: accessible,
>   });
> ```

assigned at :288 (`processedProps.accessible = _accessible;`).

**Resolve it for the repo's four unhidden duplicates** — plain `<Text>` / `SeriesTitleText` children
with no `onPress`, no `onLongPress` and no explicit `accessible`:

| Platform | `accessible` resolves to | Native effect | Consequence |
|---|---|---|---|
| **iOS** | `true` (`accessible !== false` with `accessible` undefined) | `isAccessibilityElement = YES` on each child | **each child is an accessibility element nested inside an accessibility element** — the configuration [AXARCHIVE] says not to create and [RNDOC-A11Y] calls "nested accessibility elements" |
| **Android** | **`false`** (`accessible == null` and both press handlers null) | `view.isFocusable = false` (`ReactTextViewManager.kt`:238-241) | **each child is a non-focusable speaking node inside a focusable parent** — the exact configuration [APRIN-VIEWS] prescribes for grouping |
| **web** (`default`) | `undefined` | — | out of scope; see `aria-state-attributes.md`'s second reading |

**So the same JSX produces opposite native shapes.** On iOS the row is a nest of competing
accessibility elements, resolved in the parent's favour by UIKit's own rule (findings 2–4). On Android
the row is a textbook accessibility group, resolved in the parent's favour by a screen reader's
judgment that no document specifies (finding 9).

**And the direction of the asymmetry is the opposite of the intuitive one.** iOS, where
`accessible` defaults *on* for every `Text`, is the platform where descendants are *less* reachable;
Android, where it defaults *off*, is the platform where the nodes survive. **The prop that looks like
it exposes children is, on iOS, the one that hides them.**

## 12. Finding — **bonus: Android and Apple give directly opposite advice about aggregating children's text.** **Recorded, not resolved — and the repo follows Apple's.**

**[APRIN-VIEWS]**, the Note immediately after the grouping recipe, verbatim:

> Note: In general, you should avoid creating a content description for a group by aggregating the
> text of its children. Doing so makes the group's description brittle, and when the text of a child
> changes, the group's description may no longer match the visible text.
> In a list or a grid context, a screen reader may consolidate the text of a list or grid element's
> child text nodes. It is best to avoid modifying this announcement.

(**[APRIN-COMPOSE]** carries the same Note with "might" for "may" — "the group's description might no
longer match the visible text" — and otherwise identical.)

**[AXVO]**, Apple's current VoiceOver article, "group accessibility elements", prescribes exactly what
Android advises against, verbatim:

> To group the labels, create a `UIAccessibilityElement` and add the information you want to group
> together.
>
> ```
> let groupedElement = UIAccessibilityElement(accessibilityContainer: self)
> groupedElement.accessibilityLabel = "\(nameTitle.text!), \(nameValue.text!)"
> groupedElement.accessibilityFrameInContainerSpace = nameTitle.frame.union(nameValue.frame)
> ```

**Apple's own sample interpolates two child labels into one aggregated string, comma-separated** —
the brittleness Android names, with the comma Android's own `getTalkbackDescription`-equivalent would
have supplied. **Both vendors are first-party and they disagree**; this file reports it and resolves
nothing, which is this directory's rule.

**It bears on the repo** because the Library row's `accessibilityLabel` is built by aggregating title
+ status + progress phrase, and the status segment is `statusLabel(series.status)` — **the identical
string a child `Text` renders**. That is Apple's pattern and Android's anti-pattern simultaneously,
and the brittleness Android predicts is the concrete mechanism by which a label and a row could drift
apart. **Whether that is worth changing is a product decision, not a finding.**

## 13. Finding — **what this means for the repo's two beliefs: one is right on Android, one is right on iOS, and neither is right on both.** **Assembled from findings 1–12, with nothing added.**

| The repo's act | iOS | Android | web |
|---|---|---|---|
| `aria-hidden={true}` on `ProgressMeter`:87 and the two NEW badges | **inert for the label** — the only code that reads `accessibilityElementsHidden` is `RCTRecursiveAccessibilityLabel`, which an explicit `accessibilityLabel` skips (finding 4) | **load-bearing, and on a documented guarantee** — `IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS`, "The view is not important for accessibility, nor are any of its descendant views." (finding 7) | **load-bearing** (`aria-state-attributes.md`, second reading) |
| four unhidden subtrees duplicating the label verbatim | **almost certainly not announced** — nested accessibility elements, on [AXARCHIVE] + [RNDOC-A11Y] + React Native's own design (findings 1–4) | **nodes are present and nothing removes them**; whether TalkBack speaks them *in addition to* the parent's `contentDescription` is **unsettled by every source read** (finding 9) | **text is in the tree** per ARIA §7.1; announcement unobserved (`aria-state-attributes.md`) |

**So the honest verdict, in one sentence each.** The belief "descendants are already unreachable, so
the `aria-hidden`s are redundant" is **true enough on iOS and false on Android**, where
`no-hide-descendants` is a real framework instruction with no screen-reader discretion in it. The
belief "descendants are exposed, so the four duplicates are announced twice on every row" is **false
on iOS** and **neither established nor refuted on Android** — and it is the only live defect
candidate in the whole question.

**The asymmetry worth carrying forward.** The three hidden subtrees are hidden by a *mechanism*; the
four unhidden ones are left to a *judgment*. **Those are not two halves of one inconsistency.** A
step that wanted consistency could hide the four as well, and on the sources read here that would be
a conformant authoring choice on both platforms and a no-op on iOS — but **this file cannot say it
would change what any user hears**, and the only thing that would is a measurement nobody here can
make.

---

## What this reading did **not** settle

So the next session does not over-read it, in the same spirit as the two lists in
`aria-state-attributes.md`:

1. **Nothing was observed, and for this question that is the shape of the answer rather than a
   footnote.** **No screen reader was run. This is a spec-and-source reading only.** TalkBack cannot
   be installed on any device here — a standing project constraint, recorded in
   `build_plan.md`/`CHECKS.md` terms as "never write a check needing it" — and there is no Mac, so
   VoiceOver is equally unreachable. **Finding 9's last table row is therefore not merely unanswered
   here; it is unanswerable by any amount of further reading.** The only things that would settle it
   are a TalkBack run on a real build with and without `aria-hidden` on one of the four duplicates,
   or a dump of the rendered accessibility node tree (`uiautomator dump` gives the node bounds and
   `content-desc` this project already uses for layout work, which is **closer** to the answer than
   anything in this file but still not the utterance).
2. **TalkBack's utterance composition is not documented and not open.** Android publishes
   `android.view.View`'s contract and a page of authoring guidance; it publishes **no specification
   of what TalkBack says** when a focusable node with a `contentDescription` has non-focusable
   speaking children. `aria-state-attributes.md` records that Core-AAM's **Android cells are `TBD`**,
   so the W3C mapping layer does not fill the gap either. **Any future claim that "TalkBack reads the
   contentDescription and stops" is a claim about React Native's two comments
   (`ReactViewGroup.kt`:1057-1058, `ReactAccessibilityDelegate.kt`:964-968), not about TalkBack.**
3. **Apple's current documentation does not state the iOS rule, and the one document that does is
   fourteen years old.** Finding 3 is as strong as the iOS half gets. **If a step ever needs the iOS
   answer at better than "retired guide + framework behaviour + a docs hedge", the places left to
   look are ones this reading did not open**: WWDC session transcripts (first-party but not
   normative), the Apple Accessibility HIG, and `UIAccessibilityContainer`'s individual method pages.
   **None of them is a reference for `isAccessibilityElement`, which is the page that ought to say it
   and does not.**
4. **No version boundary could be established for any finding, and the attempt failed in two
   directions.** The dependency ships **no `CHANGELOG.md`**, so no release note is reachable from
   `node_modules`; and reactnative.dev serves versioned docs only for recent versions —
   `https://reactnative.dev/docs/0.70/accessibility` returns **404**. **So "has this behaviour always
   been like this?" is open for every finding here.** What *is* settled is that nothing turns on the
   0.88-vs-0.86.2 docs mismatch: the 0.86 copies of both pages were fetched and are identical on
   every sentence quoted (finding 10). **The sentence that would have mattered if they differed is
   the `accessible` → `focusable` / `isAccessibilityElement` mapping**, and it is the same on both.
5. **Which renderer this app's build uses was not determined, and finding 4's last bullet depends on
   it.** Both the legacy (`React/Views/RCTView.m`) and new (`React/Fabric/…/RCTViewComponentView.mm`)
   iOS paths are present in 0.86.2 and were read; they agree on everything here **except the
   separator `RCTRecursiveAccessibilityLabel` joins sibling labels with** — a space versus a comma and
   a space. **That divergence is in a code path the repo's labelled rows never reach**, so it is
   recorded rather than chased, but any unlabelled `accessible` `View` in this app reads differently
   on the two. Establishing which renderer runs is a repo/build question, not a source question.
6. **`ProgressMeter`'s internals were not read, and one of finding 13's cells assumes something about
   them.** `aria-hidden` on it maps to `no-hide-descendants` **on the view the prop lands on** —
   which, for a composed component, is whichever view the prop is spread onto. The repo's own comment
   at the list row's NEW badge works this out in detail for Paper's `Chip`/`Surface` nesting; **no
   equivalent check was made here for `ProgressMeter`**, and finding 13's Android cell is only true of
   the subtree actually under the view that received the prop.
7. **The four unhidden subtrees were read only far enough to establish that their `Text`s are not
   pressable**, which is what finding 11's table turns on. **Whether Paper's `Text` or this repo's
   `SeriesTitleText` adds an `accessible`, `accessibilityRole` or `importantForAccessibility` of its
   own was not checked** — and any of those would change the row's Android column, because
   `accessibilityRole` alone installs the delegate (finding 6a) and an explicit `accessible={true}`
   would make the child focusable and so independently accessibility-focusable (finding 6d). **That
   is a repo question for the plan, not a vendor question.**
8. **`screenReaderFocusable` as an option was not evaluated.** Findings 5 and 8 together establish
   that Android's documented API-28+ spelling for "treat this as a unit" is one React Native exposes
   (`BaseViewManager.java`:486-491) and this app does not use. **Whether setting it on the row would
   change anything is exactly the unobservable question of finding 9** — it would make explicit what
   `focusable` already implies, by Android's own "this is similar to using `android:focusable`". **Do
   not treat this silence as a recommendation in either direction.**
9. **Android's grouping guidance is XML-only on the Views page and Compose-only on its sibling, and
   neither documents a programmatic path.** [APRIN-VIEWS] states the recipe entirely in
   `android:screenReaderFocusable` / `android:focusable` attributes on a `ConstraintLayout` in a
   layout file; [APRIN-COMPOSE] states it entirely in `Modifier.semantics(mergeDescendants = true)`.
   **React Native uses neither**: it sets `isFocusable` from Java/Kotlin, with no layout XML anywhere
   and no Compose. The [AVIEW] reference's `setScreenReaderFocusable` is the only *programmatic*
   first-party statement quoted here, and it is an API doc rather than guidance. **So the grouping
   claim reaches React Native by analogy from XML, and that analogy is this reading's, not Android's.**
10. **The web half was not re-derived and must not be.** `aria-state-attributes.md`'s second reading
    (2026-11-30) owns it: ARIA 1.2 §7.1's children-presentational rule is a **SHOULD NOT** that ends
    "However, the text content of any excluded descendants is included", and an `aria-label` changes
    the accessible *name* and not the *exposure*. **Nothing in this file touches that**, and the three
    `aria-hidden`s' web justification stands on it alone.
11. **No measurement of whether the duplication is audible to anyone was attempted, and the word
    "duplicate" is doing work it has not earned.** The four subtrees render the same *strings* the
    parent's label contains; **whether a user ever perceives them twice depends on the one row of
    finding 9 that no source answers.** A future note should say "renders a string the label also
    contains", not "is announced twice", unless and until someone hears it.
