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

---

# Second reading, **2026-11-30** — does `role="button"` keep its descendant content out of the accessibility tree?

Read for **plan 78 / `prd/64`**, which needs to know whether the decorative content inside a Library
row's `<button>` — a "New season!" text badge and a progress-bar subtree of empty `<div>`s — is
exposed to a screen reader at all, given an `aria-label` on the button that already states
everything the row says. If `button` is children-presentational **and** that is an exposure
guarantee, `aria-hidden` on the badge changes nothing a user can perceive and the step's
justification is consistency rather than a fix.

**This read closes exactly the gap the header above names.** That header lists, under "Not read,
deliberately — and one of these is a real limit", this item: "**Core Accessibility API Mappings
1.2** (`core-aam-1.2`), which is where "is this state *exposed* to the platform accessibility API"
is actually specified". Core-AAM 1.2 has now been read in full, **and the parenthetical in that
sentence turns out to be false for this question**: Core-AAM 1.2 contains the string
"presentational" **zero times** and has no "Excluding Elements from the Accessibility Tree" section
at all. The rule moved into **[ARIA12] §7.1** — the file above had the authority in its hands the
whole time and looked past it. For `aria-current="false"`, by contrast, the header's expectation was
right, and finding 13 below settles what finding 6 left open.

## Answers first

1. **`button`'s `Children Presentational` value is `True`** ([ARIA12] §5.4), and the spec's own
   definition of that characteristic (§5.2.9) is a **SHOULD NOT**, not a MUST NOT. → finding 10.
2. **Core-AAM 1.2 does not map "children presentational" at all.** The exclusion rule is
   [ARIA12] §7.1, and in the *Recommendation*-track mapping spec it is [CORE-AAM11] §5.1.1 — both
   **SHOULD NOT**, and **both end "However, the text content of any excluded descendants is
   included."** So the answer is neither "MUST exclude from the platform API" nor "merely prune the
   name": it is *SHOULD NOT* expose the descendant **elements**, while their **text is kept**.
   → findings 11, 12.
3. **`aria-label` changes the name, not the exposure.** [ACCNAME11] owns the answer and [ARIA12]
   defers to it outright; its algorithm is MUST-level and reaches `aria-label` (step 2C) before name
   from content (step 2F), so the badge text does not contribute to the *name*. **Nothing in either
   accname document mentions children-presentational**, so an `aria-label` does nothing to descendant
   exposure. → finding 12.
4. **Yes — three explicit exceptions, and the first two turn on interactivity.** [ARIA12]'s
   *Presentational Roles Conflict Resolution*, which §7.1 incorporates by reference, carries three
   MUST-level exceptions; the third is **"If an element has global WAI-ARIA states or properties"**,
   which `aria-hidden` is. → finding 14.

**So the bottom line is: not a guarantee.** "Children Presentational: True" is a SHOULD NOT about
descendant *elements* that expressly preserves their *text content*, so the specifications do **not**
say the badge's text is unreachable. → finding 15.

- **Sources, all fetched and read in full:**
  1. https://www.w3.org/TR/wai-aria-1.2/ — **Accessible Rich Internet Applications (WAI-ARIA) 1.2**,
     the current W3C Recommendation. **Normative.** Cited as **[ARIA12]**, with the spec's own
     section numbers, exactly as the first reading does. **Re-fetched for this reading**: 1,410,696 B,
     identical in size to the 2026-11-23 fetch, same `last-modified`.
  2. https://www.w3.org/TR/core-aam-1.2/ — **Core Accessibility API Mappings 1.2**. New here, cited
     as **[CORE-AAM12]**. **Its own normative sections are normative, but the document is a Candidate
     Recommendation Draft and says so (quoted below), so it is not a Recommendation and every claim
     drawn from it is labelled inline.**
  3. https://www.w3.org/TR/core-aam-1.1/ — **Core Accessibility API Mappings 1.1**, the current
     **W3C Recommendation** on the Core-AAM track (1.2's own masthead points at it as "Latest
     Recommendation"). Cited as **[CORE-AAM11]**. **Read because 1.2 is not a Recommendation and this
     is**, and because it turned out to carry the rule 1.2 dropped.
  4. https://www.w3.org/TR/accname/ — resolves to **Accessible Name and Description Computation 1.1**,
     a **W3C Recommendation**. Cited as **[ACCNAME11]**. **Normative**, and it is what [ARIA12]
     §5.2.8.1 defers to.
  5. https://www.w3.org/TR/accname-1.2/ — **Accessible Name and Description Computation 1.2**, W3C
     **Working Draft**. **Non-normative; no standing.** Cited as **[ACCNAME12-WD]** and **every claim
     from it is labelled inline**, on the same footing the first reading gives **[ARIA13-WD]**. Read
     because [ARIA12] §5.2.8 cites `[ACCNAME-1.2]` by name — see finding 12's note on that.
- **Not read, deliberately:** the **ARIA Authoring Practices Guide** (non-normative author guidance;
  no claim here rests on it), **[HTML-AAM]** (what makes a native `<button>` have `role=button` is
  still HTML's subject, as the first reading's silence 5 says), and the **errata page** — the first
  reading established it records "No substantive errata at present." for all four of its sections,
  including Core-AAM, and that is cited rather than re-fetched, which is this directory's own rule.
- **Read:** 2026-11-30
- **Each source's own stated version, status and date, verbatim:**
  - **[ARIA12]** masthead: `W3C Recommendation 06 June 2023`, `This version:
    https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/`. HTTP `last-modified: Thu, 01 Jun 2023
    16:15:37 GMT`. Unchanged from the first reading's record.
  - **[CORE-AAM12]** masthead: `W3C Candidate Recommendation Draft 05 November 2026`, `This version:
    https://www.w3.org/TR/2026/CRD-core-aam-1.2-20261105/`, `Latest published version:
    https://www.w3.org/TR/core-aam-1.2/`, `Latest Recommendation: https://www.w3.org/TR/core-aam-1.1/`,
    `Copyright © 2014-2026`. HTTP `last-modified: Thu, 05 Nov 2026 20:21:37 GMT` — **the same day the
    masthead states**, unlike [ARIA12]. **Status of This Document**, verbatim, the three sentences that
    decide how far it can be cited: "Living specification — This document is maintained as a living
    specification. For the latest normative version, visit Core Accessibility API Mappings." /
    "Publication as a Candidate Recommendation does not imply endorsement by W3C and its Members." /
    "This is a draft document and may be updated, replaced, or obsoleted by other documents at any
    time. **It is inappropriate to cite this document as other than a work in progress.**" (Emphasis
    added.) It is governed by the `18 August 2025 W3C Process Document`.
  - **[CORE-AAM11]** masthead: `W3C Recommendation 14 December 2017`, `This version:
    https://www.w3.org/TR/2017/REC-core-aam-1.1-20171214/`. HTTP `last-modified: Mon, 24 Jul 2023
    06:17:52 GMT`, i.e. **five and a half years after** the publication date the page states;
    reported as read, not reconciled (the same discrepancy shape the first reading recorded for
    [ARIA12], in the other direction and far larger).
  - **[ACCNAME11]** masthead: `W3C Recommendation`, `18 December 2018`, `This version:
    https://www.w3.org/TR/2018/REC-accname-1.1-20181218/`. HTTP `last-modified: Mon, 24 Jul 2023
    06:18:24 GMT`. **Note the URL/title mismatch worth not tripping over**: `https://www.w3.org/TR/accname/`
    is the "latest Recommendation" alias and serves **1.1**, not 1.2.
  - **[ACCNAME12-WD]** masthead: `W3C Working Draft 04 November 2026`, `This version:
    https://www.w3.org/TR/2026/WD-accname-1.2-20261104/`, `Latest Recommendation:
    https://www.w3.org/TR/accname/`. HTTP `last-modified: Wed, 04 Nov 2026 18:20:58 GMT`.

