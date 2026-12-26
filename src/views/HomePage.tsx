import HomeHero from "@/src/components/landing/HomeHero";
import PatientStories from "@/src/components/landing/PatientStories";
import TaglineReveal from "@/src/components/landing/TaglineReveal";
import TreatmentStage from "@/src/components/landing/TreatmentStage";
import WhiteningCompare from "@/src/components/landing/WhiteningCompare";
import BookingBanner from "@/src/components/site/BookingBanner";
import QueueTeeth, { type ToothState } from "@/src/components/site/QueueTeeth";
import type { PublicService, PublicTestimonial } from "@/src/lib/publicData";

const EXAMPLE_QUEUE: ToothState[] = [
  "done", "done", "now", "here", "you", "here",
  "away", "away", "away", "away", "away", "away",
];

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
      <HomeHero />
      {treatments.length > 0 && <TreatmentStage treatments={treatments} />}
      <section className="section bg-pale">
        <div className="two-columns items-end">
          <h2 className="headline">Your place in the queue, one tooth at a time</h2>
          <p className="lead text-mute">
            Every booking gets a serial number and a private link. On the day,
            open it to see who is with the doctor and how long is left.
          </p>
        </div>
        <QueueTeeth
          label="An example queue"
          className="mt-14"
          teeth={EXAMPLE_QUEUE.map((state, index) => ({
            serial: index + 1,
            state,
            className: index >= 8 ? "max-md:hidden" : undefined,
          }))}
        />
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="space-y-2">
              <h3 className="subhead">{index + 1}. {title}</h3>
              <p className="text-mute">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <TaglineReveal />
      <WhiteningCompare />
      {testimonials.length > 0 && <PatientStories stories={testimonials} />}
      <BookingBanner teeth={testimonials.length > 0 ? "bg-gum" : "bg-white"} />
    </>
  );
}
