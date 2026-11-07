// What an empty list is allowed to say, and when it may offer "Clear filters".
//
// The defect this guards (plan 22e): three of the app's four empty lists hard-coded the *genre*
// filter as the cause, so picking "Movies only" or "24+ episodes" and emptying the For-you list
// produced "No recommendations in this genre" with the genre chip still reading "All genres".
// Naming the wrong control is worse than naming none — it sends the user to the one chip that
// cannot fix it.
//
// Every sentence below is written out by hand from the inputs, never pasted from what the function
// returned: a test that records its implementation's output passes forever and fails the day the
// wording is corrected.
import { emptyListState } from '@/domain/emptyReason';

describe('emptyListState', () => {
  // Nothing was produced in the first place, so no filter is responsible and clearing them would
  // reveal nothing — the button must not appear even though a filter happens to be set.
  it('uses the plain empty message when there was nothing before filtering', () => {
    expect(
      emptyListState({
        anyBeforeFilters: false,
        emptyMessage: 'Watch (and like) a few more shows to get recommendations',
        activeFilters: ['Action', '24+ episodes'],
      }),
    ).toEqual({
      message: 'Watch (and like) a few more shows to get recommendations',
      canClear: false,
    });
  });

  // Rows existed and none is showing, but nothing is filtering: not a state the screens can reach
  // (an unfiltered list that is non-empty before filtering is non-empty after), and it still must
  // not offer a button that would do nothing.
  it('uses the plain empty message when no filter is active', () => {
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: "Nothing to catch up on — you're all caught up!",
        activeFilters: [null, null, null],
      }),
    ).toEqual({ message: "Nothing to catch up on — you're all caught up!", canClear: false });
  });

  it('names the single active filter', () => {
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: 'unused',
        activeFilters: [null, 'Movies only', null],
      }),
    ).toEqual({ message: 'Nothing here matches "Movies only".', canClear: true });
  });

  // Two labels join with "and" and no comma — the sentence a reader would write.
  it('joins two active filters with "and"', () => {
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: 'unused',
        activeFilters: ['Action', null, '24+ episodes'],
      }),
    ).toEqual({ message: 'Nothing here matches "Action" and "24+ episodes".', canClear: true });
  });

  // Three join with commas up to the last pair. "3 genres" is the genre chip's own label for a
  // multi-select, which is the point: the sentence quotes the control as it reads on screen.
  it('joins three active filters with commas and a final "and"', () => {
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: 'unused',
        activeFilters: ['3 genres', 'Series only', '50+ episodes'],
      }),
    ).toEqual({
      message: 'Nothing here matches "3 genres", "Series only" and "50+ episodes".',
      canClear: true,
    });
  });

  // A label that is present but blank is not a filter anyone can see, so it is dropped rather than
  // quoted as an empty pair of quotes.
  it('ignores a blank label', () => {
    expect(
      emptyListState({ anyBeforeFilters: true, emptyMessage: 'nothing yet', activeFilters: ['', null] }),
    ).toEqual({ message: 'nothing yet', canClear: false });
  });
});
