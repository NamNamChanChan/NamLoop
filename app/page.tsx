import FeaturedGrid from "@/components/FeaturedGrid";
import UrlInput from "@/components/UrlInput";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-12 text-center sm:py-16">
        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Test your YouTube video on <span className="text-accent">endless loop.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-muted">
          A testing tool for developers and marketers &mdash; loop a whole video or just an A-B
          segment, adjust speed, and queue more. For development and marketing-test purposes only.
        </p>
        <div className="mx-auto mt-6 max-w-2xl">
          <UrlInput autoFocus />
        </div>
        <p className="mt-3 text-xs text-muted">
          Plays through the official YouTube embed &mdash; no ad blocker needed.
        </p>
      </section>

      <section className="pb-12">
        <FeaturedGrid />
      </section>

      <section className="border-t border-border py-10">
        <h2 className="text-sm font-medium uppercase tracking-wider text-muted">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          <Step n={1} title="Paste a link" body="Drop in any YouTube URL or 11-character video ID." />
          <Step
            n={2}
            title="It loops"
            body="The video restarts the instant it ends — no end screen, no manual replay."
          />
          <Step
            n={3}
            title="Fine-tune"
            body="Set an A-B segment, change speed, and build a queue. Settings live in the URL, so links are shareable."
          />
        </ol>
      </section>
    </div>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <li className="rounded-xl border border-border bg-surface p-4">
      <span className="grid size-8 place-items-center rounded-full bg-accent/10 font-semibold text-accent">
        {n}
      </span>
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </li>
  );
}
