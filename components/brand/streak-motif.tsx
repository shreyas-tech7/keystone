import { cn } from "@/lib/utils";

// Deterministic "contribution grid" motif — echoes the habit-streak signature.
// Values 0-4 map to increasing evergreen intensity, with a few amber accents.
const GRID: number[][] = [
  [0, 1, 2, 0, 3, 4, 2, 1, 0, 2, 3, 1],
  [1, 3, 4, 2, 1, 2, 0, 3, 4, 1, 0, 2],
  [2, 0, 1, 3, 4, 3, 2, 1, 2, 4, 3, 0],
  [0, 2, 3, 1, 2, 0, 4, 3, 1, 0, 2, 1],
  [3, 1, 0, 2, 3, 4, 1, 0, 2, 3, 1, 4],
];

const AMBER = new Set(["1-2", "2-9", "4-11", "0-5"]);

export function StreakMotif({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-flow-col gap-1.5", className)} aria-hidden>
      {GRID[0].map((_, col) => (
        <div key={col} className="grid gap-1.5">
          {GRID.map((row, r) => {
            const level = row[col];
            const amber = AMBER.has(`${r}-${col}`);
            return (
              <span
                key={r}
                className={cn(
                  "h-3.5 w-3.5 rounded-[3px]",
                  amber ? "bg-amber" : "bg-white"
                )}
                style={{ opacity: 0.12 + level * 0.2 }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
