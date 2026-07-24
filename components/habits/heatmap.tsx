"use client";

import { addDays, format, isAfter, startOfWeek } from "date-fns";
import { cn, todayKey } from "@/lib/utils";

export function Heatmap({
  done,
  weeks = 17,
  onToggle,
}: {
  done: Set<string>;
  weeks?: number;
  onToggle: (key: string) => void;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = startOfWeek(addDays(today, -(weeks - 1) * 7), {
    weekStartsOn: 0,
  });
  const todayK = todayKey(today);

  const columns = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(start, w * 7 + d);
      const key = todayKey(date);
      return {
        date,
        key,
        future: isAfter(date, today),
        isDone: done.has(key),
        isToday: key === todayK,
      };
    })
  );

  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {columns.map((cells, i) => (
        <div key={i} className="flex flex-col gap-1">
          {cells.map((c) =>
            c.future ? (
              <span key={c.key} className="h-3 w-3" aria-hidden />
            ) : (
              <button
                key={c.key}
                onClick={() => onToggle(c.key)}
                title={`${format(c.date, "EEE, MMM d")}${c.isDone ? " · done" : ""}`}
                aria-label={`${format(c.date, "PPP")}, ${c.isDone ? "done" : "not done"}`}
                className={cn(
                  "h-3 w-3 rounded-[3px] transition-colors",
                  c.isDone
                    ? "bg-evergreen hover:bg-evergreen/80"
                    : "bg-sage/60 hover:bg-sage",
                  c.isToday && !c.isDone && "ring-2 ring-evergreen/50",
                  c.isToday && c.isDone && "ring-2 ring-amber"
                )}
              />
            )
          )}
        </div>
      ))}
    </div>
  );
}
