// Who is signed in, for the code that only needs their id.
//
// `supabase.auth.getSession()` was being unwrapped in seven places to answer the same two
// questions — "whose rows are these" and "is anyone signed in at all" — and two of those places
// had grown their own private `requireUserId`, identical but for the sentence they throw. The
// duplication is the kind that stays correct until the day it doesn't: a `session?.user.id` that
// one copy coalesces to null and another leaves undefined reads the same in a diff.
//
// The handful of callers that genuinely need the *session* rather than the id still read it
// directly, and should: `src/account/accountRepository.ts` asks whether it is anonymous (that is
// what makes a guest conversion an `updateUser` rather than a `signUp`), and
// `src/repositories/realtime.ts` resubscribes on the session object itself. Narrowing those to an
// id would mean a second read to get the rest back.
import { supabase } from './supabaseClient';
import { UserFacingError } from '@/repositories/errorMessage';

/**
 * The signed-in user's id, or null when nobody is — every per-account read is scoped to this.
 *
 * Null is not an error here: it is the ordinary state of a screen that has rendered before the
 * session has been restored from AsyncStorage, and a read that returns nothing is the right
 * answer in it.
 */
export async function currentUserId(): Promise<string | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user.id ?? null;
}

/**
 * The same id, but a *write* with no signed-in owner is a real error rather than an empty state,
 * so this throws a sentence fit to show the user. Defence in depth behind the UI's own sign-in
 * gates, which is why the message names the thing being attempted ("Sign in to share your list.")
 * — by the time it is reachable, something has gone wrong upstream and the generic version would
 * not say where.
 *
 * A guest *is* signed in: anonymous auth is a real `auth.uid()` with full RLS-scoped read/write
 * (CLAUDE.md §1), so this never stands between a guest and anything.
 */
export async function requireUserId(message: string): Promise<string> {
  const userId = await currentUserId();
  if (!userId) throw new UserFacingError(message);
  return userId;
}