**How it was read, and its limitations.** Same method as the first reading, deliberately, so the two
halves of this file are comparable.

1. **Five `curl` fetches, five distinct documents, no redirects followed.** Byte sizes as served:
   **[ARIA12]** 1,410,696 B, **[CORE-AAM12]** 815,705 B, **[CORE-AAM11]** 495,455 B,
   **[ACCNAME11]** 101,144 B, **[ACCNAME12-WD]** 128,725 B. **No `WebFetch` summarisation was used
   and no model-written paraphrase was carried forward** — every page was de-tagged locally and read
   as text (**[CORE-AAM12]** 187,267 B of text, **[CORE-AAM11]** 180,999 B, **[ACCNAME11]** 37,719 B,
   **[ACCNAME12-WD]** 34,065 B).
2. **Quotation is byte-exact**, from those de-tagged bytes. Emphasis inside a quote is added here and
   said to be added.
3. **Every RFC-2119 strength below was verified in the raw HTML, not inferred from capitalisation.**
   [ARIA12] §3 states the convention verbatim: "RFC-2119 keywords are formatted in uppercase and
   contained in an element with `class="rfc2119"`. When the keywords shown above are used, but do not
   share this format, they do not convey formal information in the RFC 2119 sense, and are merely
   explanatory, i.e., informative." So each keyword quoted below was checked to actually carry
   `<em class="rfc2119">`. **This is the one methodological addition to the first reading, and it is
   what question 2 turns on** — a SHOULD NOT that was merely prose would not bind at all.
4. **Every "the spec is silent" claim came from a search over the whole downloaded file**, and the
   searched term and its hit count are named at the point they matter.
5. **Nothing was run in a browser, and no screen reader was used — and for this question that
   limitation is the answer's shape, not a footnote.** The whole of finding 15 is that the specs leave
   the outcome to implementations; **which means this file cannot tell you what NVDA, VoiceOver or
   TalkBack announces**, and no amount of further spec reading would. **react-native-web was not read
   either**, so what markup the Library row actually emits is still an unverified premise here.

## 10. Finding — `button`'s `Children Presentational` value is `True`, and the characteristic's own definition is a **SHOULD NOT**. **CONFIRMED on the value; the strength is weaker than the question assumes.**

**[ARIA12]** §5.4, `button role`, Characteristics table — the last row, verbatim as the table prints
it:

> | Children Presentational: |
> | True |

For completeness, since the same table answers the adjacent question: its `Name From:` row is

> | Name From: |
> | contents |
> | author |

and `Accessible Name Required: True`. So `button` takes its name **either** from content **or** from
the author, with the author winning (finding 12) — which is exactly why the badge text and the
`aria-label` are in competition at all.

**The spec's own definition of the characteristic** is **[ARIA12]** §5.2.9 "Presentational Children",
quoted here **complete** — it is three lines long:

> Values
>
> Boolean (true | false)
>
> The DOM descendants are presentational. User agents SHOULD NOT expose descendants of this element
> through the platform accessibility API. If user agents do not hide the descendant nodes, some
> information may be read twice.

**Three things to take from those three lines, each load-bearing for plan 78:**

- **`SHOULD NOT`, verified as RFC-2119.** The raw markup is `<em class="rfc2119">SHOULD NOT</em>`, so
  it is a genuine BCP-14 SHOULD NOT and not explanatory prose. **A SHOULD NOT is not a guarantee**:
  BCP 14 permits a conforming implementation to do the thing anyway in particular circumstances with
  the full implications understood. **So "button is children-presentational" licenses an expectation,
  not a promise.**
- **"descendants of this element", not "the content of this element".** The object of the SHOULD NOT
  is the descendant **element** nodes. §5.2.9 says nothing at all about text, and §7.1 (finding 11)
  is where that gap is filled — in the opposite direction from the one the plan hopes for.
- **The spec states the *purpose* as avoiding duplication**: "some information may be read twice."
  That is the rationale for the characteristic existing, and it is non-normative framing ("may"), but
  it is worth noting that the harm the spec is managing here **is exactly the harm plan 78 is
  managing** — a badge announced once as part of the label and again as content.

## 11. Finding — Core-AAM 1.2 does **not** map "children presentational". The rule is [ARIA12] §7.1, at **SHOULD NOT**, and it **expressly keeps the text content**. **This is the answer to question 2, and it contradicts the question's premise that Core-AAM is where to look.**

**(a) Core-AAM 1.2's silence, measured.** Searched over the whole de-tagged **[CORE-AAM12]**
(187,267 B):

| Search term | Occurrences in [CORE-AAM12] |
|---|---|
| `presentational` (any case) | **0** |
| `children presentational` | **0** |
| `Excluding` | **0** |
| `Including Elements` | 8 — **all of them the cross-reference quoted below** |

**[CORE-AAM12] has no "Excluding Elements from the Accessibility Tree" section.** Its only treatment
of presentational roles at all is a referral, §3.5.1 "General rules", verbatim:

> When an explicit or inherited role of none or presentation is applied to an element, the user agent
> MUST implement the rules for the none or the presentation role defined in Accessible Rich Internet
> Applications (WAI-ARIA) 1.2 [WAI-ARIA-1.2]].

