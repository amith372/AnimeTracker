# MAL API v2's `fields` parameter and the `media_type` values — primary-source reading

- **Source:** https://myanimelist.net/apiconfig/references/api/v2 — the official "MyAnimeList API
  (beta ver.)" reference. Everything cited below is from this one URL.
- **Also probed, not read:** https://myanimelist.net/apiconfig/references/authorization (HTTP 200,
  exists, **not fetched** — neither question concerns OAuth). Probed and **absent**:
  `/apiconfig/references/api/v2/changelog`, `/apiconfig/references/changelog`,
  `/apiconfig/references/api/v2.json`, `/apiconfig/references/api/v2.yaml` — all **404**. There is
  no separate machine-readable spec URL and no changelog page under `/apiconfig/`.
- **Read:** 2026-11-09
- **Source's own stated date: the page states none.** There is no "last updated", no revision date,
  no changelog link and no version history anywhere in it. The HTTP response carries **no
  `Last-Modified` header** (`Cache-Control: no-cache`, `Akamai-Cache-Status: NotCacheable`). Every
  date string on the page (`2015-03-02T06:03:11+00:00`, `2018-04-25T09:14:14+00:00`, …) sits inside
  a sample payload and dates nothing about the document. **The only self-description the page gives
  is its own title — "MyAnimeList API (beta ver.)" — and `info.version: "2"`.** So this file's date
  is the read date and nothing more: there is no way, from the page, to tell whether it was revised
  yesterday or in 2018.
- **Structure of the source.** The page is an OpenAPI **3.0.0** document rendered by ReDoc:
  `servers: [{ url: "https://api.myanimelist.net/v2" }]`, **16 paths**, **48 schemas**. Every
  citation below names the path or schema that owns the claim, so it can be re-checked without
  re-reading the whole document.

