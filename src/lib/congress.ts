const BASE = "https://api.congress.gov/v3";
const KEY = process.env.CONGRESS_API_KEY;

export const CURRENT_CONGRESS = 119;

type FetchOpts = {
  revalidate?: number;
  retries?: number;
  timeoutMs?: number;
};

export async function cget<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  opts: FetchOpts = {}
): Promise<T> {
  if (!KEY) throw new Error("CONGRESS_API_KEY is not set in .env.local");

  const { revalidate = 3600, retries = 2, timeoutMs = 15000 } = opts;

  const url = new URL(BASE + path);
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: { "x-api-key": KEY },
        next: { revalidate },
        cache: "force-cache",
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        if (res.status >= 500 && attempt < retries) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
        throw new Error(`Congress API ${res.status} on ${url.pathname}`);
      }
      return (await res.json()) as T;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
    }
  }
  throw lastErr instanceof Error
    ? lastErr
    : new Error("Unknown Congress API error");
}

export function billSlug(congress: number, type: string, number: string | number) {
  return `${congress}/${type.toLowerCase()}/${number}`;
}
