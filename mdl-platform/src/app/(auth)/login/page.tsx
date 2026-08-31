import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { login } from "../actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="overflow-hidden rounded-xl border border-steel-light bg-white shadow-sm">
          <div className="h-1.5 bg-brand-blue" />
          <div className="p-6">
            <h1 className="font-display text-xl font-semibold text-ink">Log in</h1>
            <p className="mt-1 text-sm text-steel">Precision services. Peace of mind.</p>

            {params.notice && (
              <div className="mt-4 rounded-md bg-brand-blue-light px-3 py-2 text-sm text-brand-blue">
                {params.notice}
              </div>
            )}
            {params.error && (
              <div className="mt-4 rounded-md bg-danger-pale px-3 py-2 text-sm text-danger">
                {params.error}
              </div>
            )}

            <form action={login} className="mt-5 space-y-4">
              <input type="hidden" name="next" value={params.next ?? "/dashboard"} />
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required autoComplete="email" />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required autoComplete="current-password" />
              </div>
              <Button type="submit" className="w-full">
                Log in
              </Button>
            </form>
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-steel">
          New customer?{" "}
          <Link
            href={params.next ? `/signup?next=${encodeURIComponent(params.next)}` : "/signup"}
            className="font-medium text-brand-blue hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
