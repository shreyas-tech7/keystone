import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const BoardView = dynamic(() => import("@/components/board/board-view").then((mod) => mod.BoardView), {
  ssr: false,
  loading: () => (
    <div className="grid gap-3 sm:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-64 w-full" />
      ))}
    </div>
  ),
});

export const metadata: Metadata = { title: "Board" };

export default function BoardPage() {
  return <BoardView />;
}
