import { getDoctors, getPosts, getServices, getTestimonials } from "@/src/lib/publicData";
import { sortTreatments } from "@/src/lib/treatments";
import { buildPageMetadata } from "@/src/lib/metadata";
import HomePage from "@/src/views/HomePage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Smile Cue: Book a dentist online",
  description:
    "Pick a time online, get your serial number and follow the queue from your phone. Whitening, aligners, implants and root canal treatment.",
  path: "/",
});

export default async function Page() {
  const [services, testimonials, doctors, posts] = await Promise.all([
    getServices(),
    getTestimonials(),
    getDoctors(),
    getPosts(),
  ]);
  return (
    <HomePage
      treatments={sortTreatments(services).slice(0, 5)}
      testimonials={testimonials}
      doctors={doctors}
      posts={posts.slice(0, 2)}
    />
  );
}
