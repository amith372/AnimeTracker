# ARIA's `aria-pressed` / `aria-checked` / `aria-selected` / `aria-current`, and which roles take them — primary-source reading

Read for **plan 70 step 0**, which is a gate: twelve props across ten files rest on the nine claims
below, and this file is what later steps cite instead of re-deriving. **Six of the nine need
correcting or qualifying.** Read the "Corrections" section before anything else — the conclusions the
plan wants mostly survive, but **three of the reasons given for them are wrong**, and two of the
claims are wrong in a way that would ship the wrong attribute value.

- **Sources, all fetched and read in full:**
  1. https://www.w3.org/TR/wai-aria-1.2/ — **Accessible Rich Internet Applications (WAI-ARIA) 1.2**,
     the current W3C Recommendation. **Normative. Every claim below is sourced here unless marked
     otherwise.** Cited as **[ARIA12]**, with the spec's own section numbers.
  2. https://www.w3.org/WAI/ARIA/1.2/errata/aria — the **ARIA 1.2 / Core-AAM 1.2 errata page**
     (reached by a 302 from the `…/errata/aria.html` link the spec's masthead gives). Read because
     the masthead says "Errata exists." Cited as **[ERRATA]**.
  3. https://www.w3.org/TR/wai-aria-1.3/ — **WAI-ARIA 1.3**, W3C **Working Draft**. **Non-normative:
     a Working Draft has no standing, may change at any time, and is cited here only to show whether
     a 1.2 ambiguity was later resolved.** Cited as **[ARIA13-WD]**, and **every claim drawn from it
     is labelled inline.** Where 1.2 and 1.3 agree, the 1.2 citation is the one to use in code.
- **Not read, deliberately — and one of these is a real limit (see "What this did not settle"):**
  **Core Accessibility API Mappings 1.2** (`core-aam-1.2`), which is where "is this state *exposed*
  to the platform accessibility API" is actually specified; and the **ARIA Authoring Practices Guide
  (APG)**, which is non-normative author guidance and was not needed — no claim below rests on it.
- **Read:** 2026-11-23
- **Each source's own stated date and version, verbatim:**
  - **[ARIA12]** masthead: `W3C Recommendation 06 June 2023`, `This version:
    https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/`, `Latest published version:
    https://www.w3.org/TR/wai-aria-1.2/`, `Copyright © 2013-2023`. **Status of This Document**, first
    sentence: "WAI-ARIA 1.2 is a W3C Recommendation. The Advisory Committee (AC) as well as the W3C
    Director have endorsed this specification to become a W3C Recommendation." **So this page carries
    a date and a version, unlike several other sources in this directory** — no commit-date
    substitution was needed. Its HTTP response also carries `last-modified: Thu, 01 Jun 2023
    16:15:37 GMT`, i.e. **five days before** the publication date the page states; reported as read,
    not reconciled.
  - **[ERRATA]**: `Last modified: $Date: 2023/05/24 15:07:30 $` (the page prints the unexpanded CVS
    keyword; the HTTP header agrees — `last-modified: Wed, 24 May 2023 15:07:30 GMT`).
  - **[ARIA13-WD]** masthead: `W3C Working Draft 04 June 2026`, `This version:
    https://www.w3.org/TR/2026/WD-wai-aria-1.3-20260604/`. HTTP `last-modified: Tue, 02 Jun 2026
    14:01:45 GMT`.

**How it was read, and its limitations.**

1. **Four `curl` fetches, three distinct documents** (the errata took two — one to see the 302, one
   following it). Sizes: **[ARIA12]** 1,410,696 B, **[ARIA13-WD]** 1,930,266 B, **[ERRATA]** small.
   No `WebFetch` summarisation was used and no model-written paraphrase was carried forward: every
   page was read locally.
2. **Quotation is uncapped and byte-exact.** w3.org publishes no plain-text form, so each page was
   de-tagged with a local script and read as text (**[ARIA12]** 433,988 B of text, **[ARIA13-WD]**
   490,334 B). **Every quoted string below is those bytes.** Emphasis inside a quote is added here
   and said to be added.
3. **One structural limitation of that method.** The de-tagger flattens each role's *Characteristics*
   table into `| cell |` lines, so a row's label and its values are adjacent lines rather than
   columns. Every characteristics claim below was read from that flattened form; the pairings are
   unambiguous (one labelled row, then its values, then the next label), and each was re-checked
   against the surrounding rows before being written down. **No characteristics claim here was taken
   from the spec's prose where the table was the authority, or vice versa** — where both say
   something, both are quoted.
4. **Every "the spec is silent" claim came from a search over the whole downloaded file**, not from
   reading impression, and the searched term is named at the point it matters.
5. **Nothing was run in a browser, and no screen reader was used.** There is no observed behaviour
   here at all — this is the specification's text, which is a statement about conformance, not about
   what Chrome, WebKit, NVDA or TalkBack do today. Finding 7's "user agents MUST ignore" is a
   requirement on user agents, not a measurement of one. **react-native-web was not read either**:
   what RNW does with a given prop is a question about RNW, and this file cannot answer it.

---

## Corrections — read this first

A confirmation is cheap; these are the six places the plan's wording would mislead. **Each is
sourced in the numbered finding named.**

1. **"Supported" is the wrong characteristic for three of the four role/attribute pairs the plan
   names.** ARIA distinguishes **Required** from **Supported** states and properties, and the
   difference carries its own MUST. `aria-checked` is **Required** on `checkbox` and on `radio`;
   `aria-selected` is **Required** on `option`. Only on `tab` and `row` is `aria-selected` merely
   *Supported*, and only on `button` is `aria-pressed` merely *Supported*. **Required means the
   author MUST emit a non-empty value** (§5.2.2) — so for `checkbox`, `radio` and `option` the prop
   is not optional at all. **Claims 3 and 4 are PARTLY, on this ground alone.** → findings 3, 4.
2. **"Invalid" and "prohibited" are the wrong words, and ARIA has a term of art for each.**
   "Prohibited States and Properties" is a named role characteristic (§5.2.5) with "Authors MUST NOT
   specify a prohibited state or property" — and **across the whole of ARIA 1.2 it is used for
   nothing but naming attributes.** Eleven roles carry the row; every one of them lists
   `aria-label` and `aria-labelledby` and nothing else, bar one that adds `aria-roledescription`.
   **No role in ARIA 1.2 prohibits `aria-checked`, `aria-selected` or `aria-pressed`**, and
   **[ARIA13-WD]** has not changed that (17 prohibited rows there, all naming/braille attributes).
   **But the conclusion still holds, on a different clause:** §8.6 says "authors MUST only use
   non-global states and properties on elements with a role supporting the state or property" and
   "User agents MUST ignore non-global states and properties used on an element without a role
   supporting the state or property". **So `aria-checked` on a `button` is an author-conformance
   violation and a no-op, by §8.6 — not by a prohibition.** Cite §8.6, never §5.2.5, for this.
   → findings 5, 7.
3. **`aria-pressed="false"` is not special, and the plan's premise that it is, is false.**
   `aria-checked`'s own values table says, verbatim, that `false` means "The element supports being
   checked but is not currently checked" — **the identical construction** to `aria-pressed`'s "The
   element supports being pressed but is not currently pressed". Both are `tristate`, both default to
   `undefined`, and both spell `undefined` as "does not support being …". What is actually distinctive
   about `aria-pressed` on `button` is narrower: **`button` has no "Implicit Value for Role" entry**,
   so absence really does resolve to `undefined`, and the role's prose spends a sentence on exactly
   that ("If the attribute is not present, the button is a simple command button"). → findings 1, 2, 3.
4. **`aria-selected="false"` on `option` or `tab` adds *no value* that absence did not already
   carry** — and this is the correction most likely to produce a wrong row. Both roles carry
   `Implicit Value for Role: Default for aria-selected is false.` (§5.2.10), so for a conforming user
   agent an `option` or `tab` with **no** `aria-selected` is already `false`, not `undefined`. The
   same holds for `aria-checked` on `radio`, `checkbox`, `switch`, `menuitemcheckbox` and
   `menuitemradio` by a different route: §9.2's "Fallback values for missing required attributes"
   table maps each of those roles' missing `aria-checked` to `false`. **On `row`, by contrast, there
   is no implicit value, so absence means `undefined` = "The element is not selectable" and an
   explicit `false` is genuinely load-bearing.** There is still one real reason to emit `false` on a
   `tab`: §6.7's `aria-selected` prose makes explicit assignment suppress the user agent's
   selection-follows-focus guess. → findings 2, 4, 6.
5. **Claim 8 is right about the attribute and wrong about the element, and its two halves are not
   symmetric.** Nothing in a role's Supported/Required list is conditioned on context, and §9.2 says
   user agents do not validate parentage — so far so good. **But `tab` and `option` each carry a
   MUST-level `Required Context Role`** ("Authors MUST ensure elements with role tab are contained
   in, or owned by, an element with the role tablist"; the same sentence for `option` naming
   `listbox` or `group`), so an isolated `role="tab"` is itself non-conformant even though its
   `aria-selected` is fine. **`radio` has no `Required Context Role` row at all** — `radiogroup` is a
   SHOULD in prose. So "valid regardless of parent" is true of `aria-checked` on `radio` in a strong
   sense and true of `aria-selected` on `tab` only in a weak one. → finding 8.
6. **`aria-current="false"`'s "equivalent to absent" is NOT something ARIA 1.2 states.** The spec's
   sentence is conditioned on three cases and an explicit `false` is not one of them: "If the
   attribute is not present or its value is an empty string or undefined, the default value of false
   applies and the aria-current state MUST NOT be exposed". **An explicitly authored
   `aria-current="false"` is not named there**, and §6.7's values table gives it a meaning ("Does not
   represent the current item within a set."). **[ARIA13-WD]** carries the same sentence unchanged, so
   the gap is not a 1.2 artefact. The exposure question belongs to Core-AAM, which this reading did
   not read. **Legal: yes, settled. Equivalent to absence: not settled here.** → finding 6.

---

## 1. Finding — `button` supports `aria-pressed`, and a non-empty `aria-pressed` is exactly what makes a toggle button. **CONFIRMED, with one word to keep: *non-empty*.**

**[ARIA12]** §5.4, `button role`, prose — verbatim and complete on this point:

> Buttons support the optional attribute aria-pressed. Buttons with a non-empty aria-pressed
> attribute are toggle buttons. When aria-pressed is true the button is in a "pressed" state, when
> aria-pressed is false it is not pressed. If the attribute is not present, the button is a simple
> command button.

Its characteristics table, `Supported States and Properties`, is **four entries and no more**:

> aria-disabled
> aria-haspopup
> aria-expanded
> aria-pressed

**[ARIA12]** §6.7, `aria-pressed state`, agrees from the other side, verbatim:

> Toggle buttons require a full press-and-release cycle to change their value. Activating it once
> changes the value to true, and activating it another time changes the value back to false. A value
> of mixed means that the values of more than one item controlled by the button do not all share the
> same value. If the attribute is not present, the button is not a toggle button.

and its `Used in Roles` row is **`button`, alone**, with **no `Inherits into Roles` row at all**. So
`aria-pressed` is a one-role attribute in ARIA 1.2.

**The word to keep is "non-empty".** The test is not "carries the attribute" but "carries a non-empty
value", and §8.6 states the consequence outright, verbatim:

> Sometimes states and properties are present in the DOM but have a zero-length string ("") as their
> value. Authors MAY specify a zero-length string ("") for any supported (but not required) state or
> property. User agents SHOULD treat state and property attributes with a value of "" the same as
> they treat an absent attribute.

**So `aria-pressed=""` is not a toggle button.** Anything that can serialise a prop to an empty string
rather than dropping it produces a plain command button, silently and conformantly.

**[ARIA13-WD]** is **identical** on all of this — same prose sentence, same four-entry Supported list.

## 2. Finding — `aria-pressed="false"` means "supported, not currently pressed". **CONFIRMED verbatim — but see correction 3: it is not the only attribute that does this.**

**[ARIA12]** §6.7, `aria-pressed state`, `Value: tristate`, values table, verbatim, all four rows:

> | false | The element supports being pressed but is not currently pressed. |
> | mixed | Indicates a mixed mode value for a tri-state toggle button. |
> | true | The element is pressed. |
> | undefined (default) | The element does not support being pressed. |

So emitting `false` is **not** noise: it is the one value that says "this is a toggle button and it is
off", and it is distinguishable from absence, which §6.2.4 resolves to the `tristate` default —
verbatim: "tristate — Value representing true, false, mixed, or undefined values. The default value
for this value type is undefined unless otherwise specified."

**Two things make this actually true for `button`, and both have to hold:**

- **`button` has no `Implicit Value for Role` entry.** §5.2.10 defines that characteristic as the
  mechanism by which a role overrides an attribute's usual default — verbatim: "Many states and
  properties have default values. Occasionally, the default value when used on a given role should be
  different from the usual default. Roles that require a state or property to have a non-standard
  default value indicate this in the 'Implicit Value for Role'." **`button`'s characteristics table
  has no such row** (checked: its rows are Superclass Role, Base Concept, Related Concepts, Supported
  States and Properties, Inherited States and Properties, Name From, Accessible Name Required,
  Children Presentational). So nothing moves `aria-pressed`'s default off `undefined`.
- **`aria-pressed` is *Supported*, not *Required*, on `button`**, so §5.2.3 applies: "Content authors
  MAY provide values for supported states and properties, but need not in cases where default values
  are sufficient." Omitting it is conformant; the omission just means something different.

**The contrast the plan assumes does not exist.** `aria-checked`'s `false` row (finding 3) is the same
sentence with one word changed, and §8.6 states the general rule for every *supported* attribute,
verbatim: "When WAI-ARIA roles are used, supported states and properties that are not present in the
DOM are treated according to their default value." The reason `false` is informative on `button` is
not that `aria-pressed` is privileged — it is that `button` leaves the default at `undefined`.
Wherever a role moves the default to `false` (findings 4 and 6 — `option`, `tab`, and every
`aria-checked` role via §9.2), **`false` and absence coincide** and the plan's reasoning does not
carry across.

## 3. Finding — `checkbox` and `radio` take `aria-checked`. **PARTLY: it is *Required* on both, not *Supported*.**

**[ARIA12]** §5.4, `checkbox role` — the attribute sits under `Required States and Properties`:

> | Required States and Properties: | aria-checked |

and its `Supported States and Properties` row is a **different, disjoint** list: `aria-errormessage`,
`aria-expanded`, `aria-invalid`, `aria-readonly`, `aria-required`. The role's prose, verbatim:

> A checkable input that has three possible values: true, false, or mixed.
>
> The aria-checked attribute of a checkbox indicates whether the input is checked (true), unchecked
> (false), or represents a group of elements that have a mixture of checked and unchecked values
> (mixed). Many checkboxes do not use the mixed value, and thus are effectively boolean checkboxes.

**[ARIA12]** §5.4, `radio role` — same placement:

> | Required States and Properties: | aria-checked |

with `Supported States and Properties` being only `aria-posinset` and `aria-setsize`.

**Why the distinction is not pedantry.** §5.2.2, verbatim:

> States and properties specifically required for the role and subclass roles. Content authors MUST
> provide a non-empty value for required states and properties. Content authors MUST NOT use the
> value undefined for required states and properties, unless undefined is an explicitly-supported
> value of that state or property.

So on a `checkbox` or a `radio`, **omitting `aria-checked` is an author error**, not a default —
§8.6 says so in as many words: "required states and properties that are absent are an author error."
And §8.6's zero-length-string paragraph ends: "For supported states and properties, this corresponds
to the default value, but if it is a required attribute, it signals an author error, and the implicit
value for the role is used."

**But the exposed result is `false` either way**, which is why correction 4 applies here too. §9.2's
table "Fallback values for missing required attributes" is introduced, verbatim, with "If a required
WAI-ARIA attribute for a given role is missing, user agents SHOULD process the attribute as if the
values given in the following table were provided", and its relevant rows are:

> | checkbox | aria-checked | false |
> | menuitemcheckbox | aria-checked | false |
> | menuitemradio | aria-checked | false |
> | radio | aria-checked | false |
> | switch | aria-checked | false |

**So `aria-checked="false"` on a `radio` is required of the author and, to a conforming user agent,
indistinguishable from omitting it.** Emit it because §5.2.2 says to, not because it carries
information the fallback would not supply.

**The attribute's own definition**, §6.7 `aria-checked state`, verbatim:

> Indicates the current "checked" state of checkboxes, radio buttons, and other widgets. See related
> aria-pressed and aria-selected.
>
> The aria-checked attribute indicates whether the element is checked (true), unchecked (false), or
> represents a group of other elements that have a mixture of checked and unchecked values (mixed).
> Most inputs only support values of true and false, but the mixed value is supported by certain
> tri-state inputs such as a checkbox or menuitemcheckbox.
>
> The mixed value is not supported on radio, menuitemradio, switch or any element that inherits from
> these, and user agents MUST treat a mixed value as equivalent to false for those roles.

`Value: tristate`. Values table, verbatim:

> | false | The element supports being checked but is not currently checked. |
> | mixed | Indicates a mixed mode value for a tri-state checkbox or menuitemcheckbox. |
> | true | The element is checked. |
> | undefined (default) | The element does not support being checked. |

**The complete role list for `aria-checked`**, from its characteristics table:

| Characteristic | Roles |
|---|---|
| `Used in Roles` | `checkbox`, `menuitemcheckbox`, `option`, `radio`, `switch` |
| `Inherits into Roles` | `menuitemradio`, `switch`, `treeitem` |

(`switch` appears in both rows, as the spec prints it. §6.2.3 defines `Inherits into Roles` as
"Advisory information about roles that inherit the state or property from an ancestor role", and
§5.2.4 says inheritance is "from superclass roles in the Roles Model, not from ancestor elements in
the DOM tree" — so **inheriting roles support the attribute just as fully**: "The set of supported
states and properties combined with inherited states and properties forms the full set of states and
properties supported by the role.")

**Note `option` in that list.** An `option` may carry **both** `aria-selected` (required) and
`aria-checked` (supported) — its Supported row is `aria-checked`, `aria-posinset`, `aria-setsize`.

**`mixed` on a `radio` is not an error but is not honoured either** — the quoted sentence makes user
agents treat it as `false`.

## 4. Finding — `option`, `tab` and `row` take `aria-selected`. **PARTLY: on `option` it is *Required*, and the full role list is seven, not three.**

**[ARIA12]** §6.7, `aria-selected state`, characteristics table:

| Characteristic | Roles |
|---|---|
| `Used in Roles` | `gridcell`, `option`, `row`, `tab` |
| `Inherits into Roles` | `columnheader`, `rowheader`, `treeitem` |

`Value: true/false/undefined`. **That is the complete enumeration the claim asked for: four roles use
it directly, three inherit it — seven in all.** Spot-checked against the role definitions:
`treeitem`'s own characteristics table lists `aria-selected (state) (required)` among its Inherited
States and Properties, i.e. **required there**, alongside an inherited `aria-checked (state)`.

**[ARIA13-WD]** has the **same seven roles**, unchanged.

The values table, verbatim — note it is `true/false/undefined`, **not** `tristate`, so there is no
`mixed`:

> | false | The selectable element is not selected. |
> | true | The selectable element is selected. |
> | undefined (default) | The element is not selectable. |

**Per role, which the claim flattens:**

- **`option` — Required, not Supported.** `| Required States and Properties: | aria-selected |`, with
  Supported being `aria-checked`, `aria-posinset`, `aria-setsize`. Its prose, verbatim: "Elements
  with the role option have an implicit aria-selected value of false." and its table says
  `| Implicit Value for Role: | Default for aria-selected is false. |`.
- **`tab` — Supported.** Its Supported row: `aria-disabled`, `aria-expanded`, `aria-haspopup`,
  `aria-posinset`, `aria-selected`, `aria-setsize`. It **also** carries
  `| Implicit Value for Role: | Default for aria-selected is false. |`.
- **`row` — Supported, and the only one of the three with no implicit value.** Its Supported row:
  `aria-colindex`, `aria-expanded`, `aria-level`, `aria-posinset`, `aria-rowindex`, `aria-setsize`,
  `aria-selected`. Its characteristics table has **no `Implicit Value for Role` row** (checked: it
  ends Superclass Role, Base Concept, Required Context Role, Required Owned Elements, Supported
  States and Properties, Inherited States and Properties, Name From). **So on a `row`, absence means
  `undefined` = "The element is not selectable", and `aria-selected="false"` says something absence
  does not.**

**`tab`'s prose is the one place the spec asks for an explicit `false`**, verbatim:

> In either case, authors SHOULD ensure that a selected tab has its aria-selected attribute set to
> true, that inactive tab elements have their aria-selected attribute set to false, and that the
> currently selected tab provides a visual indication that it is selected. In the absence of an
> aria-selected attribute on the current tab, user agents SHOULD indicate to assistive technologies
> through the platform accessibility API that the currently focused tab is selected.

and the attribute's own prose explains what that buys, verbatim:

> Any explicit assignment of aria-selected takes precedence over the implicit selection based on
> focus. If no DOM element in the widget is explicitly marked as selected, assistive technologies MAY
> convey implicit selection which follows the keyboard focus of the managed focus widget. If any DOM
> element in the widget is explicitly marked as selected, the user agent MUST NOT convey implicit
> selection for the widget.

**So: on `tab`, emitting `false` is not redundant with the implicit default even though both resolve
to "not selected" — it switches off selection-follows-focus for the whole widget.** That is the
defensible reason to emit it, and it is a different reason from the one claim 2 offers.
**[ARIA13-WD]** states the same idea as a UA requirement, non-normatively: "The option, tab, and
treeitem roles permit user agents to provide an implicit value for aria-selected when specified
conditions are met. User agents MUST NOT provide an implicit value for aria-selected in any other
circumstance."

Also, for multi-select: "Multiple-selection containers. Authors SHOULD ensure that any selectable
descendant of a container in which the aria-multiselectable attribute is true specifies a value of
either true or false for the aria-selected attribute."

## 5. Finding — `link` does not support `aria-selected`, and `aria-current` is the right attribute there. **CONFIRMED — but the correct ground is §8.6, not "invalid".**

**[ARIA12]** §5.4, `link role`, `Supported States and Properties` — **three entries, and
`aria-selected` is not among them**:

> aria-disabled
> aria-expanded
> aria-haspopup

Its `Inherited States and Properties` row is the global set (finding 9) and includes
`aria-current (state)`. **`link` has no `Prohibited States and Properties` row** — see correction 2:
`aria-selected` on a `link` is *not* "prohibited" in ARIA's sense, and calling it that mis-cites the
spec. What makes it wrong is §8.6, quoted in full in finding 7.

**`aria-current` is the documented answer for "this is the current page", and the spec gives the
example on a link.** §6.7, `aria-current state`, prose, verbatim:

> Indicates the element that represents the current item within a container or set of related
> elements.
>
> […]
>
> The aria-current attribute is used when an element within a set of related elements is visually
> styled to indicate it is the current item in the set. For example:
>
> A page token used to indicate a link within a set of pagination links, where the link is visually
> styled to represent the currently-displayed page.

and the spec says outright not to reach for `aria-selected` instead, verbatim:

> Authors SHOULD only mark one element in a set of elements as current with aria-current.
>
> Authors SHOULD NOT use the aria-current attribute as a substitute for aria-selected in widgets
> where aria-selected has the same meaning. For example, in a tablist, aria-selected is used on a tab
> to indicate the currently-displayed tabpanel.

Read it in the direction it is written: it bars `aria-current` **as a substitute for** `aria-selected`
where `aria-selected` has the same meaning — i.e. inside a `tablist`, use `aria-selected` on the
`tab`. It does not bar `aria-current` on a `link`, which is the case its own `page` example describes.
The accompanying Note, verbatim, has the two coexisting:

> In some use cases for widgets that support aria-selected, current and selected can have different
> meanings and can both be used within the same set of elements. For example, aria-current="page" can
> be used in a navigation tree to indicate which page is currently displayed, while
> aria-selected="true" indicates which page will be displayed if the user activates the treeitem.

**One drift to note, labelled:** **[ARIA13-WD]** rewrites the `page` bullet to drop the word *link* —
"A page token used to indicate a page within a set of pages, where the element is visually styled to
represent the current page." The generalisation is in the Working Draft's favour, not against it, but
**[ARIA12]**'s link-specific wording is the normative one to cite today.

## 6. Finding — `aria-current`'s token list, and `page`. **CONFIRMED on the token list and on `page`. PARTLY on "`false` is equivalent to absence".**

**[ARIA12]** §6.7, `aria-current state`, `Value: token`. The values table, **verbatim and complete —
seven tokens**:

> | page | Represents the current page within a set of pages. |
> | step | Represents the current step within a process. |
> | location | Represents the current location within an environment or context. |
> | date | Represents the current date within a collection of dates. |
> | time | Represents the current time within a set of times. |
> | true | Represents the current item within a set. |
> | false (default) | Does not represent the current item within a set. |

**`page` is the right token for a navigation item representing the current page** — that is the
token's definition, and the role-neutral example quoted in finding 5 is exactly the pagination /
current-page case.

**Unknown tokens do not fail closed.** Verbatim: "The aria-current attribute is a token type. Any
value not included in the list of allowed values SHOULD be treated by assistive technologies as if
the value true had been provided." So a typo'd token reads as **`true`**, not as absent — a misspelled
`"pge"` announces *current*, on every item that carries it.

**Where the claim overreaches.** The sentence that follows, verbatim, with emphasis added:

> If the attribute is **not present or its value is an empty string or undefined**, the default value
> of false applies and the aria-current state MUST NOT be exposed by user agents or assistive
> technologies.

**Three cases are named and an explicit `aria-current="false"` is not one of them.** What can be said
from **[ARIA12]** alone:

- `false` **is** a listed value, so `aria-current="false"` is **legal** — settled.
- `false` **is** the attribute's default, so an explicit `false` sets the state to the value absence
  would have produced. The *state value* is therefore the same.
- Whether the state is then **exposed** is a different question from what its value is, and the
  MUST-NOT-expose clause is written as a conditional over absence / `""` / `undefined`. **[ARIA12]**
  does not extend it to an authored `false`, and **[ARIA13-WD]** carries the identical sentence, so
  the gap is current. **Exposure is Core-AAM's subject, and Core-AAM was not read** (see "What this
  did not settle").

**So: "legal" — yes, cite this finding. "Equivalent to the attribute being absent" — do not cite this
file for that.** If a step needs it settled, the place to read is `core-aam-1.2`, not ARIA.

## 7. Finding — `button` supports neither `aria-checked` nor `aria-selected`. **CONFIRMED, and §8.6 makes it a conformance violation — but not via "prohibited".**

**Three independent statements, each quoted.**

**(a) The role's list.** §5.4, `button role`, `Supported States and Properties` is the four entries in
finding 1 — `aria-disabled`, `aria-haspopup`, `aria-expanded`, `aria-pressed`. Its Inherited row is
the global set (finding 9). **Neither `aria-checked` nor `aria-selected` appears in either.**
`button`'s characteristics table has **no `Prohibited States and Properties` row**.

**(b) The attributes' lists.** `aria-checked`'s `Used in Roles` is `checkbox`, `menuitemcheckbox`,
`option`, `radio`, `switch`; `Inherits into Roles` is `menuitemradio`, `switch`, `treeitem`.
`aria-selected`'s is `gridcell`, `option`, `row`, `tab` / `columnheader`, `rowheader`, `treeitem`.
**`button` is in none of the four lists.** §6.2.2 says what follows, verbatim:

> Advisory information about roles that use this state or property. This information is provided to
> help understand the appropriate usage of the state or property. **Use of a given state or property
> is not defined when used on roles other than those listed.**

(Emphasis added. Note the characteristic is itself labelled *advisory*, and the operative phrase is
**"not defined"** — not "invalid", not "prohibited".)

**(c) §8.6 — the clause that actually settles it, and the one to cite.** §8.6 "State and Property
Attribute Processing", verbatim, with emphasis added:

> Global states and properties are supported on any element in the host language. However, **authors
> MUST only use non-global states and properties on elements with a role supporting the state or
> property**; either defined as an explicit WAI-ARIA role, or as defined by the host language
> implicit WAI-ARIA semantic matching an appropriate WAI-ARIA role. When a role attribute is added to
> an element, the semantics and behavior of the element, including support for WAI-ARIA states and
> properties, are augmented or overridden by the role behavior. **User agents MUST ignore non-global
> states and properties used on an element without a role supporting the state or property**; either
> defined as an explicit WAI-ARIA role, or as defined by the host language WAI-ARIA semantic matching
> an appropriate WAI-ARIA role.

**So `aria-checked` or `aria-selected` on a `button` is (i) an author MUST violation and (ii) required
to be ignored by the user agent.** Both halves matter for a silent-bug hunt: it is non-conformant
*and* it does nothing, which is precisely the failure mode that never shows up in testing. The same
clause disposes of `aria-selected` on a `link` (finding 5) and of `aria-pressed` on anything that is
not a `button` (finding 1).

**The contrast with "prohibited", stated once so it is not re-derived.** §5.2.5, verbatim:

> List of states and properties that are prohibited on a role. Authors MUST NOT specify a prohibited
> state or property.

Counted over the whole of **[ARIA12]**: **11 roles carry a `Prohibited States and Properties` row.
Every one lists `aria-label` and `aria-labelledby`; exactly one adds `aria-roledescription`. Nothing
else is prohibited on any role, anywhere in ARIA 1.2.** **[ARIA13-WD]**, labelled: 17 such rows, all
of them `aria-braillelabel` + `aria-label` + `aria-labelledby` (one being `aria-braillelabel` +
`aria-brailleroledescription` + `aria-label`). **So the prohibition mechanism is about naming, and it
will never be the clause that rules out `aria-checked` on a button.**

## 8. Finding — the attribute does not depend on the parent role; **the *role* sometimes does, and `radio` and `tab` differ. PARTLY.**

**The half that is confirmed.** A role's `Required States and Properties` and `Supported States and
Properties` rows are unconditioned: §5.2.2 and §5.2.3 (quoted in findings 3 and 2) are stated for the
role, with no clause making support contingent on context, and the `Required Context Role`
characteristic is a **separate** entry in the same table. **`aria-checked` is Required on `radio` and
`aria-selected` is Supported on `tab` whatever contains the element.** §9.2 "Handling Author Errors →
States and Properties" confirms nothing validates the containment, verbatim:

> In general, user agents do not do much validation of WAI-ARIA properties. […] User agents are not
> responsible for logical validation, such as the following:
>
> […]
>
> **Elements that do not correctly observe required child / parent role relationships or that appear
> elsewhere than in their required parent.**

(Emphasis added.) And §6.7's `aria-selected` prose — "Any explicit assignment of aria-selected takes
precedence over the implicit selection based on focus" — is likewise written about the element, not
about its container.

**The spec also shows it knows how to make an attribute context-dependent when it means to**, which is
the strongest available evidence that `aria-selected`/`aria-checked` are not. §5.4, `row role`,
verbatim:

> While the row role can be used in a table, grid, or treegrid, the semantics of aria-expanded,
> aria-posinset, aria-setsize, and aria-level are only applicable to the hierarchical structure of an
> interactive tree grid. Therefore, authors MUST NOT apply aria-expanded, aria-posinset,
> aria-setsize, and aria-level to a row that descends from a table or grid, and user agents SHOULD
> NOT expose any of these four properties to assistive technologies unless the row descends from a
> treegrid.

**Four attributes named, `aria-selected` deliberately not among them**, in the characteristics table of
a role that supports all five.

**The half that is wrong — and it is asymmetric between the two cases the claim pairs.**

- **`radio`: no required context at all.** `radio`'s characteristics table has **no `Required Context
  Role` row**. Its prose is a SHOULD, verbatim: "Authors SHOULD ensure that elements with role radio
  are explicitly grouped in order to indicate which ones affect the same value. This is achieved by
  enclosing the radio elements in an element with role radiogroup. If it is not possible to make the
  radio buttons DOM children of the radiogroup, authors SHOULD use the aria-owns attribute on the
  radiogroup element to indicate the relationship to its children." **So a `radio` outside a
  `radiogroup` is a SHOULD-level shortfall, and its `aria-checked` is fully conformant.**
- **`tab`: a MUST-level required context.** `| Required Context Role: | tablist |`, and the prose,
  verbatim: "Authors MUST ensure elements with role tab are contained in, or owned by, an element
  with the role tablist." §5.2.7, verbatim: "The required context role defines the owning container
  where this role is allowed. If a role has a required context, authors MUST ensure that an element
  with the role is contained inside (or owned by) an element with the required context role."
- **`option`: the same MUST, plus an explicit warning about the consequence.** `| Required Context
  Role: | group, listbox |`, prose verbatim: "Authors MUST ensure elements with role option are
  contained in, or owned by, an element with the role listbox or group within a listbox. **Options
  not associated with a listbox might not be correctly mapped to an accessibility API.**" (Emphasis
  added — this is the spec conceding that the mapping may fail in practice, which is as close as
  ARIA 1.2 comes to making an orphaned `option`'s states unreliable.)
- **`row`: the same MUST** — `| Required Context Role: | grid, rowgroup, table, treegrid |`.

**So the precise statement is: the attribute is valid on the role regardless of context; the *role* is
non-conformant outside its required context for `tab`, `option` and `row`, and has no required context
for `radio`.** A step that puts `aria-selected` on a bare `role="tab"` fixes one bug and leaves
another. Note also §5.2.7's own escape hatch, verbatim: "An element with the appropriate implicit
WAI-ARIA semantic fulfills this requirement" — and §5.2.7 counts `aria-owns` ownership as containment.

## 9. Finding — of the four, **only `aria-current` is global.** `aria-pressed`, `aria-checked` and `aria-selected` are role-scoped. **CONFIRMED.**

**[ARIA12]** §6.5 "Global States and Properties", opening, verbatim:

> Some states and properties are applicable to all host language elements regardless of whether a
> role is applied. The following global states and properties are supported by all roles and by all
> base markup elements unless otherwise prohibited. If a role prohibits use of any global states or
> properties, those states or properties are listed as prohibited in the characteristics table
> included in the section that defines the role.

**The global list, verbatim and complete — 21 entries, with the spec's own parentheticals kept:**

> aria-atomic
> aria-busy (state)
> aria-controls
> aria-current (state)
> aria-describedby
> aria-details
> aria-disabled (state) (Global use deprecated in ARIA 1.2)
> aria-dropeffect
> aria-errormessage (Global use deprecated in ARIA 1.2)
> aria-flowto
> aria-grabbed (state)
> aria-haspopup (Global use deprecated in ARIA 1.2)
> aria-hidden (state)
> aria-invalid (state) (Global use deprecated in ARIA 1.2)
> aria-keyshortcuts
> aria-label (Except where prohibited)
> aria-labelledby (Except where prohibited)
> aria-live
> aria-owns
> aria-relevant
> aria-roledescription

**`aria-pressed`, `aria-checked` and `aria-selected` appear nowhere in that list** (searched; zero
occurrences of any of the three in §6.5). They are categorised instead under §6.6.1 "Widget
Attributes", which is a taxonomy, not a grant of scope.

Corroboration from the attribute side: `aria-current`'s characteristics table reads
`| Used in Roles: | All elements of the base markup |`, where `aria-pressed`'s reads
`| Used in Roles: | button |`. And §8.6's first sentence is the operative consequence: "Global states
and properties are supported on any element in the host language."

**Two things to carry out of this list, both in scope:**

- **`aria-current` needs no role.** It is conformant on a plain `<div>`, on an `<a>`, on anything —
  including elements with no `role` at all. It is the only one of the four that is.
- **Four global attributes are marked "Global use deprecated in ARIA 1.2"** — `aria-disabled`,
  `aria-errormessage`, `aria-haspopup`, `aria-invalid`. The role tables spell the same thing per role
  as "(deprecated on this role in ARIA 1.2)". `aria-disabled` is *not* deprecated on `button`,
  `link`, `tab` or `option`, where it is listed as Supported; it *is* marked deprecated on the roles
  that only inherit it. This is adjacent to the nine claims rather than in them, and is recorded
  because the same tables were read to answer them.

---

## What this reading did **not** settle

So the next session does not over-read it:

1. **Exposure, as distinct from support — the one real gap.** **Core Accessibility API Mappings 1.2
   was not read.** Every "is this announced / is it exposed to the platform API" question belongs
   there, including, specifically: **whether an explicitly authored `aria-current="false"` is exposed**
   (finding 6), and what a user agent does with `aria-selected="false"` on an `option` or `tab` whose
   implicit value was already `false` (finding 4). ARIA's §5.2.3 ("User agents MUST map all supported
   states and properties for the role to an accessibility API. If the state or property is undefined
   and it has a default value for the role, user agents SHOULD expose the default value.") points at
   Core-AAM and does not substitute for it.
2. **Nothing was observed.** No browser, no screen reader, no react-native-web (limitation 5). §8.6's
   "User agents MUST ignore" is a requirement; this file does not report that any shipping engine
   meets it, and a wrong attribute could still be exposed by a non-conforming engine.
3. **What react-native-web does with any of these props is not a question about ARIA**, and nothing
   here addresses it. Which prop name RNW accepts, whether it drops an unknown one silently, and
   whether it can emit `""` rather than omitting an attribute are all RNW questions. **Finding 1's
   zero-length-string rule is the only place the spec touches that surface, and it touches it from
   the HTML side.**
4. **`switch`, `menuitemcheckbox`, `menuitemradio`, `gridcell`, `columnheader` and `rowheader` were
   read only through the attribute tables** (`treeitem` was additionally spot-checked), not through
   each role's full characteristics table. The seven-role enumeration in finding 4 and the eight-role
   one in finding 3 are the spec's own `Used in Roles` / `Inherits into Roles` rows, which §6.2.2 and
   §6.2.3 both label **advisory**. If a step needs one of those roles specifically, read its own §5.4
   table.
5. **HTML's own mapping was not read.** [HTML-AAM] and HTML's implicit-ARIA-semantics table are what
   say whether, e.g., a native `<button>` already has `role=button` or an `<a href>` already has
   `role=link`. ARIA §8.6 says an implicit semantic counts ("Elements that have implicit WAI-ARIA
   semantics support the full set of WAI-ARIA states and properties supported by the corresponding
   role. Therefore, authors MAY omit the role when setting states and properties."), but **which
   elements have which implicit semantics is HTML's subject, not ARIA's**, and was not checked.
6. **ARIA 1.3 is a Working Draft and nothing here depends on it.** It was consulted on four points
   only — `button`'s supported list, `aria-current`'s conditional sentence, `aria-selected`'s role
   list, and the prohibited-attribute census — and agreed with 1.2 on all four. **It has no normative
   standing**, its own status section lists features still being added, and a future draft may change
   any of this. Do not cite **[ARIA13-WD]** in a source comment for anything 1.2 already states.
7. **The errata add nothing, and that is itself worth recording.** **[ARIA12]**'s masthead says
   "Errata exists." and links a page which, as of its own `Last modified: $Date: 2023/05/24 15:07:30
   $`, states for all four of its sections: "No substantive errata at present." / "No editorial
   errata at present." **So there are no published corrections to ARIA 1.2 or Core-AAM 1.2**, and the
   masthead's wording is misleading rather than informative. Note the errata page predates the
   Recommendation it corrects by 13 days, so it has not been revisited since publication.
