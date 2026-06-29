import { cache } from "react";

// Server-only: do not import from Client Components.
// YouTube's oEmbed endpoint is keyless and CORS-restricted, so it must be
// called server-side (or via the /api/oembed route handler).

export interface OEmbedData {
  title: string;
  author_name: string;
  author_url: string;
  thumbnail_url: string;
}

/**
 * Fetch a video's oEmbed metadata (title, author, thumbnail).
 * Wrapped in React `cache` so a single request (e.g. generateMetadata + the
 * page) only fetches once. Results are revalidated daily across requests.
 * Returns null for private/removed/invalid videos.
 */
export const getOEmbed = cache(async (id: string): Promise<OEmbedData | null> => {
  try {
    const target = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
    const res = await fetch(`https://www.youtube.com/oembed?url=${target}&format=json`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return (await res.json()) as OEmbedData;
  } catch {
    return null;
  }
});
