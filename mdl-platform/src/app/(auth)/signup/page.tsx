import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { signup } from "../actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="overflow-hidden rounded-xl border border-steel-light bg-white shadow-sm">
          <div className="h-1.5 bg-copper" />
          <div className="p-6">
            <h1 className="font-display text-xl font-semibold text-ink">Create your account</h1>
            <p className="mt-1 text-sm text-steel">Request quotes and track your jobs online.</p>

            {params.error && (
              <div className="mt-4 rounded-md bg-danger-pale px-3 py-2 text-sm text-danger">
                {params.error}
              </div>
            )}

            <form action={signup} className="mt-5 space-y-4">
              <input type="hidden" name="next" value={params.next ?? "/dashboard"} />
              <div>
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" name="full_name" required autoComplete="name" />
              </div>
              <div>
                <Label htmlFor="phone">Phone number</Label>
                <Input id="phone" name="phone" type="tel" placeholder="083 560 2177" autoComplete="tel" />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required autoComplete="email" />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>
              <Button type="submit" className="w-full">
                Create account
              </Button>
            </form>
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-steel">
          Already have an account?{" "}
          <Link
            href={params.next ? `/login?next=${encodeURIComponent(params.next)}` : "/login"}
            className="font-medium text-brand-blue hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