(The doubled `]]` is the page's own typo, kept.) **That MUST is about the `none`/`presentation`
*role*, not about the children-presentational *characteristic*** — a role nothing in a Library row
carries. And its eight `Including Elements` hits are all the per-platform cell note on the
`aria-hidden` mappings, verbatim: "See also: Including Elements in the Accessibility Tree in the
WAI-ARIA specification".

**For the question as asked, the honest answer is therefore: [CORE-AAM12] does not map this at all —
neither as an exclusion from the platform API nor as a pruning of the name.** It is a role- and
state-mapping document; **[CORE-AAM12]** §3.4.3.7 "button with default values for aria-pressed and
aria-haspopup" is the whole of what it says about a plain button, and it is four platform rows
(`Role: ROLE_SYSTEM_PUSHBUTTON` / `Control Type: Button` / `Role: ROLE_PUSH_BUTTON` /
`AXRole: AXButton`, plus `android.widget.Button`) with **not one word about descendants**.

**(b) Where the rule actually is: [ARIA12] §7.1 "Excluding Elements from the Accessibility Tree".**
The section has **two lists with different strengths**, and the distinction is the finding. The first,
verbatim (RFC-2119 markup verified):

> The following elements are not exposed via the accessibility API and user agents MUST NOT include
> them in the accessibility tree:
>
> Elements, including their descendent elements, that have host language semantics specifying that the
> element is not displayed, such as CSS display:none, visibility:hidden, or the HTML hidden attribute.
>
> Elements with none or presentation as the first role in the role attribute. However, their exclusion
> is conditional. In addition, the element's descendants and text content are generally included.
> These exceptions and conditions are documented in the presentation (role) section.

The second, verbatim — **and this is where children-presentational lives**:

> If not already excluded from the accessibility tree per the above rules, user agents SHOULD NOT
> include the following elements in the accessibility tree:
>
> Elements, including their descendants, that have aria-hidden set to true. In other words,
> aria-hidden="true" on a parent overrides aria-hidden="false" on descendants.
>
> Any descendants of elements that have the characteristic "Children Presentational: True" unless the
> descendant is not allowed to be presentational because it meets one of the conditions for exception
> described in Presentational Roles Conflict Resolution. **However, the text content of any excluded
> descendants is included.**

(Emphasis added on the last sentence. `SHOULD NOT` verified as `<em class="rfc2119">SHOULD NOT</em>`;
the first list's `MUST NOT` likewise.) The section then lists the roles that carry the characteristic
— **14 of them in [ARIA12]**: `button`, `checkbox`, `img`, `menuitemcheckbox`, `menuitemradio`,
`meter`, `option`, `progressbar`, `radio`, `scrollbar`, `separator`, `slider`, `switch`, `tab`.

**Note what else that SHOULD-NOT list contains: `aria-hidden="true"`.** In [ARIA12] §7.1,
**`aria-hidden="true"` and children-presentational carry the *identical* RFC-2119 strength** — both
are bullets of the same SHOULD NOT sentence. So on the specifications alone, `aria-hidden` on the
badge is **not a stronger instrument** than the characteristic the button already has. The one
asymmetry is in the other direction: the `aria-hidden` bullet says "including their descendants" and
says nothing about preserving text, where the children-presentational bullet expressly preserves it.

**(c) And the Recommendation-track mapping spec *does* carry the rule — identically.**
**[CORE-AAM11]** §5.1.1 "Excluding Elements from the Accessibility Tree" has the same two-list
structure and the same bullet, verbatim:

> If not already excluded from the accessibility tree per the above rules, user agents SHOULD NOT
> include the following elements in the accessibility tree:
>
> Elements, including their descendants, that have a WAI-ARIA global attribute of aria-hidden="true".
> In other words, aria-hidden="true" on a parent overrides aria-hidden="false" on descendants.
>
> Any descendants of elements that have the characteristic "Children Presentational: True" unless the
> descendant is not allowed to be presentational because it meets one of the conditions for exception
> described in Presentational Roles Conflict Resolution in Accessible Rich Internet Applications
> (WAI-ARIA) 1.1 [wai-aria-1.1]. However, the text content of any excluded descendants is included.

**So the SHOULD NOT and the text-content carve-out are stable across a Recommendation
([CORE-AAM11], 2017), a Recommendation ([ARIA12], 2023) and a CR Draft ([CORE-AAM12], 2026) — the
answer does not depend on which document's standing you accept.** Its 1.1 role list is also 14,
differing only in membership (`math` present, `meter` absent).

**(d) The one place [CORE-AAM11] goes further than [ARIA12], and it goes the wrong way for the plan.**
[CORE-AAM11] §5.1.2 "Including Elements in the Accessibility Tree" opens with a MUST and its **first**
bullet is one [ARIA12] §7.2 dropped entirely, verbatim:

> If not already excluded from the accessibility tree per the rules above in Excluding Elements in the
> Accessibility Tree, user agents MUST provide an accessible object in the accessibility tree for DOM
> elements that meet any of the following criteria:
>
> Text nodes

**A text node is not an "element", so the children-presentational bullet — which excludes
"descendants of elements" — does not reach it**, and §5.1.2's MUST then requires an accessible object
for it. **Read together with "the text content of any excluded descendants is included", the
Recommendation's position is that the badge's text node is in the tree.** What is pruned is the
`<div>`/`<span>` wrapper around it, not the words.

## 12. Finding — `aria-label` changes the **name**, not the **exposure**, and [ACCNAME11] owns that answer. **CONFIRMED, at MUST strength, and the two specs do not disagree — [ARIA12] defers outright.**

**Which spec owns it, stated by [ARIA12] itself.** §5.2.8.1 "Name Computation" is one sentence,
verbatim: "Name Computation is defined in the Accessible Name and Description specification." §5.2.8.3
likewise. And §5.2.8's definition of the `Name From` characteristic says where precedence is decided,
verbatim:

> author: name comes from values provided by the author in explicit markup features such as the
> aria-label attribute, the aria-labelledby attribute, or the host language labeling mechanism, such
> as the alt or title attributes in HTML, with HTML title attribute having the lowest precedence for
> specifying a text alternative.
>
> contents: name comes from the text value of the element node. Although this may be allowed in
> addition to "author" in some roles, **this is used in content only if higher priority "author"
> features are not provided. Priority is defined by the accessible name and description computation
> algorithm [ACCNAME-1.2].**

(Emphasis added.) **So: accname owns it, and [ARIA12] already tells you the answer's direction.**

**[ACCNAME11]** makes the algorithm normative in one sentence, §4.2 "Name Computation", verbatim:
"User agents MUST compute an accessible name using the rules outlined below in the section titled
Accessible Name and Description Computation." Its algorithm then reaches `aria-label` at **step 2C**,
verbatim:

> Otherwise, if computing a name, and if the current node has an aria-label attribute whose value is
> not the empty string, nor, when trimmed of white space, is not the empty string:
>
> If traversal of the current node is due to recursion and the current node is an embedded control as
> defined in step 2E, ignore aria-label and skip to rule 2E.
>
> Otherwise, return the value of aria-label.

and name-from-content only at **step 2F**, which begins "**Otherwise**, if the current node's role
allows name from content, …". **Steps 2A–2I are a single `Otherwise` chain** (the step ids
`step2A`…`step2I` are in the document's own markup), so **2C returning means 2F is never reached for
the root node.** For a non-recursive, non-embedded-control root — which a Library row's button is —
**a non-empty `aria-label` is the accessible name and the content is not traversed to build it.**

**The limit of that, and it is the whole of question 3.** **Searched over the whole of
[ACCNAME11]: the word "presentational" occurs once**, and it is about `role="presentation"` on the
*current* node in step 2D, not about descendants:

> Otherwise, if the current node's native markup provides an attribute (e.g. title) or element (e.g.
> HTML label) that defines a text alternative, return that alternative in the form of a flat string as
> defined by the host language, unless the element is marked as presentational (role="presentation" or
> role="none").

**"Children presentational" appears zero times in [ACCNAME11].** So **`aria-label` is not a mechanism
that removes anything from the accessibility tree** — it decides what string the button's Name
property holds, and nothing else. **Exposure stays [ARIA12] §7.1's subject, at SHOULD NOT (finding
11), with or without the label.**