**Why this page was fetched at all.** `CLAUDE.md` guardrail #3 bars fetching `myanimelist.net` for
*anime data*. This page carries no anime data to speak of — it is MAL's own text **about the API**,
the half the guardrail expressly carves out ("a page that tells us our obligations is required
reading"), and what it answers is what the API permits us to *ask for*. **Nothing from this page is
parsed into the app**, reaches a screen, Postgres or `api_cache`. No anime page, list page or search
page on `myanimelist.net` was requested. **No call was made to the live API**: there is no MAL
Client ID in reach of this reading and none was looked for. This file is the whole of what the
reading produced.

**How it was read, and its limitations.**

1. One `WebFetch` of the URL returned the page's title and `[Content truncated due to length...]`
   and nothing else — the page is 1,297,898 bytes and the tool's markdown conversion collapsed it.
   **That result was discarded and is cited for nothing.** It contained no page text to quote, and
   no model-written summary was carried forward from it.
2. The page was then fetched once with `curl` (HTTP 200, 1,297,898 bytes, `charset=UTF-8`, valid
   UTF-8) and read locally. **Quotation is therefore uncapped and byte-exact** — every quoted string
   below is the page's own bytes, not a paraphrase and not a paraphrase of a paraphrase.
3. **Where the schema facts come from, stated precisely, because it matters.** ReDoc
   server-renders only the overview prose and the code samples into HTML; the *schema* accordions
   (`AnimeForList`, `RelatedAnimeEdge`, the `media_type` value list) are rendered in the browser
   from an OpenAPI document the page embeds inline, in a `__redoc_state` assignment — 84,103
   characters of JSON, which parsed cleanly and completely. **That embedded document is the page's
   own content**: it is exactly what a human sees when they expand a schema in a browser, served by
   `myanimelist.net` in the same response. It is not a third-party mirror and not a reconstruction.
   Findings 2, 3, 4, 7 and 8 come from it; findings 1, 5 and 6 are in the server-rendered HTML as
   well.
4. **Not captured:** nothing was deliberately skipped. All 16 paths and all 48 schemas were read.
   The `authorization` sibling page was not read (see above).
5. **One thing this reading structurally cannot do:** it cannot tell you what the live API *does*,
   only what the reference *documents*. Where those diverge — and finding 8 shows they probably do —
   the divergence is reported as a documentation gap, not resolved.

---

## 1. Finding — `fields` **does** document brace sub-field selection, in exactly one sentence and one example (Q A1)

The whole of the reference's prose about `fields` is a subsection titled **"Choosing fields"** under
"Common parameters" in the document's `info.description`, rendered on the page as
`<h3>Choosing fields</h3>`. **Verbatim and complete:**

> ### Choosing fields
>
> By default, the API doesn’t return all fields.
>
> You can choose the fields that you want returned with the `fields` parameter.
>
> Example:
>
> ```
> fields=synopsis,my_list_status{priority,comments}
> ```

That is **all** of it. Three facts follow, and no fourth:

- **Brace sub-field syntax is documented.** `my_list_status{priority,comments}` is a nested
  selection, and it is the only syntax the reference ever shows for one. There is no prose
  describing the grammar — no statement of how deep nesting may go, no statement of whether braces
  may be nested inside braces, no statement of separator rules beyond the comma visible in the
  example.
- **`my_list_status` is a plain nested object**, not an edge array: on `AnimeForList` it is
  `$ref: AnimeListStatus`. So the one *documented* example of brace syntax is sub-selection on an
  object property. (See finding 5 for the edge-array case, which only appears in a code sample.)
- **The per-endpoint `fields` parameter has no description at all.** On `/anime/{anime_id}` it is
  declared, byte for byte:

  ```json
  { "name": "fields", "in": "query", "schema": { "type": "string" } }
  ```

  The same bare declaration appears on `/anime`, `/anime/ranking`,
  `/anime/season/{year}/{season}`, `/anime/suggestions`, `/manga`, `/manga/{manga_id}` and
  `/manga/ranking`. On `/users/{user_name}` it carries `"description": ""` — an empty string. **No
  endpoint documents its own default field set, and no endpoint lists which fields it accepts.**

## 2. Finding — what the reference says a `recommendations` edge is (Q A2)

On `GET /anime/{anime_id}` (summary: `"Get anime details"`), the response schema is
`AnimeForDetails`, which is `AnimeForList` plus six properties: `pictures`, `background`,
`related_anime`, `related_manga`, `recommendations`, `statistics`. The `recommendations` property,
verbatim:

```json
"recommendations": {
 "type": "array",
 "description": "Summary of recommended anime for those who like this anime.\n\nYou cannot contain this field in a list.\n",
 "items": { "$ref": "#/components/schemas/AnimeRecommendationAggregationEdgeBase" },
 "nullable": false
}
```

And that edge schema, **in full — it has exactly two properties**:

```json
"AnimeRecommendationAggregationEdgeBase": {
 "type": "object",
 "properties": {
  "node": { "$ref": "#/components/schemas/AnimeForList" },
  "num_recommendations": { "type": "integer", "nullable": false }
 }
}
```

**So the node's documented type is `AnimeForList` — the schema that defines `media_type`** (finding
7). `media_type` is therefore a documented property *of the recommendation node's type*. What the
reference does **not** do anywhere is show it being requested there: the strings
`recommendations{`, `related_anime{` and `node{` **appear zero times in the entire page**, HTML and
embedded spec together.

**What the node actually carries in the reference's own example.** The 200 example for
`/anime/{anime_id}` has nine `recommendations` entries; the first, verbatim:

```json
{
 "node": {
  "id": 28891,
  "title": "Haikyuu!! Second Season",
  "main_picture": {
   "medium": "https://myanimelist.cdn-dena.com/images/anime/9/76662.jpg",
   "large": "https://myanimelist.cdn-dena.com/images/anime/9/76662l.jpg"
  }
 },
 "num_recommendations": 4
}
```

