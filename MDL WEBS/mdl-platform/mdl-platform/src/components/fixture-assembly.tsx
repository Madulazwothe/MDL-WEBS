"use client";

import { useEffect, useRef, useState } from "react";
import { Bath, ShowerHead, Toilet, type LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

function BasinGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 15 a14 9 0 0 0 28 0" />
      <line x1="3" y1="15" x2="37" y2="15" />
      <line x1="20" y1="24" x2="20" y2="31" />
      <line x1="12" y1="31" x2="28" y2="31" />
      <circle cx="20" cy="9" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

const FIXTURES: {
  key: string;
  label: string;
  Icon: React.ComponentType<LucideProps> | null;
  from: string;
}[] = [
  { key: "bath", label: "Bath", Icon: Bath, from: "opacity-0 -translate-x-8 -translate-y-2 -rotate-6" },
  { key: "shower", label: "Shower", Icon: ShowerHead, from: "opacity-0 -translate-y-8 rotate-3" },
  { key: "toilet", label: "Toilet", Icon: Toilet, from: "opacity-0 translate-y-8 -rotate-3" },
  { key: "basin", label: "Basin", Icon: null, from: "opacity-0 translate-x-8 translate-y-2 rotate-6" },
];

export function FixtureAssembly() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="overflow-hidden rounded-xl border border-steel-light bg-white p-6 sm:p-8">
      <div className="mb-9 max-w-md">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
          Every fitting, precisely placed.
        </h2>
        <p className="mt-1.5 text-sm text-steel">
          Bath, shower, toilet, basin — every job connects into one system, done right the first time.
        </p>
      </div>

      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-10 top-10 h-[3px] -translate-y-1/2 sm:top-12"
          aria-hidden="true"
        >
          <div
            className={cn(
              "relative h-full origin-left bg-copper transition-transform duration-[900ms] ease-out",
              visible ? "scale-x-100" : "scale-x-0"
            )}
            style={{ transitionDelay: visible ? "500ms" : "0ms" }}
          >
            <span className="absolute left-1/3 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-copper-light" />
            <span className="absolute left-2/3 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] bg-copper-light" />
          </div>
        </div>

        <div className="relative flex items-start justify-between gap-2 sm:gap-4">
          {FIXTURES.map((fixture, i) => {
            const Icon = fixture.Icon;
            return (
              <div key={fixture.key} className="flex flex-1 flex-col items-center gap-3">
                <div
                  className={cn(
                    "relative z-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[2.5px] border-brand-blue bg-white text-brand-blue shadow-sm transition-all duration-700 ease-out sm:h-24 sm:w-24",
                    visible ? "translate-x-0 translate-y-0 rotate-0 opacity-100" : fixture.from
                  )}
                  style={{ transitionDelay: visible ? `${i * 150}ms` : "0ms" }}
                >
                  {Icon ? (
                    <Icon className="h-9 w-9 sm:h-10 sm:w-10" strokeWidth={2.2} />
                  ) : (
                    <BasinGlyph className="h-9 w-9 sm:h-10 sm:w-10" />
                  )}
                  <span className="absolute -bottom-1 h-3 w-3 rounded-full border-2 border-white bg-copper" />
                </div>
                <span className="text-xs font-medium text-steel">{fixture.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
