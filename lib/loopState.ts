import { parseVideoId } from "./youtube";

// All loop/playback state is encoded in the URL so links are shareable.

export type LoopMode = "one" | "all";

export interface LoopState {
  a: number | null; // A marker (seconds) — start of A-B loop
  b: number | null; // B marker (seconds) — end of A-B loop
  rate: number; // playback rate
  list: string[]; // queue of video IDs (always at least one)
  index: number; // current index into `list`
  loop: LoopMode; // "one" = repeat current video, "all" = play through queue
}

export const DEFAULT_RATE = 1;

export function defaultLoopState(id: string): LoopState {
  return { a: null, b: null, rate: DEFAULT_RATE, list: [id], index: 0, loop: "one" };
}

/** Parse loop state from a URL search string, falling back to `fallbackId`. */
export function readLoopState(search: string, fallbackId: string): LoopState {
  const p = new URLSearchParams(search);

  const parsedList = (p.get("list") ?? "")
    .split(",")
    .map((s) => parseVideoId(s))
    .filter((id): id is string => id !== null);
  const list = parsedList.length > 0 ? parsedList : [fallbackId];

  let index = Number(p.get("i") ?? "0");
  if (!Number.isInteger(index) || index < 0 || index >= list.length) index = 0;

  const a = numOrNull(p.get("a"));
  const b = numOrNull(p.get("b"));
  const rate = numOrNull(p.get("rate")) ?? DEFAULT_RATE;
  const loop: LoopMode = p.get("loop") === "all" ? "all" : "one";

  return { a, b, rate, list, index, loop };
}

export function currentVideoId(state: LoopState): string {
  return state.list[state.index] ?? state.list[0];
}

/** Serialize loop state to a URL search string (including leading "?", or ""). */
export function buildSearch(state: LoopState): string {
  const p = new URLSearchParams();
  if (state.list.length > 1) {
    p.set("list", state.list.join(","));
    p.set("i", String(state.index));
  }
  if (state.a != null) p.set("a", round(state.a));
  if (state.b != null) p.set("b", round(state.b));
  if (state.rate !== DEFAULT_RATE) p.set("rate", String(state.rate));
  if (state.loop === "all") p.set("loop", "all");
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Full shareable path for a given loop state. */
export function buildLoopHref(state: LoopState): string {
  return `/loop/${currentVideoId(state)}${buildSearch(state)}`;
}

function numOrNull(v: string | null): number | null {
  if (v == null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function round(n: number): string {
  return (Math.round(n * 100) / 100).toString();
}
