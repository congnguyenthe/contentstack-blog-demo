/**
 * ContentStack Seed Script
 * Creates content types + sample entries and publishes them.
 *
 * Usage:
 *   node scripts/seed.mjs
 *
 * Requires in .env.local:
 *   CONTENTSTACK_API_KEY
 *   CONTENTSTACK_MANAGEMENT_TOKEN
 *   CONTENTSTACK_ENVIRONMENT
 */

import { readFileSync } from "fs";
import { resolve } from "path";

// Load .env.local manually
const envPath = resolve(process.cwd(), ".env.local");
const env = Object.fromEntries(
  readFileSync(envPath, "utf-8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
);

const API_KEY = env.CONTENTSTACK_API_KEY;
const MANAGEMENT_TOKEN = env.CONTENTSTACK_MANAGEMENT_TOKEN;
const ENVIRONMENT = env.CONTENTSTACK_ENVIRONMENT;

if (!API_KEY || !MANAGEMENT_TOKEN || !ENVIRONMENT) {
  console.error(
    "Missing required env vars: CONTENTSTACK_API_KEY, CONTENTSTACK_MANAGEMENT_TOKEN, CONTENTSTACK_ENVIRONMENT"
  );
  process.exit(1);
}

const BASE = "https://api.contentstack.io/v3";

const headers = () => ({
  "Content-Type": "application/json",
  api_key: API_KEY,
  authorization: MANAGEMENT_TOKEN,
});

async function cma(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw Object.assign(new Error(json.error_message ?? JSON.stringify(json)), { status: res.status, json });
  return json;
}

// ── helpers ──────────────────────────────────────────────────────────────────

async function upsertContentType(uid, schema) {
  try {
    await cma("GET", `/content_types/${uid}`);
    console.log(`  ✓ Content type '${uid}' already exists, skipping.`);
  } catch (err) {
    if (err.status === 422 || err.status === 404 || err.json?.error_code === 118) {
      console.log(`  + Creating content type '${uid}'...`);
      await cma("POST", `/content_types`, { content_type: schema });
      console.log(`  ✓ Created '${uid}'.`);
    } else {
      throw err;
    }
  }
}

async function createAndPublish(contentTypeUid, entryData, title) {
  console.log(`  + Creating entry: "${title}"...`);
  try {
    const { entry } = await cma("POST", `/content_types/${contentTypeUid}/entries?locale=en`, { entry: entryData });
    await cma("POST", `/content_types/${contentTypeUid}/entries/${entry.uid}/publish`, {
      entry: { environments: [ENVIRONMENT], locales: ["en"] },
      locale: "en",
      version: 1,
    });
    console.log(`  ✓ Published "${title}" (${entry.uid})`);
    return entry;
  } catch (err) {
    console.error(`  ✗ Failed to create "${title}":`, err.message);
  }
}

// ── Content Type schemas ──────────────────────────────────────────────────────

const HOME_CT = {
  uid: "home",
  title: "Home",
  description: "Homepage hero content",
  schema: [
    { uid: "title", data_type: "text", display_name: "Title", mandatory: true, unique: true },
    { uid: "hero_title", data_type: "text", display_name: "Hero Title", mandatory: true },
    { uid: "hero_subtitle", data_type: "text", display_name: "Hero Subtitle" },
    { uid: "cta_text", data_type: "text", display_name: "CTA Button Text" },
    { uid: "cta_link", data_type: "text", display_name: "CTA Link" },
  ],
};

const BLOG_POST_CT = {
  uid: "blog_post",
  title: "Blog Post",
  description: "Blog articles",
  schema: [
    { uid: "title", data_type: "text", display_name: "Title", mandatory: true, unique: true },
    { uid: "url", data_type: "text", display_name: "URL Slug", mandatory: true, unique: true },
    { uid: "summary", data_type: "text", display_name: "Summary" },
    { uid: "body", data_type: "text", display_name: "Body (HTML)", field_metadata: { multiline: true } },
    { uid: "date", data_type: "isodate", display_name: "Date" },
    { uid: "author", data_type: "text", display_name: "Author" },
  ],
};

// ── Sample entries ────────────────────────────────────────────────────────────

const HOME_ENTRY = {
  title: "Home",
  hero_title: "Content-First Experiences with ContentStack",
  hero_subtitle:
    "This demo site is fully powered by ContentStack — a headless CMS that lets your team manage content independently from code.",
  cta_text: "Explore the Blog",
  cta_link: "/blog",
};

const BLOG_POSTS = [
  {
    title: "What Is a Headless CMS and Why Does It Matter?",
    url: "what-is-a-headless-cms",
    summary:
      "Traditional CMS platforms couple content with presentation. Headless CMS separates the two, giving developers freedom and editors flexibility.",
    date: "2026-02-10T00:00:00.000Z",
    author: "Cong Nguyen",
    body: `<h2>The Problem with Traditional CMS</h2>
<p>Classic CMS platforms like WordPress tightly couple your content with its presentation layer. This works fine for simple websites, but quickly becomes a bottleneck when you need to deliver content across web, mobile, and IoT surfaces simultaneously.</p>
<h2>Enter the Headless CMS</h2>
<p>A headless CMS stores and manages content without caring how it gets displayed. Instead of rendering HTML server-side, it exposes content via APIs — letting your frontend team use any framework they like.</p>
<h2>ContentStack's Approach</h2>
<p>ContentStack is a purpose-built headless CMS with a clean editorial UI, powerful content modeling, and delivery APIs that support REST and GraphQL. This very page was pulled from ContentStack's Delivery API at build time.</p>
<ul>
  <li>Structured content types with custom fields</li>
  <li>Role-based access for editorial teams</li>
  <li>Global CDN delivery for sub-100ms responses</li>
  <li>Webhooks and workflows for publishing pipelines</li>
</ul>`,
  },
  {
    title: "How ContentStack Powers This Demo Site",
    url: "how-contentstack-powers-this-demo",
    summary:
      "A walkthrough of the architecture: Next.js App Router, ContentStack Delivery API, and static site generation.",
    date: "2026-02-18T00:00:00.000Z",
    author: "Cong Nguyen",
    body: `<h2>Architecture Overview</h2>
<p>This demo site uses three moving parts: <strong>ContentStack</strong> as the content source, <strong>Next.js 14</strong> with the App Router as the frontend framework, and the <strong>ContentStack JavaScript SDK</strong> to bridge the two.</p>
<h2>Content Modeling</h2>
<p>We defined two content types in ContentStack:</p>
<ul>
  <li><strong>home</strong> — stores the hero headline, subtitle, and CTA for the homepage</li>
  <li><strong>blog_post</strong> — stores each article with a title, slug, summary, HTML body, date, and author</li>
</ul>
<h2>Static Generation</h2>
<p>At build time, Next.js calls <code>getBlogPosts()</code> and <code>generateStaticParams()</code> to pre-render every blog post as a static HTML file. The result is a blazing-fast site with zero runtime CMS latency.</p>
<h2>Why This Matters</h2>
<p>Editors can update content in ContentStack and trigger a rebuild — no engineer needed. The content and the code are fully decoupled.</p>`,
  },
  {
    title: "ContentStack Content Modeling Best Practices",
    url: "content-modeling-best-practices",
    summary:
      "Good content models are the foundation of a scalable headless CMS. Here's how to get it right from the start.",
    date: "2026-02-25T00:00:00.000Z",
    author: "Cong Nguyen",
    body: `<h2>Start With Your Content, Not Your Design</h2>
<p>A common mistake when moving to a headless CMS is modeling content around the UI. Instead, think about the raw information your content represents — a blog post has a title, an author, a publication date, and a body. The design is the frontend's job.</p>
<h2>Use Modular Blocks for Flexible Layouts</h2>
<p>ContentStack's Modular Blocks let editors compose pages from reusable components — hero sections, feature lists, testimonials — without developer involvement. This is one of ContentStack's most powerful features.</p>
<h2>Keep Fields Semantic</h2>
<p>Name fields after what they <em>mean</em>, not where they appear. Use <code>publication_date</code> not <code>right_column_date</code>. This keeps your content reusable across surfaces.</p>
<h2>Limit Rich Text</h2>
<p>Prefer structured fields (text, boolean, reference) over rich text wherever possible. Rich text is harder to reuse and style consistently across platforms.</p>`,
  },
  {
    title: "ContentStack vs WordPress: When to Choose a Headless CMS",
    url: "contentstack-vs-wordpress",
    summary:
      "Both have their place. Here's a practical comparison to help you decide which is right for your project.",
    date: "2026-03-01T00:00:00.000Z",
    author: "Cong Nguyen",
    body: `<h2>WordPress Strengths</h2>
<p>WordPress is the right tool when you need a quick website with minimal technical overhead. Its ecosystem of plugins covers most common needs, and non-technical users can manage it independently.</p>
<h2>Where WordPress Falls Short</h2>
<p>When you need to deliver content to mobile apps, multiple regions, or high-traffic environments, WordPress's coupled architecture becomes a liability. Performance tuning is complex, and the plugin ecosystem introduces security risk.</p>
<h2>ContentStack Strengths</h2>
<p>ContentStack was designed from day one for enterprise content delivery. Key advantages include:</p>
<ul>
  <li><strong>Multi-channel delivery</strong> — one content model, many frontends</li>
  <li><strong>Scalability</strong> — CDN-backed APIs handle millions of requests</li>
  <li><strong>Developer experience</strong> — REST + GraphQL, SDKs for every major language</li>
  <li><strong>Editorial workflows</strong> — approval stages, localization, scheduling</li>
</ul>
<h2>The Verdict</h2>
<p>For simple blogs and brochure sites: WordPress is fine. For digital products, omnichannel content, or teams with dedicated developers: ContentStack wins.</p>`,
  },
  {
    title: "Getting Started with ContentStack's Delivery API",
    url: "getting-started-with-delivery-api",
    summary:
      "A developer's guide to fetching your first entries using the ContentStack JavaScript SDK.",
    date: "2026-03-04T00:00:00.000Z",
    author: "Cong Nguyen",
    body: `<h2>Prerequisites</h2>
<p>You'll need a ContentStack account, a Stack, and a Delivery Token. All three can be set up in under five minutes from the ContentStack dashboard.</p>
<h2>Install the SDK</h2>
<p>Add the official SDK to your project:</p>
<blockquote>npm install contentstack</blockquote>
<h2>Initialize the Client</h2>
<p>Create a singleton client and reuse it across your application:</p>
<blockquote>
import Contentstack from 'contentstack';<br/>
const Stack = Contentstack.Stack({ api_key, delivery_token, environment });
</blockquote>
<h2>Fetch Entries</h2>
<p>Querying entries is straightforward:</p>
<blockquote>
const result = await Stack.ContentType('blog_post').Query().descending('date').toJSON().find();<br/>
const posts = result[0];
</blockquote>
<h2>What This Demo Does</h2>
<p>This site fetches entries at build time using Next.js's async Server Components. Each blog post page is statically generated, so content loads instantly from the CDN with no API round-trip at runtime.</p>`,
  },
];

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\n ContentStack Seed Script");
  console.log("━".repeat(40));

  console.log("\n[1/4] Creating content types...");
  await upsertContentType("home", HOME_CT);
  await upsertContentType("blog_post", BLOG_POST_CT);

  await new Promise((r) => setTimeout(r, 1000));

  console.log("\n[2/4] Creating Home entry...");
  await createAndPublish("home", HOME_ENTRY, HOME_ENTRY.title);

  await new Promise((r) => setTimeout(r, 500));

  console.log("\n[3/4] Creating Blog Post entries...");
  for (const post of BLOG_POSTS) {
    await createAndPublish("blog_post", post, post.title);
    await new Promise((r) => setTimeout(r, 400));
  }

  console.log("\n[4/4] Done!");
  console.log("━".repeat(40));
  console.log("Refresh http://localhost:3000 to see your content.\n");
}

main().catch((err) => {
  console.error("\nSeed failed:", err.message ?? err);
  process.exit(1);
});
