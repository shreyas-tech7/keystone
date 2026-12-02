/**
 * Return a same-site path to send the user to after sign in.
 *
 * The callback builds `${origin}${next}`. A value such as "@evil.com" turns
 * that into "https://app@evil.com", which browsers open as evil.com. So only
 * plain paths pass: they must start with one "/" and not "//" or "/\".
 */
export function safeNext(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/") || /^\/[\/\\]/.test(value)) return fallback;
  return value;
}
