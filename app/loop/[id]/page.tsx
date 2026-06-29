import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readLoopState } from "@/lib/loopState";
import { getOEmbed } from "@/lib/oembed";
import { parseVideoId, thumbnailUrl } from "@/lib/youtube";
import LoopClient from "./LoopClient";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const videoId = parseVideoId(id);
  if (!videoId) return { title: "Not found" };

  const data = await getOEmbed(videoId);
  const title = data?.title ?? "YouTube video";
  const description = data
    ? `Loop “${data.title}” by ${data.author_name} endlessly and ad-free — with A-B repeat, speed control, and a queue.`
    : "Loop any YouTube video endlessly and ad-free.";
  const image = thumbnailUrl(videoId, "max");
  const url = `/loop/${videoId}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} — NamLoop`,
      description,
      url,
      type: "video.other",
      images: [{ url: image, width: 1280, height: 720 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — NamLoop`,
      description,
      images: [image],
    },
  };
}

export default async function LoopPage({ params, searchParams }: Props) {
  const { id } = await params;
  const videoId = parseVideoId(id);
  if (!videoId) notFound();

  // Parse shareable state from the URL server-side so the first render matches
  // the client (no hydration mismatch, no window read on mount).
  const sp = await searchParams;
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === "string") usp.set(key, value);
    else if (Array.isArray(value) && typeof value[0] === "string") usp.set(key, value[0]);
  }

  const data = await getOEmbed(videoId);
  const initialState = readLoopState(usp.toString(), videoId);
  const ytPlaylist = typeof sp.ytPlaylist === "string" ? sp.ytPlaylist : null;
  return <LoopClient initialState={initialState} initialTitle={data?.title ?? null} initialPlaylistId={ytPlaylist} />;
}
