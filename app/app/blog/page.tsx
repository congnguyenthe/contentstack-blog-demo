import Link from "next/link";
import { getBlogPosts } from "@/lib/contentstack";

export const metadata = {
  title: "Blog | ContentStack Demo",
};

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div>
      <h1 className="text-4xl font-bold mb-2">Blog</h1>
      <p className="text-gray-500 mb-10">Articles pulled from ContentStack CMS</p>

      {posts.length === 0 ? (
        <div className="border border-dashed border-gray-300 rounded-xl p-12 text-center text-gray-400">
          <p className="font-medium mb-1">No posts found</p>
          <p className="text-sm">
            Add entries to the <code className="bg-gray-100 px-1 rounded">blog_post</code> content
            type in your ContentStack stack, or check your credentials in{" "}
            <code className="bg-gray-100 px-1 rounded">.env.local</code>.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {posts.map((post) => (
            <li key={post.url}>
              <Link
                href={`/blog/${post.url}`}
                className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-6 py-6 group"
              >
                <time className="shrink-0 text-sm text-gray-400 pt-0.5 w-36">
                  {new Date(post.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
                <div>
                  <h2 className="font-semibold text-lg group-hover:underline underline-offset-2">
                    {post.title}
                  </h2>
                  {post.summary && (
                    <p className="text-gray-500 text-sm mt-1">{post.summary}</p>
                  )}
                  {post.author && (
                    <p className="text-xs text-gray-400 mt-2">By {post.author}</p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
