"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ServiceIcon } from "@/components/service-icon";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Service } from "@/lib/types";

export function ServicesShowcase({
  services,
  hrefFor,
  ctaHref,
  ctaLabel = "Request a quote →",
}: {
  services: Service[];
  hrefFor: (service: Service) => string;
  ctaHref: string;
  ctaLabel?: string;
}) {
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
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-lg font-semibold text-ink">All services</h3>
        <Link href={ctaHref} className="text-sm font-medium text-brand-blue hover:underline">
          {ctaLabel}
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => (
          <Link
            key={service.id}
            href={hrefFor(service)}
            className={cn(
              "group flex items-start gap-3 rounded-lg border border-steel-light bg-white p-4 transition-all duration-500 ease-out hover:border-brand-blue hover:shadow-sm",
              visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            )}
            style={{ transitionDelay: visible ? `${i * 60}ms` : "0ms" }}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue transition-colors group-hover:bg-brand-blue group-hover:text-white">
              <ServiceIcon icon={service.icon} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-semibold text-ink">{service.name}</span>
                {service.is_new && <Badge tone="warning">New</Badge>}
              </span>
              <span className="mt-0.5 block text-xs text-steel">{service.description}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
