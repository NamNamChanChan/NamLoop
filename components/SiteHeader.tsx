import Link from "next/link";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          aria-label="NamLoop home"
          className="transition hover:opacity-80"
        >
          <Logo className="h-8 w-auto" />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
