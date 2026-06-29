import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl">
          NamLoop plays videos on repeat using YouTube&rsquo;s official embedded player &mdash; no
          downloads, no proxies. A testing tool for developers and marketers. Not affiliated with
          YouTube.
        </p>
        <nav className="shrink-0">
          <Link href="/terms" className="font-medium transition hover:text-foreground">
            Terms &amp; Legal
          </Link>
        </nav>
      </div>
    </footer>
  );
}
