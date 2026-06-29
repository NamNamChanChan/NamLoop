import Image from "next/image";
import Link from "next/link";
import { thumbnailUrl } from "@/lib/youtube";

export interface LoopGridItem {
  id: string;
  title: string;
  playlistId?: string;
}

export default function LoopGrid({
  heading,
  items,
}: {
  heading: string;
  items: LoopGridItem[];
}) {
  const headingId = `loop-grid-${heading.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={headingId}>
      <h2
        id={headingId}
        className="mb-4 text-sm font-medium uppercase tracking-wider text-muted"
      >
        {heading}
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.playlistId ? `/loop/${item.id}?ytPlaylist=${encodeURIComponent(item.playlistId)}` : `/loop/${item.id}`}
              className="group block overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition hover:border-accent hover:shadow-md"
            >
              <div className="relative aspect-video bg-border">
                <Image
                  src={thumbnailUrl(item.id)}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition group-hover:scale-[1.03]"
                />
              </div>
              <p className="line-clamp-2 px-2.5 py-2 text-sm">{item.title}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
