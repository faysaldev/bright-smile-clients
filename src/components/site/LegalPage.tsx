import { ArrowDownRight } from "lucide-react";
import PageTitle from "./PageTitle";

export default function LegalPage({
  title, updated, sections,
}: {
  title: string;
  updated: string;
  sections: { title: string; text: string }[];
}) {
  return (
    <section className="page-top lagoon-light grid items-start gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-[7vw]">
      <div className="lg:sticky lg:top-28">
        <PageTitle>{title}</PageTitle>
        <p className="mt-5 text-mute">Last updated {updated}</p>
        <nav aria-label="On this page" className="page-enter mt-7 hidden lg:block">
          {sections.map(({ title }, i) => (
            <a key={title} className="flex min-h-11 items-center gap-3 font-medium hover:text-accent" href={`#section-${i}`}>
              <ArrowDownRight className="text-accent" size={18} aria-hidden="true" /> {title}
            </a>
          ))}
        </nav>
      </div>
      <div className="page-enter max-w-165 divide-y divide-foreground/20">
        {sections.map((section, i) => (
          <section key={section.title} id={`section-${i}`} className="scroll-mt-28 space-y-3 py-7 first:pt-0">
            <h2 className="text-3xl font-medium tracking-tight">{section.title}</h2>
            <p className="text-lg leading-relaxed text-mute">{section.text}</p>
          </section>
        ))}
      </div>
    </section>
  );
}
