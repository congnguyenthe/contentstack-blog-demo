import { notFound } from "next/navigation";
import Link from "next/link";
import { getBlogPost, getBlogPosts } from "@/lib/contentstack";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.url }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} | ContentStack Demo`,
    description: post.summary,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) notFound();

  return (
    <article>
      <Link
        href="/blog"
        className="text-sm text-gray-400 hover:text-gray-700 transition-colors mb-8 inline-block"
      >
        ← Back to Blog
      </Link>

      <header className="mb-10 pb-8 border-b border-gray-100">
        <h1 className="text-4xl font-bold tracking-tight mb-4">{post.title}</h1>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          {post.author && <span>By {post.author}</span>}
          {post.date && (
            <time>
              {new Date(post.date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          )}
        </div>
        {post.summary && (
          <p className="mt-4 text-lg text-gray-500 leading-relaxed">{post.summary}</p>
        )}
      </header>

      {post.cover_image?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.cover_image.url}
          alt={post.title}
          className="w-full rounded-xl mb-10 object-cover max-h-96"
        />
      )}

      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: post.body }}
      />
    </article>
  );
}
