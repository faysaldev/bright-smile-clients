export default function SettingsSection({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="admin-panel grid gap-6 p-6 lg:grid-cols-2 lg:p-8">
      <div>
        <h2 className="admin-heading">{title}</h2>
        <p className="mt-2 max-w-90 text-[15px] text-mute">{text}</p>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}
