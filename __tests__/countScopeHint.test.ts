// The one place the app explains why a show carries two numbers — plan 14 step 5, criterion 4.
//
// plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
// Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
// landed all five of its steps.
//
// The dual count is the product's one real idea, and until this line the app stated it per show on
// two screens and nowhere said why it was two numbers. What regresses is not the wording, it is
// the *shape*: a sentence turned into a tooltip, or dropped from one of the two registers, still
// compiles and passes every other suite while telling a phone reader nothing. Both of those are
// what this file holds — a source test for the reason __tests__/firstViewport.test.ts gives.
//
// The hover half is the specific mistake this step exists not to repeat: `useHover` is a no-op off
// web (src/hooks/useHover.ts), so an explanation that only appears on hover is an explanation a
// phone never gets. That was 30d's first item; this is the fix for its fourth.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const source = readFileSync(join(__dirname, '..', 'app/(tabs)/index.tsx'), 'utf8');

/** The source with comments removed, so a comment quoting the sentence cannot satisfy a check. */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (block) => '\n'.repeat((block.match(/\n/g) ?? []).length))
    .replace(/\/\/[^\n]*/g, '');
}

/** Runs of whitespace collapsed to one space — which is what JSX does to a text child split over
 * several source lines, and so is the sentence as a reader actually receives it. */
const rendered = withoutComments(source).replace(/\s+/g, ' ');

const SENTENCE =
  'Seasons and movies are counted separately — one number would hide whichever half you haven’t finished.';

function occurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

describe('the sentence beside the Count scope row', () => {
  it('is rendered once per register, so neither a phone nor a wide window is left without it', () => {
    // Two, derived from the two header/filter registers this screen renders — not from counting
    // what is in the file. A line in one and not the other is the drift plan 14 §4 names.
    expect(occurrences(rendered, SENTENCE)).toBe(2);
  });

  it('states why there are two numbers, not merely that there are', () => {
    // Criterion 4 is that a reader can find out *why*. "counted separately" alone is a restatement
    // of the three chips above it; the clause after the dash is the whole point of the line.
    expect(SENTENCE).toContain('counted separately');
    expect(SENTENCE).toContain('would hide whichever half');
  });

  it('says movies, the word GLOSSARY.md and the chips above it use', () => {
    expect(SENTENCE).toContain('movies');
    expect(SENTENCE.includes('films')).toBe(false);
  });

  it('is plain Text in both registers, not a tooltip or a hover affordance', () => {
    // Each register's sentence is a `<Text style={styles.*ScopeHint}>` / `{styles.scopeHint}` —
    // a node that is always rendered when its block is, with nothing to hover and nothing to
    // dismiss. Checked as "the style is used exactly once each", which is what makes the two
    // <Text> nodes the only place these sentences live.
    expect(occurrences(rendered, 'styles.scopeHint')).toBe(1);
    expect(occurrences(rendered, 'styles.webScopeHint')).toBe(1);
    expect(/<Text style=\{styles\.scopeHint\}>/.test(rendered)).toBe(true);
    expect(/<Text style=\{styles\.webScopeHint\}>/.test(rendered)).toBe(true);
  });

  it('is not itself conditional — nothing is wrapped around the sentence', () => {
    // The claim is about the sentence's *own* wrapper, so the window is the few characters
    // immediately before its opening tag and nothing more. A wider window reaches the sibling
    // scope rows above it and trips on their `onPress`, which is a control's own handler and says
    // nothing about this line — the first version of this test did exactly that.
    //
    // `&&` or a ternary there is the shape that would make the line appear only on hover, only
    // after a press, or only until dismissed. Each sentence's actual preamble is a closing tag and
    // a stripped comment, so an empty result here is the honest one.
    for (const [path, tag] of [
      ['phone', '<Text style={styles.scopeHint}>'],
      ['wide', '<Text style={styles.webScopeHint}>'],
    ]) {
      const wrapper = rendered.slice(Math.max(0, rendered.indexOf(tag) - 16), rendered.indexOf(tag));
      expect([path, /&&|\?/.test(wrapper)]).toEqual([path, false]);
    }
  });

  it('appears with the Count rows it explains, under the Watched X/Y filter', () => {
    // Both sentences sit inside a `statusFilter === 'WATCHED_PARTIAL'` block — the gate that also
    // puts the three scope controls on screen. The lens and its explanation arrive together, which
    // is q2=A: the sentence goes where the control is, not in an About screen far from the numbers.
    expect(occurrences(rendered, "statusFilter === 'WATCHED_PARTIAL' && (")).toBe(2);
    for (const slice of rendered.split(SENTENCE).slice(0, -1)) {
      expect(slice.lastIndexOf("statusFilter === 'WATCHED_PARTIAL' && (")).toBeGreaterThan(
        slice.lastIndexOf('<FlatList'),
      );
    }
  });
});
