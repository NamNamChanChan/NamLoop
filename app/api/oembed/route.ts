import { getOEmbed } from "@/lib/oembed";
import { parseVideoId } from "@/lib/youtube";

// Client-accessible proxy for YouTube oEmbed (which is CORS-restricted),
// used by the queue to label videos with their titles.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = parseVideoId(searchParams.get("id") ?? "");
  if (!id) {
    return Response.json({ error: "invalid id" }, { status: 400 });
  }

  const data = await getOEmbed(id);
  if (!data) {
    return Response.json({ error: "not found" }, { status: 404 });
  }

  return Response.json({ title: data.title, author: data.author_name });
}
