import PatientStories from "@/src/components/landing/PatientStories";
import QueueStory from "@/src/components/landing/QueueStory";
import SmileStory from "@/src/components/landing/SmileStory";
import TaglineReveal from "@/src/components/landing/TaglineReveal";
import WhiteningCompare from "@/src/components/landing/WhiteningCompare";
import BookingBanner from "@/src/components/site/BookingBanner";
import SmileEdge from "@/src/components/site/SmileEdge";
import type { PublicService, PublicTestimonial } from "@/src/lib/publicData";

const STEPS = [
  { title: "Pick a time", text: "Choose the treatment, the doctor and a free time." },
  { title: "Follow from anywhere", text: "Finish your coffee. The page updates by itself." },
  { title: "Walk in on your turn", text: "Your phone and the clinic screen both show your number." },
];

export default function HomePage({
  treatments,
  testimonials,
}: {
  treatments: PublicService[];
  testimonials: PublicTestimonial[];
}) {
  return (
    <>
      <SmileStory treatments={treatments} />
      <section className="bg-pale">
        <SmileEdge
          above={treatments.length > 0 ? "bg-foreground" : "bg-lagoon"}
          band={treatments.length > 0 ? "bg-lagoon" : "bg-foam"}
        />
        <div className="section pt-10!">
        <div className="two-columns items-end">
          <h2 className="headline">Your place in the queue, one tooth at a time</h2>
          <p className="lead text-mute">
            Every booking gets a serial number and a private link. On the day,
            open it to see who is with the doctor and how long is left.
          </p>
        </div>
        <QueueStory />
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="space-y-2">
              <h3 className="subhead">{index + 1}. {title}</h3>
              <p className="text-mute">{text}</p>
            </li>
          ))}
        </ol>
        </div>
      </section>
      <TaglineReveal />
      <WhiteningCompare />
      {testimonials.length > 0 && <PatientStories stories={testimonials} />}
      <BookingBanner above={testimonials.length > 0 ? "bg-seafoam" : undefined} />
    </>
  );
}
