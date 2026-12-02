// Campaign attribution: utm_source, utm_campaign and click_id are read from the
// entry URL, kept in sessionStorage for the visit, and appended to every
// comparison link so they survive navigation between pages and steps.

export const ATTRIBUTION_KEYS = ["utm_source", "utm_campaign", "click_id"] as const;
export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

const STORAGE_KEY = "clearlane:attribution";

function readStored(): Attribution {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

/** Reads params from the current URL, merges them over stored values, and persists the result. */
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const fromUrl: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = params.get(key);
    if (value) fromUrl[key] = value.slice(0, 200);
  }
  const merged = { ...readStored(), ...fromUrl };
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    /* storage unavailable (private mode); URL params still flow through links */
  }
  return merged;
}

/** Appends attribution params to an internal href, keeping any existing query and hash. */
export function withAttribution(href: string, attribution: Attribution): string {
  const entries = ATTRIBUTION_KEYS.filter((k) => attribution[k]).map((k) => [k, attribution[k] as string]);
  if (entries.length === 0) return href;
  const [beforeHash, hash = ""] = href.split("#");
  const [path, query = ""] = beforeHash.split("?");
  const params = new URLSearchParams(query);
  for (const [k, v] of entries) params.set(k, v);
  return `${path}?${params.toString()}${hash ? `#${hash}` : ""}`;
}