Three node fields — `id`, `title`, `main_picture` — which are precisely the three properties of
`WorkBase`, the root of `AnimeForList`'s inheritance chain. **No `media_type`.** The same operation's
only code sample requests `recommendations` **flat, with no braces**, verbatim:

```
curl 'https://api.myanimelist.net/v2/anime/30230?fields=id,title,main_picture,alternative_titles,start_date,end_date,synopsis,mean,rank,popularity,num_list_users,num_scoring_users,nsfw,created_at,updated_at,media_type,status,genres,my_list_status,num_episodes,start_season,broadcast,source,average_episode_duration,rating,pictures,background,related_anime,related_manga,recommendations,studios,statistics' \
-H 'Authorization: Bearer YOUR_TOKEN'
```

Note what that sample does: it asks for top-level `media_type` (which the example response does
carry, `"media_type": "tv"`) **and** flat `recommendations` — and the edge nodes come back without
it. The page does not state that the example response is this command's output; the two merely sit
on the same operation.

## 3. Finding — `related_anime` and `recommendations` are documented **identically** where it counts (Q A3)

Both are arrays of an edge whose `node` is the **same `$ref`**:

| | `related_anime` | `recommendations` |
|---|---|---|
| Property description | `"You cannot contain this field in a list.\n"` | `"Summary of recommended anime for those who like this anime.\n\nYou cannot contain this field in a list.\n"` |
| Item schema | `RelatedAnimeEdge` | `AnimeRecommendationAggregationEdgeBase` |
| **`node`** | **`$ref: #/components/schemas/AnimeForList`** | **`$ref: #/components/schemas/AnimeForList`** |
| Edge's own siblings | `relation_type`, `relation_type_formatted` | `num_recommendations` |
| Node fields in the page's example | `id`, `title`, `main_picture` | `id`, `title`, `main_picture` |

`related_anime`'s example entry, verbatim, for the comparison:

```json
{
 "node": {
  "id": 18689,
  "title": "Diamond no Ace",
  "main_picture": { "medium": "...54235.jpg", "large": "...54235l.jpg" }
 },
 "relation_type": "prequel",
 "relation_type_formatted": "Prequel"
}
```

**The reference draws no distinction between the two edges' nodes.** They are the same schema by
reference, and they arrive with the same three fields in the same example response. The only
documented differences are the edges' own sibling properties and the one extra sentence of prose on
`recommendations`. So nothing on this page supports a belief that one edge's node can be widened and
the other's cannot — and nothing on it supports the converse either.

**One restriction both carry, worth keeping:** `"You cannot contain this field in a list."` Neither
field may be requested on a list endpoint (`/anime`, `/anime/ranking`,
`/anime/season/{year}/{season}`, `/anime/suggestions`) — only on `anime/{anime_id}`. The same
sentence is on `related_manga` and `serialization`. This is the reference's only statement anywhere
about a field being unavailable somewhere.

## 4. Finding — the reference says **nothing** about what a field costs

> ⚠️ **One sentence of this finding was CORRECTED on 2026-12-05 — see Appendix A1.** "The only
> quantitative limit in the document is `limit` on list endpoints (`"The maximum value is 100."`,
> default 100)" is true of three paths out of ten: the document states **four different maxima**
> (1000 on the two user-list paths, 500 on the three ranking/season paths, 100 on three, and a
> schema-level `maximum: 100` with no prose on the two forum paths). **The finding's conclusion is
> unaffected** — there is still no rate limit, quota or per-field cost anywhere in the page.

Searched and absent across all 16 paths, all 48 schemas and the whole `info.description`: no rate
limit, no quota, no request budget, no per-field cost, no statement that a wider `fields` list is
more expensive than a narrower one, and no guidance on caching. ~~The only quantitative limit in the
document is `limit` on list endpoints (`"The maximum value is 100."`, default 100).~~ **The
quantitative limits it does carry are the per-path `limit` maxima of Appendix A1, and nothing else.**
The only cost-adjacent thing it mentions is a status code: `403 Forbidden | - | DoS detected etc.`

