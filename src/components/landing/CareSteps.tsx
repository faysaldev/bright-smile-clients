import { CalendarDays, MapPin, Smartphone } from "lucide-react";
import BookLink from "@/src/components/site/BookLink";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import QueueStory from "./QueueStory";

const steps = [
  { icon: CalendarDays, title: "Pick a time", text: "Choose a dentist and an opening. We’ll give you a number and a private link." },
  { icon: Smartphone, title: "Check your place", text: "Open the link on the day of your visit to see how many people are ahead of you." },
  { icon: MapPin, title: "Check in at reception", text: "Let us know you’re here, then watch for your number on your phone or the clinic screen." },
];

export default function CareSteps() {
  return (
    <section className="section bg-pale">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[7vw]">
        <div>
          <Eyebrow>Live queue</Eyebrow>
          <h2 className="headline">Keep your place.<br />Keep your day.</h2>
          <ol className="my-9 max-w-120 space-y-6">
            {steps.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-accent">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-medium tracking-tight">{title}</h3>
                  <p className="mt-1 text-mute">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <BookLink className="site-button bg-foreground text-white">Pick your time <Arrow /></BookLink>
        </div>
        <QueueStory />
      </div>
    </section>
  );
}
