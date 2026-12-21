import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

/**
 * Choices a page remembers between visits (a list's filters, the report
 * controls). The browser keeps them in localStorage, with a copy in a cookie
 * so a loader on the server — the first page someone opens — fetches the same
 * data the page will show.
 */
export const readRemembered = createIsomorphicFn()
  .server((key: string) => {
    const raw = getCookie(key);
    return raw ? decodeURIComponent(raw) : null;
  })
  .client((key: string) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });

const COOKIE_LIMIT = 3000;

/** Call from an effect. */
export function remember(key: string, value: unknown) {
  const json = JSON.stringify(value);
  try {
    localStorage.setItem(key, json);
  } catch {
    /* private window */
  }
  const encoded = encodeURIComponent(json);
  // Too long for a cookie: the loader on the server fetches the default and the page fetches its own.
  document.cookie = encoded.length <= COOKIE_LIMIT ? `${key}=${encoded}; path=/; max-age=31536000; samesite=lax` : `${key}=; path=/; max-age=0`;
}