**So "at no extra cost" is not a question this page can answer, in either direction.** It is also
why this repo's §6 discipline (`CLAUDE.md` guardrail #3's self-imposed half) is ours and not
quoted: the reference has no number in it to quote.

## 5. Finding — the reference **demonstrates** brace syntax reaching an *edge node's* fields, on a different field, in a code sample only

This is the closest documented analogue to what question A asks, and it is worth separating from
finding 1 because its status is weaker: it is a code sample, not prose.

There are exactly **three** brace usages in the entire page:

1. `my_list_status{priority,comments}` — the "Choosing fields" example (finding 1).
2. `authors{first_name,last_name}` — in the `GET /manga/{manga_id}` code sample.
3. `serialization{name}` — same sample.

The manga sample, verbatim in the relevant part:

```
...num_volumes,num_chapters,authors{first_name,last_name},pictures,background,related_anime,related_manga,recommendations,serialization{name}
```

**Why #2 and #3 matter.** `serialization` is an array of `MangaMagazineRelationEdge`, whose
properties are `node` (`$ref: Magazine`) and `role` — structurally the same edge-with-a-node shape
as a recommendation edge. And `name` is a property of **`Magazine`, the node**, not of the edge. The
same operation's example response shows:

```json
"serialization": [ { "node": { "id": 2, "name": "Young Animal" } } ]
```

Likewise `authors{first_name,last_name}` — `first_name`/`last_name` are properties of `PersonBase`,
a node type — and the example shows:

```json
"authors": [ { "node": { "id": 1868, "first_name": "Kentarou", "last_name": "Miura" }, "role": "Story & Art" } ]
```

**So the form the reference demonstrates for widening an edge's node is `field{nodeProperty,…}`,
naming the node's properties directly, with no `node{…}` wrapper.** Three cautions, because this is
demonstration and not specification:

- `authors` **is not in the schema at all.** `MangaForDetails`'s properties are `pictures`,
  `background`, `related_anime`, `related_manga`, `recommendations`, `serialization` — the sample
  requests a field the document never documents. So the sample and the schema already disagree
  about one field, which is a reason to treat the sample as evidence rather than as the contract.
- The two samples behave **inconsistently** on the edge's own properties:
  `authors{first_name,last_name}` returned the edge *with* its `role`, while `serialization{name}`
  returned the edge *without* the `role` that `MangaMagazineRelationEdge` documents. The reference
  states no rule that explains either, so no rule is recorded here.
- Both are on the **manga** endpoint. Neither is on `anime/{anime_id}`, and neither is on
  `recommendations` or `related_anime`.

## 6. Finding — `fields` accepts a flat `media_type` at the **top level** of `anime/{anime_id}`

Stated for completeness, since it is the one thing about `media_type` and `fields` the reference
shows outright: the code sample in finding 2 includes a bare `media_type` in its comma list, and the
example response carries `"media_type": "tv"` on the top-level object. That is documented. It says
nothing about the edge nodes.

## 7. Finding — the `media_type` values, verbatim and in the reference's own order (Q B1, B2, B3, B4)

**Where it lives (B2).** On schema **`AnimeForList`** — `components.schemas.AnimeForList`, the
second member of its `allOf` (the first being `WorkForList`). It is **not** on `AnimeForDetails`,
`WorkBase` or `WorkForList`; `AnimeForDetails` has it only by inheriting `AnimeForList`. **Verbatim,
the whole property:**

```json
"media_type": {
 "type": "string",
 "description": "- unknown\n- tv\n- ova\n- movie\n- special\n- ona\n- music\n",
 "nullable": false
}
```

**The values (B1), in the reference's own order — seven:**

1. `unknown`
2. `tv`
3. `ova`
4. `movie`
5. `special`
6. `ona`
7. `music`

**Is it closed, and can it be absent (B3)?**

