import PageSweep from "./PageSweep";

export default function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { title: string; text: string }[];
}) {
  return (
    <section className="page-top two-columns relative isolate">
      <PageSweep />
      <div className="space-y-4">
        <h1 className="display">{title}</h1>
        <p className="text-mute">Last updated: {updated}</p>
      </div>
      <div className="max-w-160 space-y-10">
        {sections.map((section) => (
          <div key={section.title} className="space-y-3">
            <h2 className="subhead">{section.title}</h2>
            <p className="lead text-mute break-words">{section.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
