import { buildPageMetadata } from "@/src/lib/metadata";
import { getPosts } from "@/src/lib/publicData";
import BlogPage from "@/src/views/BlogPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Straight answers about teeth",
  description:
    "Short articles from the dentists at BrightSmile Dental about braces, checkups and looking after your teeth.",
  path: "/blog",
});

export default async function Page() {
  const posts = (await getPosts()).map(
    ({ _id, slug, title, excerpt, category, image, author }) => ({
      _id, slug, title, excerpt, category, image, author,
    }),
  );
  return <BlogPage posts={posts} />;
}