- **The reference does not declare it an enum.** The values are a Markdown bullet list inside a
  `description`, on a property whose `type` is plain `"string"`. **The document knows how to declare
  a real enum and does so elsewhere** — `AnimeSeason.season` is
  `{"type":"string","enum":["winter","spring","summer","fall"]}`, and it is the **only** `enum`
  keyword in all 48 schemas. So `media_type`'s openness is not an oversight of notation: the author
  used the closed construct where they meant one, and prose where they did not.
- **`"nullable": false`** — so the reference does not contemplate a node arriving with
  `media_type: null`. It says nothing about the field being *absent*. Contrast the fields where it
  does say so: `mean` and `rank` each carry "the result does not include this field", and
  `my_list_status` carries "If there is no access token, the API excludes this field." **`media_type`
  has no such sentence**, and no sentence saying it is always present either. Since no endpoint
  documents its default field set (finding 1), whether a node arrives with `media_type` is governed
  by the `fields` list, which the reference does not describe per endpoint.
- **The versioning policy makes additions expected.** `info.description`'s "Versioning" section
  lists, verbatim, as **backwards *compatible*** changes that do not bump the version: "Adding new
  endpoints.", "Adding new optional request parameters.", "Adding new fields to existing API
  responses.", "Changing the order of fields in existing API responses." Its
  backwards-*incompatible* list is "Removing existing endpoints.", "Removing existing fields of API
  responses.", "Changing mean of the existing fields." **Neither list mentions adding a value to a
  field's documented value set.** So the policy neither promises the seven values are all of them
  nor classifies a new one as a breaking change.

**Edge nodes vs. full objects (B4). The reference does not distinguish them — because they are the
same schema.** `AnimeForList` is the `node` type of *every* anime edge in the document:
`RelatedAnimeEdge.node`, `AnimeRecommendationAggregationEdgeBase.node`, `UserAnimeListEdge.node`,
`AnimeList.data[].node` and `AnimeListForRanking.data[].node` all `$ref` it, and `AnimeForDetails`
is built on it. There is exactly **one** anime `media_type` declaration in the whole document, and
every anime object in the API — edge node or full details — inherits it from that one place. Any
difference between an edge node and a details object is therefore a difference in *which fields are
populated*, which this reference does not document, and not a difference in schema.

**For contrast, and to show the two are separate value sets:** `MangaForList.media_type` is its own
property with its own list — `"- unknown\n- manga\n- novel\n- one_shot\n- doujinshi\n- manhwa\n- manhua\n- oel\n"`
— and the manga example carries `"media_type": "manga"`. Nothing in this repo reads manga; it is
recorded only so a future reading does not mistake one list for the other.

## 8. Finding — the discrepancy, stated as a discrepancy

**The reference documents seven values and `tv_special` is not among them.** The string `tv_special`
appears **zero times** in the entire page — HTML and embedded spec. So do `cm` and `pv`. The seven
above are the complete documented set as of 2026-11-09.

**This is reported, not resolved.** The repo asked for the page's list without reconciling it to any
remembered list, and that is what finding 7 is. What can be said with the page in hand:

- The reference is titled "beta ver." and carries **no date and no changelog** (see the header), so
  there is no documented history to check a value's addition against.
- Its own versioning policy (finding 7) does not treat a widened value set as a breaking change, so
  the API could have gained values without the version moving off `v2` and without this page
  necessarily being updated.
- **Therefore: if the live API returns a `media_type` outside the seven, the reference is simply
  silent about it.** That is a documentation gap, not a contradiction, and it is not something this
  reading may settle — settling it needs a live call, which this reading is forbidden from making
  (see "How it was read", limitation 5).

---

## What this answers for plan 36 step 4

**Question A4 — is `media_type` obtainable on a recommendation edge node without a second request, a
second field list, or a different endpoint?**

> **The reference does not say.**

Not "no". Not "yes". The page documents every piece of the mechanism separately and never once joins
them:

