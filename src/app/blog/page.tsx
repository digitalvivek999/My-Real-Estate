import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { createClient } from "@/lib/supabase/server";

const BLOG_CATEGORIES = [
  "Mumbai Buying Guides",
  "Mumbai Rental Guides",
  "Mumbai Locality Guides",
  "Property Investment",
  "Maharashtra RERA",
  "Home Loans",
  "Stamp Duty and Registration",
  "Rental Agreements",
  "Commercial Real Estate",
  "Market Updates",
];

export default async function BlogPage() {
  let posts: any[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("blog_posts")
      .select("id, title, slug, category, excerpt, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(24);
    posts = data ?? [];
  } catch {
    posts = [];
  }

  return (
    <div className="min-h-screen bg-espresso text-ivory">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-mocha px-3 py-1 text-xs text-soft-gold uppercase">
          <BookOpen className="h-3.5 w-3.5" /> AashiyanaX Editorial &amp; SEO
          Hub
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory">
          Mumbai &amp; MMR Real Estate Insights
        </h1>

        <div className="mt-6 flex flex-wrap gap-2">
          {BLOG_CATEGORIES.map((cat) => (
            <span
              key={cat}
              className="rounded-full border border-gold/25 bg-mocha/60 px-3 py-1 text-xs text-beige"
            >
              {cat}
            </span>
          ))}
        </div>

        <div className="mt-10">
          {posts.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-beige">
              No published articles yet. Articles require human editorial
              approval before publication.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="glass-panel rounded-2xl p-6 transition hover:border-gold/50"
                >
                  <span className="text-[11px] font-semibold text-gold uppercase">
                    {post.category}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-ivory">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2 text-xs text-beige">{post.excerpt}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
