import { getServices, getTestimonials } from "@/src/lib/publicData";
import { sortTreatments } from "@/src/lib/treatments";
import { buildPageMetadata } from "@/src/lib/metadata";
import HomePage from "@/src/views/HomePage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "BrightSmile Dental: Book a dentist online",
  description:
    "Pick a time online, get your serial number and follow the queue from your phone. Whitening, aligners, implants and root canal treatment.",
  path: "/",
});

export default async function Page() {
  const [services, testimonials] = await Promise.all([
    getServices(),
    getTestimonials(),
  ]);
  return (
    <HomePage
      treatments={sortTreatments(services).slice(0, 5)}
      testimonials={testimonials}
    />
  );
}
