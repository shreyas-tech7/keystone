import { cn } from "@/lib/utils";

export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={className}
    >
      {/* keystone wedge: wide at top, narrow at base */}
      <path
        d="M4.2 5.5C4.2 4.7 4.8 4 5.6 4h12.8c.8 0 1.4.7 1.4 1.5l-2 13c-.1.9-.9 1.5-1.8 1.5H8c-.9 0-1.7-.6-1.8-1.5l-2-13Z"
        className="fill-evergreen"
      />
      <path
        d="M12 8v8"
        className="stroke-amber"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  size = 28,
  className,
  showWord = true,
}: {
  size?: number;
  className?: string;
  showWord?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Mark size={size} />
      {showWord && (
        <span className="font-display text-lg font-semibold tracking-tight text-ink">
          Keystone
        </span>
      )}
    </span>
  );
}
