import BookLink from "@/src/components/site/BookLink";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import { cn } from "@/src/lib/utils";
import QueueStory from "./QueueStory";

const TIMES = ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"];
const CHOSEN = "10:30 AM";

const STEPS = [
  {
    title: "Pick a time",
    text: "Choose the treatment, the dentist and a free time. You get a serial number right away.",
    color: "bg-foreground text-white",
    picture: (
      <ul className="grid w-full grid-cols-2 gap-2">
        {TIMES.map((time) => (
          <li
            key={time}
            className={cn(
              "rounded-full py-2.5 text-center font-medium",
              time === CHOSEN ? "bg-seafoam text-foreground" : "bg-white/12",
            )}
          >
            {time}
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Follow from anywhere",
    text: "Open your private link on the day. It shows who is with the doctor and how long is left.",
    color: "bg-foam",
    picture: <QueueStory />,
  },
  {
    title: "Walk in on your turn",
    text: "Your phone and the clinic screen show your number at the same moment.",
    color: "bg-accent text-white",
    picture: (
      <div className="w-full text-center">
        <p className="text-2xl">Now serving</p>
        <p className="text-[9rem] leading-none font-medium tracking-tighter">5</p>
      </div>
    ),
  },
];

export default function CareSteps() {
  return (
    <section className="section">
      <Eyebrow className="justify-center">How a visit works</Eyebrow>
      <h2 className="headline text-center">
        Your visit starts
        <br />
        before you leave home
      </h2>
      <ol className="mt-12 grid gap-4 lg:mt-14 lg:grid-cols-3">
        {STEPS.map(({ title, text, color, picture }, index) => (
          <li key={title} className="panel flex flex-col bg-pale p-2">
            <div className={cn("flex h-80 flex-col rounded-[0.875rem] p-5", color)}>
              <p className="flex items-baseline gap-2">
                Step <span className="text-3xl tracking-tight">{index + 1}</span>
              </p>
              <div aria-hidden="true" className="flex flex-1 items-center">{picture}</div>
            </div>
            <div className="space-y-2 px-3 pt-5 pb-4">
              <h3 className="text-2xl tracking-tight">{title}</h3>
              <p className="text-mute">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex justify-center">
        <BookLink className="site-button bg-foreground text-white">
          Pick your time
          <Arrow />
        </BookLink>
      </div>
    </section>
  );
}
