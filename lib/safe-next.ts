const PLACEHOLDER_ORIGIN = "http://same-site.invalid";
const DOT_STEP = /(^|\/)(\.|%2e){1,2}(\/|\?|#|$)/i;

// Returns a same-site path for a redirect, or the fallback.
// Control characters and backslashes are rejected first because the URL
// parser strips tab, CR and LF and reads "\" as "/", so "/\t/evil.com"
// would otherwise become "//evil.com". Plain and encoded dot steps are
// rejected because the parser resolves them, so "/..//evil.com" would also
// become "//evil.com". A result path that starts with "//" or "/\" is
// rejected as a last check.
export function safeNext(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/")) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  if (DOT_STEP.test(value)) return fallback;
  let parsed: URL;
  try {
    parsed = new URL(value, PLACEHOLDER_ORIGIN);
  } catch {
    return fallback;
  }
  if (parsed.origin !== PLACEHOLDER_ORIGIN) return fallback;
  if (/^\/[\/\\]/.test(parsed.pathname)) return fallback;
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}
