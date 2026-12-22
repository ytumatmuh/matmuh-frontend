/**
 * @file Protected files are opened by the browser itself, so nothing but the
 * access cookie can authenticate them, and that cookie dies after an hour while
 * the page stays open. These helpers say whether a link needs the cookie renewed
 * first, and renew it. Only ever call them for something the user just did: each
 * renewal counts as activity on the backend.
 */

import { authClient } from "./auth/auth-client";

const PROTECTED = "/api/uploads/files/";

/** @param {string} href */
export function needsRenewal(href) {
  if (authClient.isFresh() || !href) return false;
  try {
    const { origin, pathname } = new URL(href, window.location.href);
    return origin === window.location.origin && pathname.startsWith(PROTECTED);
  } catch {
    return false;
  }
}

/**
 * Renewing the token sets a new access cookie along the way.
 * @returns {Promise<"signin" | "network" | null>} what went wrong, if anything.
 */
export async function renewSession() {
  if (await authClient.getAccessToken()) return null;
  // Only a refusal ends the session; an unreachable backend leaves its traces.
  return authClient.isAuthenticated() || authClient.hasSessionHint() ? "network" : "signin";
}
