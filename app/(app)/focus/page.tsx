import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const FocusView = dynamic(() => import("@/components/focus/focus-view").then((mod) => mod.FocusView), {
  ssr: false,
  loading: () => (
    <div className="grid gap-3 sm:grid-cols-2">
      <Skeleton className="h-72 w-full" />
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    </div>
  ),
});

export const metadata: Metadata = { title: "Focus" };

export default function FocusPage() {
  return <FocusView />;
}
