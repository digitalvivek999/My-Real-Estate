"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      if (authError) {
        setError(authError.message);
      } else {
        setMessage(
          "Account created! Please check your email to verify your address."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Configure Supabase keys in .env.local to enable signup."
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
            Join {siteConfig.brandName}
          </h1>
          <p className="mt-2 text-sm text-beige">
            Create your account for Mumbai &amp; MMR property discovery and home
            finance assistance.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-4 rounded-xl border border-gold/40 bg-mocha p-3 text-xs text-soft-gold">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-beige">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                placeholder="Aarav Sharma"
              />
            </div>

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
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gold/25 bg-espresso/80 px-4 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
                placeholder="Minimum 8 characters"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gold py-2.5 text-sm font-semibold text-espresso transition hover:bg-soft-gold disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-beige">
            Already have an account?{" "}
            <Link href="/login" className="text-soft-gold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
