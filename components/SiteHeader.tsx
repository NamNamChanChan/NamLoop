import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { IconRepeat } from "./icons";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight transition hover:opacity-80"
        >
          <span className="grid size-7 place-items-center rounded-md bg-accent text-accent-foreground">
            <IconRepeat className="size-4" />
          </span>
          <span className="text-lg">
            Nam<span className="text-accent">Loop</span>
          </span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
