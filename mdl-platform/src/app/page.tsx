import { redirect } from "next/navigation";
import { BadgeCheck, Clock, Phone, ShieldCheck, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getServices } from "@/lib/data";
import { Logo } from "@/components/logo";
import { LinkButton } from "@/components/ui/link-button";
import { buttonBaseClasses, buttonSizeClasses, buttonVariantClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FixtureAssembly } from "@/components/fixture-assembly";
import { ServicesShowcase } from "@/components/services-showcase";

const TRUST_ITEMS = [
  { icon: Wallet, label: "No hidden fees" },
  { icon: Clock, label: "Call-out fee included" },
  { icon: ShieldCheck, label: "2–3 month guarantee" },
  { icon: BadgeCheck, label: "CIPC registered" },
];

export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");

  const services = await getServices();

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-20 border-b border-steel-light bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <LinkButton href="/login" variant="ghost" size="sm">
              Log in
            </LinkButton>
            <LinkButton href="/signup" size="sm">
              Get a quote
            </LinkButton>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-copper">
            We&apos;re here every day
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl">
            Precision plumbing services. Peace of mind.
          </h1>
          <p className="mt-4 text-base text-steel sm:text-lg">
            From a dripping tap to a full renovation — create an account to request a quote and track every
            job online, start to finish.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/signup" size="md">
              Request a quote
            </LinkButton>
            <a
              href="tel:0835602177"
              className={cn(buttonBaseClasses, buttonVariantClasses.secondary, buttonSizeClasses.md)}
            >
              <Phone className="h-4 w-4" />
              083 560 2177
            </a>
          </div>
        </div>
      </section>

      <section className="border-y border-steel-light bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-4 sm:px-6">
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-sm font-medium text-ink">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <FixtureAssembly />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <ServicesShowcase
          services={services}
          hrefFor={(s) => `/signup?next=${encodeURIComponent(`/customer/quotes/new?service=${s.slug}`)}`}
          ctaHref="/signup"
          ctaLabel="Create an account →"
        />
      </section>

      <footer className="border-t border-steel-light bg-white py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Logo />
          <div className="mt-5 grid gap-2 text-sm text-steel sm:grid-cols-3">
            <p>083 560 2177 · 064 841 7570</p>
            <p>Thohoyandou &amp; surrounding areas</p>
            <p>CIPC 2025/506937/07</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
