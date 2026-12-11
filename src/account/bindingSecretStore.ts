// Native (iOS/Android) half of the MAL OAuth binding-secret store — plan 80 step 5 (prd/80).
//
// WHAT IT HOLDS AND WHY IT IS DELIBERATELY FRAGILE. `mal-oauth-start` returns a one-time secret;
// presenting it back at finalize is what proves the client finishing the flow is the client that
// began it, which is the whole defence against an attacker sending their authorize URL to someone
// else. **It must not outlive the attempt** — so this is a module-level variable and nothing more.
// AsyncStorage would be the wrong call here even though the Supabase session lives there: a
// persisted binding secret survives the flow it belongs to, and the only thing that buys is a
// wider window for it to be read out of storage.
//
// The consequence, stated so it is not mistaken for a bug: **if the OS kills the app while the
// system browser is in front, the secret is gone and finalize fails.** The user retries, which is
// one MAL consent screen. That is the intended trade, and it is also why the pending row's window
// is ten minutes rather than hours — nothing is gained by keeping a staged token pair alive longer
// than the client that can claim it.
//
// Metro resolves `.web.ts` over this file on web builds — see bindingSecretStore.web.ts, which uses
// `sessionStorage` for the same reason (tab-scoped, gone when the tab closes) rather than
// `localStorage`.
let pendingSecret: string | null = null;

/** Keeps the secret `mal-oauth-start` just returned, replacing any earlier one. */
export function rememberBindingSecret(secret: string): void {
  pendingSecret = secret;
}

/**
 * The secret for the flow in progress, or null if there is none.
 *
 * **Reading clears it**, which is not a convenience: the secret is single-use by design, and a
 * value left behind after a failed finalize would be presented again by the next attempt — whose
 * pending row was minted with a *different* secret, so the retry would fail for a reason that looks
 * nothing like the real one. Clearing on read makes "one secret, one attempt" structural instead of
 * something every caller has to remember.
 */
export function takeBindingSecret(): string | null {
  const secret = pendingSecret;
  pendingSecret = null;
  return secret;
}
