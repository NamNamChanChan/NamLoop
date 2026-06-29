// Pure, client-safe helpers for working with YouTube URLs and IDs.

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const PATH_SEGMENTS = ["embed", "shorts", "v", "live"];

/**
 * Extract an 11-character YouTube video ID from any common URL form or a bare ID.
 * Supports: watch?v=, youtu.be/, /embed/, /shorts/, /v/, /live/, m. and www. hosts,
 * youtube-nocookie.com, and trailing params (&t=, &list=).
 * Returns null if no valid ID is found.
 */
export function parseVideoId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (VIDEO_ID_RE.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value.includes("://") ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");

  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return id && VIDEO_ID_RE.test(id) ? id : null;
  }

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const v = url.searchParams.get("v");
    if (v && VIDEO_ID_RE.test(v)) return v;

    const [segment, id] = url.pathname.split("/").filter(Boolean);
    if (id && PATH_SEGMENTS.includes(segment) && VIDEO_ID_RE.test(id)) {
      return id;
    }
  }

  return null;
}

/** Parse a YouTube time string ("90", "90s", "1m30s", "1h2m3s") into seconds. */
export function parseTimeParam(value: string | null | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!match || (!match[1] && !match[2] && !match[3])) return null;
  const [, h, m, s] = match;
  return Number(h ?? 0) * 3600 + Number(m ?? 0) * 60 + Number(s ?? 0);
}

/** Read a start time (?t= or ?start=) from a YouTube URL, in seconds. */
export function startSecondsFromUrl(input: string): number | null {
  try {
    const url = new URL(input.includes("://") ? input : `https://${input}`);
    return parseTimeParam(url.searchParams.get("t") ?? url.searchParams.get("start"));
  } catch {
    return null;
  }
}

export type ThumbQuality = "mq" | "hq" | "max";

export function parsePlaylistId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value.includes("://") ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "youtu.be") {
    const list = url.searchParams.get("list");
    if (list && list.length >= 10) return list;
  }

  return null;
}

export function thumbnailUrl(id: string, quality: ThumbQuality = "hq"): string {
  const file =
    quality === "max" ? "maxresdefault" : quality === "mq" ? "mqdefault" : "hqdefault";
  return `https://i.ytimg.com/vi/${id}/${file}.jpg`;
}

export function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}
