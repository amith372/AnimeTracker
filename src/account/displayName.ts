// The live half of plan 6's greeting — feeds the current Supabase session into the pure resolver
// in src/domain/displayName.ts. Split for the usual reason (see CLAUDE.md's state/reactivity
// model): the decision is pure and unit-tested, the session subscription is not.
import { resolveDisplayName } from '@/domain/displayName';
import { useAccountSession } from '@/account/accountRepository';

/**
 * The name to greet the signed-in user by, for the web sidebar.
 *
 * `loading` is distinct from a null name on purpose: the sidebar renders nothing at all while the
 * session resolves, rather than flashing "Guest" and then correcting itself a moment later. A
 * greeting that changes who it is addressing is worse than one that arrives a beat late.
 *
 * **Reads nothing from `user_metadata`, deliberately** — plan 31 step 4 stopped storing
 * `mal_username` there (MAL §3(c); `CLAUDE.md` guardrail #6 and `prd/15-server-side-storage.md`),
 * and this hook stopped reading it in the same step so a session minted before that change cannot
 * still paint a MAL username out of its cached metadata. The session's own email and anonymous
 * flag are all this needs, and both are already in memory: no network call of its own.
 */
export function useDisplayName(): { name: string | null; loading: boolean } {
  const { session, loading } = useAccountSession();

  if (loading) return { name: null, loading: true };
  if (!session) return { name: null, loading: false };

  return {
    name: resolveDisplayName({
      isAnonymous: session.user.is_anonymous ?? false,
      email: session.user.email,
    }),
    loading: false,
  };
}
