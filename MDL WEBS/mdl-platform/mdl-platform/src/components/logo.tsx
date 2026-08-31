import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-blue font-display text-base font-bold text-white">
        M
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-sm font-semibold text-ink">MDL Plumbing</span>
        <span className="font-display text-[11px] font-medium tracking-wide text-copper">
          &amp; PROJECTS
        </span>
      </span>
    </div>
  );
}
