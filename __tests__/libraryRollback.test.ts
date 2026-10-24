// build_plan.md 26f: what `optimisticLibraryUpdate`'s rollback does when there was no cached
// library to roll back to.
//
// The first block is unusual for this suite in that it tests a *dependency*, not our code. That is
// deliberate: the whole fix exists because of one line in @tanstack/query-core, and a comment
// citing a version number rots silently. If a future upgrade makes `setQueryData(key, undefined)`
// clear the entry, these tests fail and the branch in AnimeRepository can be deleted — which is
// exactly the signal a comment cannot give. A real QueryClient is used rather than a mock, since
// mocking the thing under observation would only assert what the mock was told to do.
//
// The second block reads source, like __tests__/shareRepository.test.ts, because the reachable
// behaviour needs a failed Postgres write against a cache that was never populated — a state no
// current screen can produce (see the function's own comment), which is why this was a latent
// class and not a live bug.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { QueryClient } from '@tanstack/react-query';

const KEY = ['library', 'user-1'] as const;

/**
 * A client whose cached entries are cleared when the test ends. Without the clear, the gc timer
 * `setQueryData` schedules (five minutes by default) is an open handle, and Jest hangs after the
 * last assertion passes rather than exiting — a green suite that never returns.
 */
function freshClient(): QueryClient {
  const client = new QueryClient();
  clients.push(client);
  return client;
}

const clients: QueryClient[] = [];
afterEach(() => {
  while (clients.length) clients.pop()!.clear();
});

describe('@tanstack/query-core, on the one behaviour the rollback depends on', () => {
  test('setQueryData with undefined leaves the existing value in place', () => {
    // The mechanism of the bug, stated as the library's own behaviour: an optimistic value written
    // to the cache survives a rollback that passes undefined, so the UI keeps showing a change
    // that failed to commit.
    const client = freshClient();
    client.setQueryData(KEY, [{ id: 'optimistic' }]);

    client.setQueryData(KEY, undefined);

    expect(client.getQueryData(KEY)).toEqual([{ id: 'optimistic' }]);
  });

  test('removeQueries does clear it, which is what the undefined branch calls', () => {
    const client = freshClient();
    client.setQueryData(KEY, [{ id: 'optimistic' }]);

    client.removeQueries({ queryKey: KEY, exact: true });

    expect(client.getQueryData(KEY)).toBeUndefined();
  });

  test('a real previous value rolls back by plain assignment, including an empty library', () => {
    // The other branch, and the reason it cannot simply always removeQueries: a known-empty
    // library is a real answer, and throwing it away would cost a round trip to be told the same
    // thing. `[]` is not undefined, so it writes.
    const client = freshClient();
    client.setQueryData(KEY, []);
    client.setQueryData(KEY, [{ id: 'optimistic' }]);

    client.setQueryData(KEY, []);

    expect(client.getQueryData(KEY)).toEqual([]);
  });
});

describe('AnimeRepository rolls back through the branch, not a bare setQueryData', () => {
  const source = readFileSync(join(__dirname, '..', 'src', 'repositories', 'AnimeRepository.ts'), 'utf8');
  // Comments stripped before the last assertion, for the reason __tests__/backDestination.test.ts
  // strips them: the helper's own header quotes the wrong line in order to explain it, and a test
  // that cannot tell a quotation from a call fails on the documentation of its own fix.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  test('the catch calls the rollback helper', () => {
    expect(source).toContain('rollbackLibrary(key, previous)');
  });

  test('the helper branches on undefined and removes the entry', () => {
    expect(source).toMatch(/previous === undefined\) queryClient\.removeQueries/);
  });

  test('no rollback passes a possibly-undefined value straight to setQueryData', () => {
    // The exact line that was wrong, and the shape the next edit would reach for. Narrow on
    // purpose: `setQueryData` is used legitimately all over this file, so the assertion is about
    // passing `previous` to it unguarded, not about the call existing.
    expect(code).not.toContain('setQueryData(key, previous)');
  });
});