- it documents brace sub-field syntax on `fields` (finding 1) — one example, no grammar;
- it documents the recommendation edge's `node` as `AnimeForList`, **the schema that defines
  `media_type`** (findings 2, 7);
- it demonstrates brace syntax reaching an *edge node's* own properties on two other fields, in a
  code sample (finding 5);
- and it writes `recommendations{…}`, `related_anime{…}` and `node{…}` **nowhere** (finding 2).

**The distinction that matters here:** *the reference does not document it* is this reading's claim.
*It is not possible* is **not** this reading's claim, and nothing above licenses it. The reference's
own documented mechanism points at `fields=recommendations{media_type}` as the form such a request
would take, on `anime/{anime_id}`, in the same single request — and the reference neither confirms
nor forbids it. Only a live call would settle it, and this reading did not make one.

So the decision the plan has to make is not "yes or no" but **"act on an undocumented form, or
accept the loss"** — and that is the user's call, not a session's. What this file removes is the
option of pretending the reference answered.

**Question B1 — the `media_type` values, as the reference writes them:**

`unknown`, `tv`, `ova`, `movie`, `special`, `ona`, `music`

Seven values, in that order, on `AnimeForList.media_type`, as a prose bullet list and **not** as an
OpenAPI `enum`. No `tv_special`, no `cm`, no `pv`. The repo's `GROUPABLE_MEDIA_TYPES` allowlist
(`src/domain/seriesGrouping.ts`) names two of these seven — `tv` and `movie` — and both are
documented values, spelled exactly as the allowlist spells them.

---

## What the reference does not say

Each of these was searched for across all 16 paths, all 48 schemas and the full
`info.description`, and is **absent**. This list existing is the useful part of the reading.

1. **The grammar of `fields`.** One example and one sentence (finding 1). No statement of maximum
   nesting depth, whether braces may contain braces, whether `node{…}` is a legal path segment,
   whether whitespace is permitted, or what happens when an unknown field is named.
2. **Which fields any endpoint returns by default.** Not documented for a single one of the 16
   paths. "By default, the API doesn’t return all fields" is the whole of it; which ones it *does*
   return is nowhere stated. The three-field node in the example response (finding 2) is an
   example, not a specification.
3. **Whether sub-field selection works on `recommendations` or `related_anime`.** Neither is ever
   shown with braces, and no prose generalises the syntax to edge arrays. The only edge-array
   demonstrations are `authors{…}` and `serialization{…}` on the *manga* endpoint (finding 5).
4. **Any cost, quota or rate limit** (finding 4). Nothing about requests per unit time, nothing
   about field count, nothing about caching.
5. **Whether the seven `media_type` values are exhaustive** (finding 7). Not an `enum`, no "one of
   the following", no "may be extended".
6. **Whether a node can arrive with no `media_type` at all.** `"nullable": false` addresses null,
   not absence; and since (2) is undocumented, absence is undetermined.
7. **Whether `tv_special`, `cm` or `pv` exist** (finding 8). Not mentioned, not excluded.
8. **A document date, a revision history or a changelog.** None on the page, no `Last-Modified`
   header, and the four plausible changelog/spec URLs under `/apiconfig/` all 404. **So the
   staleness of this reference cannot be assessed from the reference.** That is the single most
   important gap here, because it is what makes finding 8 unresolvable on paper: a reference that
   cannot say when it was last correct cannot be read as a complete statement of the API's present
   behaviour.
9. **Any statement that the `authors`/`serialization` code sample is the source of the example
   response beside it.** The pairing is inferred from their sitting on the same operation, and is
   flagged as such in finding 5 rather than relied on.

---

# Appendix A — the `limit` maxima per path, and what `users/{user_name}/animelist` documents

