import { buildPageMetadata } from "@/src/lib/metadata";
import { getDoctors } from "@/src/lib/publicData";
import AboutPage from "@/src/views/AboutPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "About us",
  description:
    "How BrightSmile Dental works: you know the price before we start, your time counts, and you can stop us at any point.",
  path: "/about",
});

export default async function Page() {
  return <AboutPage doctors={await getDoctors()} />;
}
