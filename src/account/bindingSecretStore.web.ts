// Web half of the MAL OAuth binding-secret store — plan 80 step 5 (prd/80). See the native file
// (bindingSecretStore.ts) for what the secret is for and why it must not outlive the attempt.
//
// WHY `sessionStorage` AND NOT A MODULE VARIABLE. On web the flow is a popup: `mal-oauth-start` is
// called in the opener, the popup lands on /oauth-complete and postMessages the finalize code back,
// and the opener makes the finalize call. A module variable would be enough for that — but a full
// page reload in the opener during the round trip would drop it, and `sessionStorage` survives one
// while still being scoped to this tab and cleared when the tab closes.
//
// **Not `localStorage`**, which is shared across every tab of the origin and persists indefinitely:
// that would leave a usable binding secret on disk for flows that were abandoned, which is the
// thing the native side's module variable exists to avoid.
//
// `sessionStorage` access is wrapped because it throws rather than returning null when a browser
// blocks storage (Safari private mode historically, and any origin with site data disabled). A
// blocked store means finalize will fail and the user is told to start again, which is the correct
// outcome — far better than an exception escaping into the link flow.
const KEY = 'animetracker.malBindingSecret';

export function rememberBindingSecret(secret: string): void {
  try {
    window.sessionStorage.setItem(KEY, secret);
  } catch {
    // Nothing to do: the finalize call will refuse for want of a secret, and the user retries.
  }
}

/**
 * The secret for the flow in progress, or null. **Reading clears it** — see the native file for why
 * single-use has to be structural rather than remembered by each caller.
 */
export function takeBindingSecret(): string | null {
  try {
    const secret = window.sessionStorage.getItem(KEY);
    window.sessionStorage.removeItem(KEY);
    return secret;
  } catch {
    return null;
  }
}
