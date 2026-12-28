import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostJsonLd, toJsonLd } from "@/src/lib/jsonLd";
import { siteConfig } from "@/src/lib/metadata";
import { getPost, getPosts } from "@/src/lib/publicData";
import BlogPostPage from "@/src/views/BlogPostPage";

export const revalidate = 300;

// Made during the build, so the first visitor does not wait. Later ones are made when asked for.
export const generateStaticParams = async () =>
  (await getPosts()).map(({ slug }) => ({ "blog-slug": slug }));

type Props = { params: Promise<{ "blog-slug": string }> };

const getUrl = (slug: string) => `${siteConfig.url}/blog/${slug}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params)["blog-slug"];
  const post = await getPost(slug);
  if (!post) return { title: "Page not found" };

  const { title } = post;
  const description = post.excerpt || title;
  const alt = post.image ? title : siteConfig.imageAlt;
  return {
    title,
    description,
    alternates: { canonical: getUrl(slug) },
    openGraph: {
      title,
      description,
      url: getUrl(slug),
      type: "article",
      siteName: siteConfig.name,
      publishedTime: post.publishDate,
      images: [{ url: post.image || siteConfig.ogImage, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: post.image || siteConfig.twitterImage, alt }],
    },
  };
}

export default async function Page({ params }: Props) {
  const slug = (await params)["blog-slug"];
  const [post, posts] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();

  const others = posts
    .filter((item) => item.slug !== slug)
    .slice(0, 3)
    .map(({ slug, title }) => ({ slug, title }));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd(
            getBlogPostJsonLd({
              title: post.title,
              description: post.excerpt || post.title,
              url: getUrl(slug),
              image: post.image,
              publishDate: post.publishDate,
              authorName: post.author.name,
            }),
          ),
        }}
      />
      <BlogPostPage post={post} others={others} />
    </>
  );
}
