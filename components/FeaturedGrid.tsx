import Image from "next/image";
import Link from "next/link";
import { FEATURED_LOOPS } from "@/data/featured";
import { thumbnailUrl } from "@/lib/youtube";

export default function FeaturedGrid() {
  return (
    <section aria-labelledby="featured-heading">
      <h2
        id="featured-heading"
        className="mb-4 text-sm font-medium uppercase tracking-wider text-muted"
      >
        Featured loops
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {FEATURED_LOOPS.map((loop) => (
          <li key={loop.id}>
            <Link
              href={`/loop/${loop.id}`}
              className="group block overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition hover:border-accent hover:shadow-md"
            >
              <div className="relative aspect-video bg-border">
                <Image
                  src={thumbnailUrl(loop.id)}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition group-hover:scale-[1.03]"
                />
              </div>
              <p className="line-clamp-2 px-2.5 py-2 text-sm">{loop.title}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