- **Read: 2026-12-05**, for **`prd/65` q1 (plan 79)**, asked alone as that plan's step-0 gate:
  `supabase/functions/mal-import/index.ts`'s `fetchWholeList` passes `limit: 1000`, and **finding 4
  above states the page's only quantitative limit as "The maximum value is 100." (default 100)** —
  stated for "list endpoints" generally. The page budget `prd/65` derives, and whether its defect is
  live or latent, turn on whether that number governs this path. **It does not.**
- **Same source, same method, independently reproduced.** One `curl` of
  https://myanimelist.net/apiconfig/references/api/v2 (HTTP 200, `Cache-Control: no-cache`,
  `Akamai-Cache-Status: NotCacheable from child`, **still no `Last-Modified`**), then the inline
  `__redoc_state` OpenAPI document (84,103 characters at offset 1,212,119) parsed locally and read
  per path. Every quotation below is the page's own bytes.
- **The page is byte-identical in length to the 2026-11-09 read: 1,297,898 bytes, both times.**
  Recorded with a **hash this time, which the first read did not take** —
  `sha256:3977653e430e2eb4e76e1ee349a6a53ec5d287744ed1535e4b5881206ca2cbdd` — so the next reading
  can settle "has it changed" in one command instead of re-reading 1.3 MB. The page still carries no
  date, no changelog and no revision history, so finding 8's silence stands: a matching hash shows
  the bytes did not move between two reads, and says nothing about when the document was last
  correct.

## A1. Finding — the maximum is **1000**, and there are **four** different maxima in the document, not one

`GET /users/{user_name}/animelist`'s `limit` parameter, verbatim from the embedded spec:

```json
{"description": "The maximum value is 1000.\n", "in": "query", "name": "limit", "schema": {"default": 100, "type": "integer"}}
```

**So `limit: 1000` is exactly the documented maximum, and the code is right.** Every path that takes
a `limit`, with what each one documents — read off all 16 paths, not sampled:

| Path | Documented maximum | Where it is stated | `schema.default` |
|---|---|---|---|
| `GET /users/{user_name}/animelist` | **1000** | `description` prose | 100 |
| `GET /users/{user_name}/mangalist` | **1000** | `description` prose | 100 |
| `GET /anime/ranking` | 500 | `description` prose | 100 |
| `GET /anime/season/{year}/{season}` | 500 | `description` prose | 100 |
| `GET /manga/ranking` | 500 | `description` prose | 100 |
| `GET /anime` | 100 | `description` prose | 100 |
| `GET /anime/suggestions` | 100 | `description` prose | 100 |
| `GET /manga` | 100 | `description` prose | 100 |
| `GET /forum/topics` | 100 | **`schema.maximum`, no prose** | 100 |
| `GET /forum/topic/{topic_id}` | 100 | **`schema.maximum`, no prose** | 100 |

⚠️ **This corrects finding 4 above, which is wrong as written.** Its sentence — *"The only
quantitative limit in the document is `limit` on list endpoints (`"The maximum value is 100."`,
default 100)"* — is true of three paths out of ten and generalises a per-path number into a global
one. **The correction is factual and finding 4's conclusion is untouched**: the page still states no
rate limit, no quota and no per-field cost, which is what that finding exists to say and what
`CLAUDE.md` guardrail #3's "self-imposed" half rests on.

**Two things the table makes visible that one number hides.** The maximum is expressed **two
different ways** — prose on eight paths, an OpenAPI `maximum` on the two forum paths, so a reader
checking only `schema` sees no limit at all on the eight that matter. And **`default: 100`
everywhere**, including where the maximum is 500 or 1000: a caller that omits `limit` on the
animelist endpoint gets a tenth of what it may ask for, which is exactly the ten-times page-count
error `prd/65` q1 was asked to rule out. It is ruled out *because the parameter is passed*, not
because the default is generous.

## A2. Finding — `offset` is documented on this path, so a resumable list read needs no URL from the client

```json
{"in": "query", "name": "offset", "schema": {"default": 0, "type": "integer"}}
```

