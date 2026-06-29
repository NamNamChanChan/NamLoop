"use client";

import { useSyncExternalStore } from "react";
import { FEATURED_LOOPS } from "@/data/featured";
import {
  getRecentsServerSnapshot,
  getRecentsSnapshot,
  subscribeRecents,
} from "@/lib/recents";
import LoopGrid from "./LoopGrid";

export default function RecentLoops() {
  const recents = useSyncExternalStore(
    subscribeRecents,
    getRecentsSnapshot,
    getRecentsServerSnapshot,
  );

  // Show the visitor's recent loops (when any) above the curated featured list,
  // which always remains on the page.
  return (
    <div className="space-y-10">
      {recents.length > 0 && (
        <LoopGrid
          heading="Recently looped"
          items={recents.map((r) => ({ id: r.id, title: r.title, playlistId: r.playlistId }))}
        />
      )}
      <LoopGrid heading="Featured loops" items={FEATURED_LOOPS} />
    </div>
  );
}
