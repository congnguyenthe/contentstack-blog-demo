import Contentstack from "contentstack";

const stack = Contentstack.Stack({
  api_key: process.env.CONTENTSTACK_API_KEY!,
  delivery_token: process.env.CONTENTSTACK_DELIVERY_TOKEN!,
  environment: process.env.CONTENTSTACK_ENVIRONMENT!,
});

export type BlogPost = {
  title: string;
  url: string;
  summary: string;
  body: string;
  date: string;
  author: string;
  cover_image?: { url: string };
};

export type HomePage = {
  title: string;
  hero_title: string;
  hero_subtitle: string;
  cta_text: string;
  cta_link: string;
};

export async function getHomePage(): Promise<HomePage | null> {
  try {
    const result = await stack
      .ContentType("home")
      .Query()
      .toJSON()
      .findOne();
    return result as HomePage;
  } catch {
    return null;
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const result = await stack
      .ContentType("blog_post")
      .Query()
      .descending("date")
      .toJSON()
      .find();
    return (result[0] as BlogPost[]) ?? [];
  } catch {
    return [];
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  try {
    const result = await stack
      .ContentType("blog_post")
      .Query()
      .where("url", slug)
      .toJSON()
      .findOne();
    return result as BlogPost;
  } catch {
    return null;
  }
}
