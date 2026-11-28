"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) {
        setError(authError.message);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Configure Supabase keys in .env.local to enable login."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-4 py-16">
        <div className="glass-panel rounded-2xl p-8">
          <h1 className="font-serif text-3xl font-semibold text-ivory">
            Welcome to {siteConfig.brandName}
          </h1>
          <p className="mt-2 text-sm text-beige">
            Sign in to manage saved properties, listings, or home loan
            applications.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-beige">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-beige">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gold py-2.5 text-sm font-semibold text-espresso transition hover:bg-soft-gold disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-beige">
            New to {siteConfig.brandName}?{" "}
            <Link href="/signup" className="text-soft-gold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
