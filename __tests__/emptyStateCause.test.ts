// Reads the screen sources, the same way __tests__/sectionLabel.test.ts does and for the same
// reason: the property at stake is "no screen hard-codes one cause for an emptiness it cannot
// tell apart", which is a claim about the files, not about one render.
//
// What it guards (plan 22e):
//   - Discover showed "everything's already in your library" for a nonsense search, because
//     useDiscoverResults returns [] both when MyAnimeList found nothing and when the tracked
//     filter removed everything. DiscoverState now carries `allTracked` to separate them.
//   - Recommendations named the genre filter for emptiness the type or length filter caused, and
//     offered no way to clear any of them.
//   - "Your session expired. Sign in again to continue." rendered in a view whose only buttons
//     were Try again and Back, on a screen whose error branch had just removed the ⋯ menu.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

describe('Discover tells its two empty results apart', () => {
  const repository = read('src/repositories/DiscoverRepository.ts');
  const screen = read('app/(tabs)/discover.tsx');

  // The flag has to be set from the *unfiltered* array, which is the only place that distinction
  // still exists — once the filter has run, both cases are an empty list.
  it('sets allTracked from results the tracked filter removed', () => {
    expect(repository).toContain('allTracked: boolean');
    expect(repository).toMatch(/allTracked: state\.series\.length > 0 && shown\.length === 0/);
    expect(repository).toMatch(/allTracked: pages\.length > 0 && shown\.length === 0/);
  });

  it('gives the results grid a message for each cause and picks between them', () => {
    expect(screen).toContain('allTrackedMessage');
    expect(screen).toMatch(/state\.allTracked \? allTrackedMessage : emptyMessage/);
  });

  // The old copy claimed a cause the screen could not know. A zero-result search must not assert
  // the library is the reason.
  it('no longer blames the library for every empty search', () => {
    expect(screen).not.toContain("Nothing new here — everything's already in your library");
  });
});

describe('Recommendations name the filter that emptied the list', () => {
  const screen = read('app/(tabs)/recommend.tsx');

  // All three filters that can hide a row are offered to the decider; the sort is not, because it
  // reorders rather than removes (see clearFilters' comment).
  it('passes every hiding filter to emptyListState', () => {
    expect(screen).toContain('import { emptyListState');
    expect(screen).toMatch(/selectedGenres\.length === 0 \? null : genreButtonLabel/);
    expect(screen).toMatch(/typeFilter === 'ALL' \? null : TYPE_FILTER_LABELS\[typeFilter\]/);
    expect(screen).toMatch(/minEpisodes === 0 \? null : MIN_EPISODE_LABELS\[minEpisodes\]/);
  });

  it('clears the three hiding filters and leaves the sort alone', () => {
    const body = screen.slice(screen.indexOf('const clearFilters'), screen.indexOf('const activeForYouFilters'));
    expect(body).toContain('setSelectedGenres([])');
    expect(body).toContain("setTypeFilter('ALL')");
    expect(body).toContain('setMinEpisodes(0)');
    expect(body).not.toContain('setSortMode');
  });

  // Four copies of the empty state became one component; the genre-only wording is gone from all
  // of them, in both registers and on both tabs.
  it('draws every empty list through the one component', () => {
    expect(screen).not.toContain('No recommendations in this genre');
    expect(screen).not.toContain('Nothing to catch up on in this genre');
    expect(screen).not.toContain('genreFiltered');
    expect((screen.match(/<EmptyList /g) ?? []).length).toBe(4);
  });
});

describe('"Sign in again" has something on screen that signs you in', () => {
  // The message comes from one predicate; so does the button, so the two cannot drift apart.
  it('exports the predicate the message is chosen by', () => {
    expect(read('src/repositories/errorMessage.ts')).toContain('export function isSessionError');
  });

  it.each(['app/(tabs)/index.tsx', 'app/(tabs)/recommend.tsx'])(
    '%s routes a session failure to Account',
    (file) => {
      const source = read(file);
      expect(source).toContain('isSessionError');
      expect(source).toContain("secondaryLabel: 'Go to Account'");
      expect(source).toContain("onSecondary: () => router.push('/onboarding/account')");
    },
  );
});
