import Link from "next/link";
import { getHomePage, getBlogPosts } from "@/lib/contentstack";

// Fallback content shown when ContentStack is not yet configured
const FALLBACK_HERO = {
  hero_title: "Welcome to ContentStack Demo",
  hero_subtitle:
    "A modern headless CMS demo built with Next.js and ContentStack. Add your API credentials to start pulling real content.",
  cta_text: "Read the Blog",
  cta_link: "/blog",
};

export default async function Home() {
  const [homePage, posts] = await Promise.all([getHomePage(), getBlogPosts()]);

  const hero = homePage ?? FALLBACK_HERO;
  const recentPosts = posts.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="py-20 text-center border-b border-gray-100">
        <h1 className="text-5xl font-bold tracking-tight mb-4">{hero.hero_title}</h1>
        <p className="text-xl text-gray-500 max-w-xl mx-auto mb-8">
          {hero.hero_subtitle}
        </p>
        <Link
          href={hero.cta_link}
          className="inline-block bg-gray-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          {hero.cta_text}
        </Link>
      </section>

      {/* Recent Posts */}
      {recentPosts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-8">Recent Posts</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((post) => (
              <Link
                key={post.url}
                href={`/blog/${post.url}`}
                className="block border border-gray-200 rounded-xl p-6 hover:border-gray-400 transition-colors"
              >
                <p className="text-xs text-gray-400 mb-2">
                  {new Date(post.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <h3 className="font-semibold text-lg mb-2 leading-snug">{post.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-3">{post.summary}</p>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/blog" className="text-sm font-medium text-gray-600 hover:text-gray-900 underline underline-offset-2">
              View all posts →
            </Link>
          </div>
        </section>
      )}

      {/* Setup banner shown when no CMS content is available */}
      {!homePage && (
        <section className="mt-16 bg-amber-50 border border-amber-200 rounded-xl p-6">
          <h2 className="font-semibold text-amber-900 mb-2">Setup Required</h2>
          <p className="text-amber-800 text-sm mb-3">
            Copy <code className="bg-amber-100 px-1 rounded">.env.local.example</code> to{" "}
            <code className="bg-amber-100 px-1 rounded">.env.local</code> and fill in your
            ContentStack credentials to load real content.
          </p>
          <p className="text-amber-700 text-xs font-mono">
            CONTENTSTACK_API_KEY · CONTENTSTACK_DELIVERY_TOKEN · CONTENTSTACK_ENVIRONMENT
          </p>
        </section>
      )}
    </div>
  );
}
