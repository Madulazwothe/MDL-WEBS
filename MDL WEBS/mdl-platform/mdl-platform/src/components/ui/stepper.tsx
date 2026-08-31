import { cn } from "@/lib/utils";

interface Stage {
  key: string;
  label: string;
}

/**
 * Progress shown as a run of pipe joints: each completed coupling fills
 * copper, the current fitting glows brand blue, the rest wait in steel.
 */
export function PipeStepper({ stages, currentKey }: { stages: Stage[]; currentKey: string }) {
  const currentIndex = Math.max(
    stages.findIndex((s) => s.key === currentKey),
    0
  );

  return (
    <div className="flex w-full items-start" role="list" aria-label="Job progress">
      {stages.map((stage, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        const last = i === stages.length - 1;

        return (
          <div key={stage.key} className={cn("flex items-center", !last && "flex-1")}>
            <div className="flex flex-col items-center gap-1.5" role="listitem">
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[3px] font-mono text-[11px] font-semibold",
                  done && "border-copper bg-copper text-white",
                  active && "border-brand-blue bg-brand-blue text-white",
                  !done && !active && "border-steel-light bg-white text-steel"
                )}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={cn(
                  "whitespace-nowrap text-[11px] font-medium",
                  done || active ? "text-ink" : "text-steel"
                )}
              >
                {stage.label}
              </span>
            </div>
            {!last && (
              <div className="relative mx-1 mb-5 h-[3px] flex-1" aria-hidden="true">
                <div className={cn("absolute inset-0 rounded-full", done ? "bg-copper" : "bg-steel-light")} />
                <div
                  className={cn(
                    "absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px]",
                    done ? "bg-copper" : "bg-steel-light"
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