**[ACCNAME12-WD], labelled and non-normative:** same MUST ("User agents MUST compute an accessible
name using the rules outlined below in the section titled Text Equivalent Computation", §4.1), same
precedence (its `aria-label` step tightens the wording to "whose value is not undefined, not the empty
string, nor, when trimmed of whitespace, is not the empty string"), and **also zero occurrences of
"children presentational"**. So the Working Draft does not change the answer.

**One citation hazard worth writing down, since it will recur.** **[ARIA12] — a Recommendation —
normatively references `[ACCNAME-1.2]`, which is a Working Draft**, and `https://www.w3.org/TR/accname/`
serves **1.1**, a Recommendation. **A source comment citing "the accname spec" is ambiguous between a
Recommendation and a Working Draft.** Cite **[ACCNAME11]** for anything both state, exactly as the
first reading's rule for **[ARIA13-WD]**.

## 13. Finding — **bonus, and it closes finding 6.** [CORE-AAM12] and [CORE-AAM11] both map `aria-current` "false **or** undefined" to "Not mapped\*", and define that asterisk as *equivalent to absence*. **Finding 6's open half is now SETTLED, at Recommendation strength.**

Finding 6 above ends: "**'Legal' — yes, cite this finding. 'Equivalent to the attribute being absent'
— do not cite this file for that.** If a step needs it settled, the place to read is `core-aam-1.2`,
not ARIA." **It was read, and it settles it.**

**[CORE-AAM12]** §3.5.3.23 is titled, in the spec's own words, **"aria-current is false or
undefined"** — the two cases in one entry — and its mapping row is, verbatim, for all four specified
platforms (MSAA + IAccessible2, UIA, ATK/AT-SPI, AX API):

> Not mapped*

with `Android` given as `TBD`. **[CORE-AAM11]** §5.5.2's table carries the **identical** row, same
four `Not mapped*` cells, under the identical heading text — **so this is the W3C Recommendation's
position, not only the CR Draft's.**

**What the asterisk means, [CORE-AAM12] §3.5.3.1 "Not Mapped", verbatim and complete on the point:**

> There are a number of occurrences in the table where a given state or property is declared "Not
> mapped". In some cases, this occurs for the default value of the state/property, and is equivalent
> to its absence. User agents might find it quicker to map the value than check to see if it is the
> default. For computational efficiency, user agents MAY expose the state or property value if doing
> so is equivalent to not mapping it. These cases are marked with an asterisk.
>
> In other cases, it is mandatory that the state/property not be mapped, since exposing it implies a
> related affordance. An example is aria-grabbed. Its absence not only indicates that the accessible
> object is not grabbed, but further defines it as not grab-able. These cases are marked as "Not
> mapped" without an asterisk.

**[CORE-AAM11]** §5.5.2.1 carries that paragraph **word for word**.

**So, precisely:** an explicitly authored `aria-current="false"` is grouped **by the mapping table's
own heading** with `undefined`, is mapped to nothing on every platform the specs cover, and the
asterisk's own definition calls that case "the default value of the state/property, and is equivalent
to its absence". **The one residue is that the asterisk is a MAY**: a user agent may expose the value
anyway "if doing so is equivalent to not mapping it" — a permission conditioned on the result being
indistinguishable, which is not a hole. **Finding 6 may now be cited for "equivalent to absence",
pointing here.** [ARIA12]'s own sentence (which names only absent / `""` / `undefined`) is not
contradicted; it simply was not the whole authority.

## 14. Finding — **three MUST-level exceptions, and interactivity is the first of them.** **CONFIRMED, and the third exception is one AnimeTracker can trip.**

§7.1's children-presentational bullet (finding 11) excludes a descendant "unless the descendant is not
allowed to be presentational because it meets one of the conditions for exception described in
**Presentational Roles Conflict Resolution**" — a named subsection of **[ARIA12]** §5.4's
`presentation role`. Quoted complete, verbatim, RFC-2119 markup verified on all four keywords:

> There are a number of ways presentational role conflicts are resolved.
>
> User agents MUST NOT expose elements having explicit or inherited presentational role in the
> accessibility tree, with these exceptions:
>
> If an element is focusable, or otherwise interactive, user agents MUST ignore the presentation role
> and expose the element with its implicit role, in order to ensure that the element is operable.
>
> If a required owned element has an explicit non-presentational role, user agents MUST ignore an
> inherited presentational role and expose the element with its explicit role. If the action of
> exposing the explicit role causes the accessibility tree to be malformed, the expected results are
> undefined.
>
> If an element has global WAI-ARIA states or properties, user agents MUST ignore the presentation
> role and expose the element with its implicit role. However, if an element has only non-global,
> role-specific WAI-ARIA states or properties, the element MUST NOT be exposed unless the
> presentational role is inherited and an explicit non-presentational role is applied.

**For AnimeTracker's case, three consequences:**

- **Exception 1 does not fire, which is the good news the plan wanted.** The rows contain only
  non-interactive decoration — a text badge and empty `<div>`s. Nothing inside is focusable or
  interactive, so the exception that would pull descendants back in at MUST strength is not met.
  **(That is a statement about the markup, which this reading did not inspect; it is the plan's
  premise, not a finding here.)**
- **Exception 3 is the one to be careful of, and `aria-hidden` is a global state.** The first
  reading's finding 9 lists `aria-hidden (state)` among [ARIA12] §6.5's 21 **global** states and
  properties. Read literally, exception 3 says a descendant carrying a global ARIA attribute MUST be
  exposed with its implicit role — **so adding `aria-hidden="true"` to the badge adds a global
  attribute to a descendant the characteristic was otherwise excluding.** [ARIA12] §7.2 says the same
  thing from the other side, verbatim: "user agents MUST provide an accessible object in the
  accessibility tree for DOM elements that meet any of the following criteria: … Elements that have an
  explicit role or a global WAI-ARIA attribute **and do not have aria-hidden set to true**." (Emphasis
  added.) **That trailing qualifier is what resolves it for `aria-hidden` specifically** — §7.2
  carves `aria-hidden="true"` out of its own MUST, and §7.2 is in any case gated on §7.1 ("If not
  excluded from or marked as hidden in the accessibility tree per the rules above"). **Conflict
  Resolution carries no equivalent qualifier.** This reading does not resolve the tension; see "What
  this did not settle".
- **The interaction is not symmetric, so `aria-hidden` is not a no-op in the exposure graph even if
  it is one in what a user hears.** It strengthens the case for excluding the wrapper element (the
  §7.1 `aria-hidden` bullet says "including their descendants", with no text-content carve-out) while
  arguably satisfying exception 3's trigger. **Both of those are statements about elements; neither
  is a statement about what gets announced.**

**One author-side MUST that bears directly on the step, and it is satisfied here.** **[ARIA12]**
§6.7, `aria-hidden state`, verbatim:

> Authors MAY, with caution, use aria-hidden to hide visibly rendered content from assistive
> technologies only if the act of hiding this content is intended to improve the experience for users
> of assistive technologies by removing redundant or extraneous content. Authors using aria-hidden to
> hide visible content from screen readers MUST ensure that identical or equivalent meaning and
> functionality is exposed to assistive technologies.

**Both conditions are met by the plan's own premise**: the badge is redundant content, and the
`aria-label` already states it. So `aria-hidden` on the badge is a conformant authoring choice
regardless of how finding 15 comes out — **it is the "does it change anything" question that is open,
not the "is it allowed" question.**

## 15. Finding — **the bottom line: "children presentational" is not an exposure guarantee, and the specifications do not say the badge's text is unreachable.** **The plan's conditional premise FAILS.**

Assembled from findings 10–12, with nothing added:

| Claim the plan needs | What the specs say | Strength |
|---|---|---|
| `button` is children-presentational | `Children Presentational: True`, [ARIA12] §5.4 | stated, not an RFC-2119 keyword |
| descendant **elements** are kept out of the platform accessibility API | "User agents SHOULD NOT expose descendants of this element through the platform accessibility API" ([ARIA12] §5.2.9); "user agents SHOULD NOT include … Any descendants of elements that have the characteristic" ([ARIA12] §7.1, [CORE-AAM11] §5.1.1) | **SHOULD NOT** |
| descendant **text** is kept out | **the opposite is stated** — "However, the text content of any excluded descendants is included" ([ARIA12] §7.1, [CORE-AAM11] §5.1.1); and [CORE-AAM11] §5.1.2 MUSTs an accessible object for `Text nodes` | **text is included** |
| `aria-label` suppresses the content | it wins the **name** (step 2C before 2F, MUST, [ACCNAME11] §4.2/§4.3) and **does nothing to exposure** — "children presentational" occurs zero times in [ACCNAME11] and in [ACCNAME12-WD] | MUST, but about the name only |

**So the plan's "if children-presentational is an exposure guarantee" antecedent is false on two
independent grounds, either of which is enough: the rule is a SHOULD NOT rather than a MUST NOT, and
it is scoped to descendant elements while expressly preserving their text.**

**What that does and does not license.** It does **not** license the conclusion "the badge is
announced". A screen reader's announcement of a button is generally its name and role, and the name
is the `aria-label`; whether any given screen reader ever surfaces a button's residual text content
is **implementation behaviour that no specification in this reading constrains**. **The honest answer
for `prd/64` is: not settled by the specifications — the text is in the tree per [ARIA12] §7.1, and
whether a user hears it is an observation nobody has made.** See below for what would settle it.

---

## What this second reading did **not** settle

So the next session does not over-read it, in the same spirit as the first reading's list:

1. **Whether a screen reader announces the badge.** This is the question `prd/64` actually has, and
   **no specification answers it.** [ARIA12] §7.1 puts the text content in the tree; what an AT does
   with a button's content text, when the button has an `aria-label`, is a product decision of NVDA,
   JAWS, VoiceOver and TalkBack. **The only thing that would settle it is a measurement**: the same
   row, with and without `aria-hidden` on the badge, read by a real screen reader on a real build, or
   at minimum the rendered accessibility tree from a browser's own inspector. **No device here can
   install TalkBack**, so this cannot become a check the user runs on Android — which is itself a
   reason the step's justification may have to be consistency, stated as such.
2. **What react-native-web actually emits.** The premise that the badge is a plain text node inside a
   real `<button>`, with no `role` and no global ARIA attribute on it or on the progress-bar `<div>`s,
   **was not verified** — and finding 14's exception 3 turns on exactly that. **If any of those
   wrappers carries a global ARIA attribute, Conflict Resolution's third exception is a MUST that
   pulls it back in.** Reading RNW's output is a repo question, not a spec question, and belongs to
   the plan.
3. **The §7.2 / Conflict Resolution tension in finding 14 is left open, deliberately.** §7.2's MUST
   carves out `aria-hidden="true"`; Conflict Resolution's third exception does not. Which governs a
   children-presentational descendant that carries `aria-hidden="true"` is **not** stated by either
   document, and **this reading declines to reason to an answer.** In practice §7.2's gating clause
   ("If not excluded from or marked as hidden … per the rules above") suggests the hidden rule wins,
   but "suggests" is not what this file is for.
4. **Core-AAM 1.2's standing is weaker than its version number implies, and that is a standing fact
   for this repo, not a detail of this reading.** It is a **Candidate Recommendation Draft** whose own
   Status section says "It is inappropriate to cite this document as other than a work in progress",
   and it declares itself a **living specification** pointing at a different URL for "the latest
   normative version". **The current Recommendation on that track is 1.1** (2017), which is eight
   years older than ARIA 1.2 and refers throughout to WAI-ARIA **1.1**. So "cite Core-AAM for
   exposure" is not the clean instruction the first reading's header assumed: **for anything both
   state, cite [CORE-AAM11]; for anything only 1.2 states, label it as a CR Draft.**
5. **Only the roles relevant here were checked against §7.1's list.** The 14-role list is quoted as
   the spec prints it, but **no role other than `button` had its §5.4 characteristics table opened**
   to confirm its `Children Presentational` row matches — the same limitation the first reading
   records as its silence 4.
6. **No Android mapping exists to read.** **[CORE-AAM12]**'s `Android` cell is `TBD` on both
   `aria-hidden` entries (§3.5.3.46, §3.5.3.47) and on the `aria-current` entries of finding 13.
   **So for the one platform this app actually ships natively to, Core-AAM specifies nothing**, and
   no part of findings 13 or 14 can be cited as an Android requirement.
7. **The errata were not re-fetched.** The first reading established that the errata page records
   "No substantive errata at present." for all four of its sections, Core-AAM included, as of its own
   `Last modified: $Date: 2023/05/24 15:07:30 $`. **That predates [CORE-AAM12]'s 05 November 2026
   publication by over three years and so says nothing about it** — a living specification does not
   accumulate errata, it is edited in place, which is a different and less auditable thing.

---

# Third reading, **2026-12-20** — does a `tablist` constrain its children, must a `tab` control a `tabpanel`, and does a roleless `div` in between break containment?

Read for **plan 73 / `prd/59` step 0**, which is the PRD's own gate: four `role="tab"`/`role="radio"`
sites in this repo sit with no `tablist`/`radiogroup` anywhere in the tree, and the step that adds the
containers cannot be specified until three things are known — whether `tablist` constrains what else
may sit inside it, whether a `tab` that controls no `tabpanel` is a `tab` at all, and whether
`role="tab"` elements that are **grandchildren** of the `tablist` (a React Native Web horizontal
`ScrollView` emits a scroll `div` plus a `contentContainer` `div`) satisfy §5.2.7. The third decides
one of the three groups outright, so it is the one this reading exists for.

**§8 of the first reading already settled the predicate** — `tab` has `Required Context Role: tablist`
at **MUST** level, `radio` has no required context at all and its grouping is a **SHOULD** — and that
is **cited here, not re-derived**. This reading starts where §8 stops: at what the MUST actually
demands of the markup.

## Answers first

1. **`tablist`'s `Required Owned Elements` row is `tab`, and ARIA 1.2 imposes no requirement
   whatsoever that the other children be absent.** §5.2.6's only RFC-2119 author requirement is the
   `aria-busy` one, which is about *missing* owned elements, not extra ones. **So a `tablist`
   containing a heading, a nested group and a prose paragraph is not non-conformant under ARIA 1.2 at
   either MUST or SHOULD level — there is no clause to violate.** The question's premise fails.
   **ARIA 1.3 WD adds exactly that MUST, and this is the single biggest divergence this reading
   found** (non-normative; flagged inline). → finding 16.
2. **`aria-controls` is *not* required on `tab`. `tab`'s characteristics table has no
   `Required States and Properties` row at all**, and `aria-controls` reaches it only as an
   *Inherited* (i.e. global) property. Associating a `tabpanel` is a **SHOULD** (`tabpanel`'s prose),
   and `tabpanel` itself has **no required context role and no required owner**. **So a `tab` that
   controls no `tabpanel` is conformant as a `tab` under ARIA 1.2.** → finding 17.
3. **The spec ANSWERS this, and it answers it in the app's favour: any DOM descendant counts.**
   [ARIA12] §2 defines an owned element as "any DOM descendant of the element", and §5.2.7's
   requirement is "contained inside (or **owned by**)". **An intervening roleless `div` does not break
   §5.2.7 containment.** This is **not** underdetermined, and it does not rest on inference — the
   definition is a definition, and ARIA 1.3 WD prints the case as a worked example captioned "DOM
   child with generics intervening". **`aria-owns` is therefore not needed here, and the spec
   affirmatively tells you not to reach for it**: "If the relationship is represented in the DOM, do
   not use aria-owns." → finding 18.

**So the gate's outcome is: the containers may hold other content, the tabs need no tabpanel, and the
ScrollView wrappers are harmless.** Of the three questions the PRD expected to be hard, the third —
the one it called decisive — is the cleanest.

- **Sources, all fetched and read in full:**
  1. https://www.w3.org/TR/wai-aria-1.2/ — **Accessible Rich Internet Applications (WAI-ARIA) 1.2**,
     the current W3C Recommendation. **Normative.** Cited as **[ARIA12]**, same as both readings
     above. **Re-fetched**: 1,410,696 B, byte-identical in size to the 2026-11-23 and 2026-11-30
     fetches, same `last-modified`. Every answer above rests on this document alone.
  2. https://www.w3.org/TR/wai-aria-1.3/ — **WAI-ARIA 1.3**, **W3C Working Draft**.
     **Non-normative; no standing.** Cited as **[ARIA13-WD]**, on the footing the first reading set,
     and **every claim drawn from it is labelled inline as a draft claim**. Read only to record
     agreement or divergence with 1.2 — and it diverges on two of the three questions, which is
     why it is quoted at length rather than dismissed.
  3. https://www.w3.org/TR/core-aam-1.1/ — **Core Accessibility API Mappings 1.1**, the current
     **W3C Recommendation** on that track. Cited as **[CORE-AAM11]**. Read **to confirm it does not
     answer question 3**, which it does not: it contains the string "generic" **zero times** (ARIA 1.1
     had no `generic` role to map).
  4. https://www.w3.org/TR/core-aam-1.2/ — **Core Accessibility API Mappings 1.2**,
     **Candidate Recommendation Draft**. Cited as **[CORE-AAM12]**, labelled inline. Read for one
     fact only: what a platform does with the intervening `div` itself (§3.4.3.29).
- **Not read, deliberately:** the **ARIA Authoring Practices Guide** — it is non-normative author
  guidance and it is where the "a tab set has tabpanels" expectation actually comes from, so citing it
  would answer question 2 with the thing question 2 is testing. **[HTML-AAM]** (what role a bare
  `<div>` gets is HTML's subject), and the **errata page** — the first reading established it records
  "No substantive errata at present." and this directory's rule is to cite that rather than re-fetch.
- **Read:** 2026-12-20
- **Each source's own stated version, status and date, verbatim:**
  - **[ARIA12]** masthead: `W3C Recommendation 06 June 2023`, `This version:
    https://www.w3.org/TR/2023/REC-wai-aria-1.2-20230606/`. HTTP `last-modified: Thu, 01 Jun 2023
    16:15:37 GMT`. Unchanged from both readings above.
  - **[ARIA13-WD]** masthead: `W3C Working Draft 04 June 2026`, `This version:
    https://www.w3.org/TR/2026/WD-wai-aria-1.3-20260604/`, `Latest published version:
    https://www.w3.org/TR/wai-aria-1.3/`. HTTP `last-modified: Tue, 02 Jun 2026 14:01:45 GMT` —
    two days *before* the date the masthead states. Governed by the `18 August 2025 W3C Process
    Document`. **Status of This Document**, verbatim: "It is inappropriate to cite this document as
    other than a work in progress." 1,930,266 B as served.
  - **[CORE-AAM11]** masthead: `W3C Recommendation 14 December 2017`, `This version:
    https://www.w3.org/TR/2017/REC-core-aam-1.1-20171214/`. HTTP `last-modified: Mon, 24 Jul 2023
    06:17:52 GMT`. Identical to the second reading's record. 495,455 B.
  - **[CORE-AAM12]** masthead: `W3C Candidate Recommendation Draft 16 December 2026`, `This version:
    https://www.w3.org/TR/2026/CRD-core-aam-1.2-20261216/`. HTTP `last-modified: Wed, 16 Dec 2026
    08:29:22 GMT`. 814,176 B. **This is not the document the second reading read twenty days ago** —
    that one was `CRD-core-aam-1.2-20261105`, 815,705 B. **A living specification moved under us
    inside one month**, which is the second reading's "did not settle" item 4 happening in practice,
    and is recorded here as evidence for it.

**How it was read, and its limitations.** Same method as the two readings above, deliberately.

1. **Four `curl` fetches, four distinct documents, no redirects followed.** **No `WebFetch`
   summarisation was used and no model-written paraphrase was carried forward** — every page was
   de-tagged locally and read as text ([ARIA12] 452,573 B of text, [ARIA13-WD] 516,077 B,
   [CORE-AAM11] 188,415 B, [CORE-AAM12] 199,314 B).
2. **Quotation is byte-exact**, from those de-tagged bytes. Emphasis inside a quote is added here and
   said to be added.
3. **Every RFC-2119 strength below was verified by its `class="rfc2119"` marker in the raw HTML**,
   per [ARIA12] §3's own convention, exactly as the second reading did — and for this reading that
   check is load-bearing twice over, because **the whole of finding 16 is the absence of such a
   marker**, and finding 17 turns on a row that is absent from a table rather than on prose.
4. **Characteristics rows were read out of the raw `<th>` cells**, not out of the de-tagged prose, so
   "`tab` has no `Required States and Properties` row" is a statement about the table's structure and
   not about what a text dump happened to show.
5. **Every "the spec is silent" claim came from a search over the whole downloaded file**, with the
   searched term and its hit count named where it matters.
6. **Nothing was run in a browser and no screen reader was used, and for question 3 that limit has a
   specific shape worth naming.** Conformance is argued **from the spec text only**. Whether a given
   browser's accessibility tree or a given screen reader follows the `tablist` → `tab` relationship
   through an exposed `generic` object is **a behavioural question this file cannot answer and does
   not try to** — see finding 18's second half and the closing list. **react-native-web's output was
   not read either**, so "a scroll `div` plus a `contentContainer` `div`, both roleless" remains an
   unverified repo-side premise here, as it was in the second reading.

## 16. Finding — `tablist`'s `Required Owned Elements` row is `tab`; **the rule the question expects does not exist in ARIA 1.2. PARTLY — confirmed on the row, FALSIFIED on the requirement.**

**The row, verbatim**, from [ARIA12] §5.4 `tablist role`'s characteristics table:

> | Required Owned Elements: | tab |

(The full table, in the order the spec prints it: `Superclass Role: composite`, `Required Owned
Elements: tab`, `Supported States and Properties: aria-multiselectable, aria-orientation`,
`Inherited States and Properties:` [21 entries], `Name From: author`, `Implicit Value for Role:
Default for aria-orientation is horizontal.`)

**Now what ARIA 1.2 requires of an element that has required owned elements.** §5.2.6
"Required Owned Elements", quoted whole, because the answer is what is *not* in it:

> Any element that will be owned by the element with this role. For example, an element with the role
> list will own at least one element with the role listitem.
>
> When multiple roles are specified as required owned elements for a role, at least one instance of
> one required owned element is expected. This specification does not require an instance of each of
> the listed owned roles. For example, a menu should have at least one instance of a menuitem,
> menuitemcheckbox, or menuitemradio. The menu role does not require one instance of each.
>
> There may be times that required owned elements are missing, for example, while editing or while
> loading a data set. When a widget is missing required owned elements due to script execution or
> loading, authors **MUST** mark a containing element with aria-busy equal to true. For example,
> until a page is fully initialized and complete, an author could mark the document element as busy.

Plus its three notes, verbatim:

> A role that has 'required owned elements' does not imply the reverse relationship. While processing
> of a role may be incomplete without elements of given roles present as descendants, elements with
> roles in this list do not always have to be found within elements of the given role. See required
> context role for requirements about the context where elements of a given role will be contained.
>
> An element with a subclass role of the 'required owned element' does not fulfill this requirement.
> For example, the listbox role requires ownership of an element using the option or group role.
> Although the group role is the superclass of row, adding an owned element with a role of row will
> not fulfill the requirement that listbox owns an option or a group.
>
> An element with the appropriate implicit WAI-ARIA semantic fulfills this requirement.

**That is the entire section.** It carries **exactly one** RFC-2119 author requirement — the
`aria-busy` MUST — and that requirement is about owned elements being **missing**, not about other
content being **present**. The section's own framing is capability and processing ("will own at least
one", "processing of a role may be incomplete without"), never exclusivity. **Searched: §5.2.6
contains no "only", no "MUST NOT", and no RFC-2119 keyword other than that one MUST** (verified
against `class="rfc2119"` in the raw HTML, not against capitalisation).

**So the direct answer to question 1: a `tablist` that contains a heading, a nested group and a prose
paragraph alongside its tabs violates nothing in ARIA 1.2 — not at MUST level, not at SHOULD level.**
The requirement runs one way only: at least one `tab` must be owned. The extra children are
unregulated.

**Two pieces of corroboration, both of the kind finding 8 used.**

- **The spec shows it knows how to limit children when it means to, and it does so by naming the
  limit in the role's own prose.** [ARIA12] §5.4 `group role`, verbatim: "Authors **SHOULD** use a
  group to form a logical collection of items in a widget, such as children in a tree widget forming
  a collection of siblings in a hierarchy. However, when a group is used in the context of a listbox,
  authors **MUST** limit its children to option elements." (Emphasis in the keywords only, which is
  the spec's own.) **A child-limiting MUST exists in ARIA 1.2, it is written in prose beside the
  role, and `tablist` does not have one** — `tablist`'s prose is three SHOULDs about focus management
  and hiding `tabpanel`s, and nothing else.
- **Nothing validates it either way.** §9.2's list of what user agents are *not* responsible for
  includes "Elements that do not correctly observe required child / parent role relationships" — this
  file's **finding 8** quotes that passage in full and it is cited rather than re-quoted here.

**[ARIA13-WD] — non-normative, and this is where the answer would change.** The draft **renames the
characteristic** and **adds the missing MUST**. §5.2.6, no longer "Required Owned Elements" but
**"Allowed Accessibility Child Roles"**, verbatim from the draft:

> A list of roles which are allowed on an accessibility child of the element with this role. If the
> list is not empty, authors **MUST** only add accessibility children with allowed roles. For example,
> an element with the role list allows accessibility children with the role listitem, but does not
> allow accessibility children with the role option. If the list is empty, then there are no
> restrictions on accessibility child roles.
>
> Descendants which are not children of an element ancestor are not constrained by allowed
> accessibility child roles. For example, an image is not an allowed accessibility child of a list,
> but it is a valid descendant if it is also a descendant of the list's allowed accessibility child
> listitem.

and the draft's `tablist` table reads `| Allowed Accessibility Child Roles: | tab |`. **Read together
that is a MUST that a `tablist` have no accessibility children other than `tab`s** — the exact rule
ARIA 1.2 lacks. **It is a Working Draft and binds nothing today**, and it is recorded here for one
practical reason: a `tablist` built now with a heading inside it is conformant under the
Recommendation and would become non-conformant under the draft as it currently stands. That is a
design input, not a requirement.

**Adjacent fact, recorded because the table was open.** **`tablist` has no `Accessible Name Required`
row** in either [ARIA12] or [ARIA13-WD] — its rows are as listed above, `Name From: author`, and no
name-required characteristic. `tabpanel` does have `Accessible Name Required: True`; `tab` has it in
**[ARIA13-WD] but not in [ARIA12]**. **So naming a `tablist` container is not something ARIA 1.2
requires**; where this repo names one it is doing so on authoring-practice grounds, and the comment
should say so rather than cite the spec for a requirement that is not there.

## 17. Finding — `aria-controls` is **not required on `tab`**; associating a `tabpanel` is a **SHOULD**, and a `tab` that controls nothing is conformant as a `tab`. **CONFIRMED.**

**`tab`'s characteristics table, by its rows, read out of the raw `<th>` cells** — [ARIA12] §5.4:

> | Characteristic | Value |
> | Superclass Role: | sectionhead, widget |
> | Required Context Role: | tablist |
> | Supported States and Properties: | aria-disabled, aria-expanded, aria-haspopup, aria-posinset, aria-selected, aria-setsize |
> | Inherited States and Properties: | [21 entries, including aria-controls] |
> | Name From: | contents, author |
> | Children Presentational: | True |
> | Implicit Value for Role: | Default for aria-selected is false. |

**There is no `Required States and Properties` row.** Not an empty one — the row is absent from the
table. `tab` requires no state or property at all, and the only thing §5.2.2 ("Content authors
**MUST** provide a non-empty value for required states and properties") could bite on is an empty
list. **`aria-controls` appears on `tab` only under `Inherited States and Properties`**, which is the
global grant: `aria-controls` is one of the 21 global attributes this file's **finding 9** lists, and
its own characteristics table reads `| Used in Roles: | All elements of the base markup |` with
**no RFC-2119 requirement anywhere in its definition**. Supported — in the plainest sense, merely
allowed on everything — not required.

**What the spec does ask for, and at what strength.** [ARIA12] §5.4 `tabpanel role`, verbatim:

> Authors **SHOULD** associate a tabpanel element with its tab, either by using the aria-controls
> attribute on the tab to reference the tab panel, or by using the aria-labelledby attribute on the
> tab panel to reference the tab.

and `tab`'s own prose, verbatim: "Authors **SHOULD** ensure the tabpanel associated with the
currently active tab is perceivable to the user." **Both SHOULD, and the first is satisfiable two
ways**, only one of which is `aria-controls`.

**And the relationship is not required in the other direction either.** **`tabpanel`'s characteristics
table has no `Required Context Role` row and no `Required Owned Elements` row** — its rows are
`Superclass Role: section`, `Inherited States and Properties:`, `Name From: author`,
`Accessible Name Required: True`, and nothing else. **So ARIA 1.2 does not require a `tabpanel` to
live in or be owned by anything, and does not require a `tab` to point at one.** Searched: every
RFC-2119 occurrence of "tabpanel" in [ARIA12] is a SHOULD (five hits, all quoted or cited above).

**So the practical answer the plan needs: yes — under ARIA 1.2, a `role="tab"` that filters a grid in
place, or switches which section of one list is shown, and controls no `tabpanel`, is a conformant
`tab`.** The MUST on it is §8's required context, and nothing more. Note what this does *not* say:
`tab`'s description ("A grouping label providing a mechanism for selecting the tab content that is to
be rendered to the user") plainly imagines a panel, but a description is not a requirement and this
file does not promote one to a requirement.

**[ARIA13-WD] — non-normative, and it diverges here too, more sharply than at finding 16.** The draft
adds to `tab`'s prose, verbatim:

> Authors **MUST** ensure that if a tab is active, a corresponding tabpanel that represents the
> active tab is rendered.

**That is a new MUST with no counterpart in the Recommendation**, and it is the one that would make
these two sets of tabs non-conformant as tabs. The draft also softens the association clause's "or"
to "and/or" ("by using the aria-controls attribute on the tab to reference the tab panel, and/or by
using the aria-labelledby attribute on the tab panel to reference the tab") and keeps it a SHOULD, and
**still has no `Required States and Properties` row on `tab`** — so even in the draft `aria-controls`
is not required. **Today's answer is unchanged: conformant.** But a reader of this repo in two years
should know that the standard is moving against a panel-less tab, and that if 1.3 reaches
Recommendation with that sentence intact, `role="tab"` becomes the wrong role for a filter chip
rather than merely an under-decorated one.

## 18. Finding — §5.2.7 containment **is satisfied through an intervening roleless element**. The spec answers this; it is **CONFIRMED, not underdetermined** — but only as a matter of conformance.

**§5.2.7 "Required Context Role", verbatim and whole** ([ARIA12]):

> The required context role defines the owning container where this role is allowed. If a role has a
> required context, authors **MUST** ensure that an element with the role is contained inside (or
> owned by) an element with the required context role. For example, an element with role listitem is
> only meaningful when contained inside (or owned by) an element with role list.

with its two notes, verbatim:

> A role that has 'required context role' does not imply the reverse relationship. While an element
> with the given role needs to appear within an element of the listed role(s) in order to be
> meaningful, elements of the listed roles do not always need descendant elements of the given role in
> order to be meaningful. See required owned elements for requirements about elements that require
> presence of a given descendant to be processed properly.
>
> An element with the appropriate implicit WAI-ARIA semantic fulfills this requirement.

**The decisive text is not in §5.2.7 — it is the definition §5.2.7 uses.** [ARIA12] §2
"Important Terms", verbatim, both halves of the pair:

> **Owned Element**
> An 'owned element' is any DOM descendant of the element, any element specified as a child via
> aria-owns, or any DOM descendant of the owned child.
>
> **Owning Element**
> An 'owning element' is any DOM ancestor of the element, or any element with an aria-owns attribute
> which references the ID of the element.

(Emphasis on the term names is the spec's own formatting; the sentences are verbatim.) **"Any DOM
descendant", not "child". "Any DOM ancestor", not "parent".** §5.2.7's "contained inside (or owned
by)" is therefore satisfied by descent at any depth, and the parenthetical is not a narrowing — it is
the clause that *adds* `aria-owns` to a relationship the DOM already gives.

**So: the `role="tab"` elements in `recommend.tsx` that are grandchildren of the `tablist`, with a
React Native Web scroll `div` and a `contentContainer` `div` in between, satisfy the MUST — provided
those wrappers are genuinely roleless.** One caveat stated precisely rather than hedged: the
definition is about DOM descent and nothing else, so **the only thing that could break it is a
wrapper that carries a conflicting role, not a wrapper that carries none**. Searched: [ARIA12]
contains no clause anywhere making a required context role contingent on directness, no use of
"direct child" or "immediate" in §5.2.6 or §5.2.7, and the only MUST about structure in the vicinity
is the `aria-owns` uniqueness one quoted below.

**[ARIA13-WD] prints the case as a worked example — non-normative, and it is the clearest statement
of the answer in either document.** Under the renamed §5.2.6, after "Examples of valid ways to mark up
allowed accessibility child roles include:", the draft gives four, captioned in its own words:
"Direct DOM child" (Example 5), **"DOM child with generics intervening"** (Example 6), "Direct
aria-owns relationship" (Example 7), and "aria-owns relationship with generics intervening"
(Example 8). Example 6, verbatim:

> ```
> <div role="listbox">
>   <div>
>     <div role="option">option text</div>
>   </div>
> </div>
> ```

**The draft calls that valid in a caption it wrote for the purpose.** It is a Working Draft and proves
nothing about ARIA 1.2 — but ARIA 1.2's own definition already says the same thing, and the draft's
agreement is worth recording precisely because findings 16 and 17 record the draft *disagreeing*.

**`aria-owns`, the alternative route, and why not to take it.** [ARIA12] §6.7, `aria-owns property`,
verbatim:

> Identifies an element (or elements) in order to define a visual, functional, or contextual
> parent/child relationship between DOM elements where the DOM hierarchy cannot be used to represent
> the relationship. See related aria-controls.
>
> The value of the aria-owns attribute is a space-separated ID reference list that references one or
> more elements in the document by ID. The reason for adding aria-owns is to expose a parent/child
> contextual relationship to assistive technologies that is otherwise impossible to infer from the
> DOM.
>
> If an element has both aria-owns and DOM children then the order of the child elements with respect
> to the parent/child relationship is the DOM children first, then the elements referenced in
> aria-owns. If the author intends that the DOM children are not first, then list the DOM children in
> aria-owns in the desired order. Authors **SHOULD NOT** use aria-owns as a replacement for the DOM
> hierarchy. If the relationship is represented in the DOM, do not use aria-owns. Authors **MUST**
> ensure that an element's ID is not specified in more than one other element's aria-owns attribute at
> any time. In other words, an element can have only one explicit owner.

**"If the relationship is represented in the DOM, do not use aria-owns" is not advice this repo can
take or leave** — it sits beside a SHOULD NOT, it would require inventing stable IDs for every tab,
and on React Native Web those IDs would have to survive re-render. **The route exists and is the wrong
one here.**

**The half the spec does not answer, stated as its own thing.** Conformance is settled; **exposure is
not**. The intervening `div` is not pruned from the platform tree — [CORE-AAM12] §3.4.3.29 maps the
`generic` role to `Role: ROLE_SYSTEM_GROUPING` / `Role: IA2_ROLE_SECTION` and `Control Type: Group`
(CR Draft, labelled), and [ARIA12]'s own `generic role` prose says so in terms, verbatim: "unlike
elements with role presentation, generic elements are exposed in accessibility APIs so that assistive
technologies can gather certain properties such as layout and bounds." **So in the platform tree the
`tab` is a grandchild of the `tablist` with a group object in between, and whether a given screen
reader reports "tab 1 of 3" through that is a question no specification here answers** —
[CORE-AAM11] contains "generic" **zero times**, and [CORE-AAM12] maps the role without saying
anything about relationships computed across it. **This reading declines to reason to an answer on
that**, in the same terms the second reading declined item 3 of its own list. **The markup is
conformant; the announcement is unverified.**

---

## What this third reading did **not** settle

So the next session does not over-read it, in the same spirit as the two lists above:

1. **Whether any screen reader announces set position through the intervening `generic`.** Finding 18
   settles conformance and says so; it does not say what NVDA, VoiceOver or TalkBack reports for a
   `tab` whose platform-tree parent is a group object rather than the tab list. **No specification
   answers this**, [CORE-AAM11] has nothing to map and [CORE-AAM12] maps the role without saying
   anything about relationships across it. **The only thing that would settle it is a measurement** —
   a browser's own accessibility-tree inspector at minimum, a real screen reader properly. **No device
   here can install TalkBack**, which the second reading already recorded, so this cannot become a
   check the user runs on Android.
2. **What react-native-web actually emits for a horizontal `ScrollView`.** "A scroll `div` plus a
   `contentContainer` `div`, both with no `role` and no conflicting ARIA attribute" is the premise
   finding 18 is conditioned on, and **it was not verified** — it is a repo question, not a spec
   question, and it belongs to the plan. **If either wrapper carries a role**, finding 18's one
   caveat applies and the answer changes; if either carries only a global attribute, nothing in
   §5.2.7 cares.
3. **The `radio`/`radiogroup` half was not re-read, by design.** §8 settles that `radio` has no
   required context role and that grouping it is a **SHOULD**, and plan 73's q1 answer scoped the step
   to the MUST-level `tab` sites. **So nothing here speaks to whether `radiogroup` constrains its
   children** — its `Required Owned Elements` row was not opened, and finding 16's reasoning about
   §5.2.6 is general but its quoted row is `tablist`'s. **Do not assume the radio sites inherit
   finding 16** without reading `radiogroup`'s own table.
4. **[ARIA13-WD]'s "accessibility child" is not defined in its terminology section.** §2 of the draft
   says "While some terms are defined in place, the following definitions are used throughout this
   document", and **"accessibility child", "accessibility parent" and "accessibility descendant" are
   not among the terms it then lists** — the draft has **dropped** [ARIA12]'s "Owned Element" and
   "Owning Element" definitions entirely (searched: zero hits outside its own change log) and replaced
   them with a term it illustrates by example rather than defines. **So how a generic, a `presentation`
   element or an `aria-hidden` subtree figures in computing an accessibility child is, in the draft,
   genuinely underdetermined**, and this reading does not guess. It matters only if 1.3 advances; under
   ARIA 1.2 the DOM-descendant definition in finding 18 is unambiguous and governs.
5. **Only `tab`, `tablist`, `tabpanel`, `group` and `generic` had their characteristics tables
   opened.** Finding 16's claim that §5.2.6 imposes no exclusivity requirement is a claim about
   §5.2.6, verified there; **no other role's prose was searched for a child-limiting sentence of the
   kind `group` carries**, so "only `group` has one" is **not** claimed here and must not be read out
   of it.
6. **[CORE-AAM12] moved between the second reading and this one** — `20261105` → `20261216`, 815,705 B
   → 814,176 B — and **the diff was not read**. The one fact taken from it here (§3.4.3.29's `generic`
   mappings) was read in the current version only. This is the second reading's own warning about
   living specifications arriving twenty days later; **a Core-AAM citation in this repo should be
   re-resolved, not trusted by section number.**
7. **The errata were not re-fetched**, on the directory's standing rule — the first reading
   established "No substantive errata at present.", and that record is as old as the second reading
   says it is.