Present on all ten `limit`-taking paths, with no documented maximum. **This is what `prd/65` q4
option (a) needs**: if its q3 ever takes the resumable branch, the cursor can be an integer the Edge
Function turns into its own URL, rather than a client-supplied `paging.next` URL that
`malGetUrlAuthed` would send the user's MAL bearer token to. Recorded now because q1's answer makes
that branch unnecessary today, and the fact would otherwise have to be re-read later.

## A3. Finding — `paging.next` **is** documented, so the import's page loop rests on documented structure

`UserAnimeList` is `{ data: UserAnimeListEdge[] }` `allOf` the shared `List` schema, and `List` is
exactly this:

```json
{"type": "object", "description": "", "properties": {"paging": {"type": "object", "properties": {"previous": {"type": "string"}, "next": {"type": "string"}}}}}
```

So `while (page.paging.next)` is reading a documented field. **Note what is *not* documented: any
bound on how many pages a list can run to**, which is `prd/65`'s whole point — the mechanism is
sanctioned and the budget is ours. (`ForumTopicPaging` is a second, separate paging schema whose
`next`/`previous` are `nullable: true`; `List`'s are not marked nullable, which says nothing useful
either way given finding 9's silence about defaults.)

## A4. Finding — **`fields` is not a documented parameter on this path at all**, and the app passes it

The parameter list for `GET /users/{user_name}/animelist` is, in full: `user_name`, `status`, `sort`,
`limit`, `offset`. **No `fields`.** Same for `GET /users/{user_name}/mangalist` and both forum paths;
`components.parameters` is **empty** (`components` holds only `securitySchemes` and `schemas`), so it
is not a shared reference resolved from elsewhere. The twelve paths that *do* document `fields` are
the anime/manga search, ranking, season, suggestions, detail and user paths.

**And yet `fetchWholeList` sends `fields: 'list_status,num_episodes,media_type'` and the app depends
on it** — `src/repositories/ImportRepository.ts`:45 names those three as what the list call returns,
and plan 54 step 3's untracked-rows report reads `media_type` from exactly this response. Three
things to keep straight about that:

- **The fields themselves are documented on the node's type.** The edge is
  `{ node: AnimeForList, list_status: AnimeListStatus }`, and `AnimeForList` documents **`media_type`**
  (the seven values, finding 7) and **`num_episodes`** ("The total number of episodes of this series.
  If unknown, it is 0."). `list_status` is on the edge by default and needs no asking.
- **What is undocumented is the way to ask for them here**, not the fields' existence. The
  reference's own 200 example for this path returns a three-property node (`id`, `title`,
  `main_picture`), so the endpoint plainly does default to a subset — meaning the `fields` parameter
  is doing real work on a path whose parameter list omits it.
- **This is a documentation gap, reported and not resolved** — limitation 5 above, the same stance
  finding 8 takes. It is worth one line in `prd/65`'s constraints and nothing more: the call works
  today, guardrail #5 already requires failing gracefully if MAL changes, and **the risk is
  specifically silent** — if MAL ever enforced the documented parameter set, `media_type` and
  `num_episodes` would arrive absent rather than as an error, and `groupIntoSeries` would see every
  row as an undecidable type.

## A5. What this appendix does **not** establish

1. **What the live API accepts.** No call was made (no Client ID is in reach of this reading, and
   none was looked for). `limit: 1001` may be clamped, refused or honoured; the reference says only
   what the maximum is.
2. **Whether `limit: 1000` is served as one page of 1000** or silently paginated smaller. The page
   documents the maximum, not the server's behaviour, so `prd/65`'s five-page budget is a budget
   against the documented contract — which is the right thing to derive against and is not the same
   as a measurement.
3. **Whether `fields` is accepted on the animelist path by contract or by tolerance.** A4's gap
   cannot be closed from this document in either direction.
4. **Any date.** Unchanged from the 2026-11-09 read, and the hash above is the only staleness
   handle this source gives.
