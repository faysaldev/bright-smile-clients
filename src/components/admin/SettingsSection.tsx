import type { LucideIcon } from "lucide-react";

export default function SettingsSection({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="admin-panel grid gap-6 p-5 md:grid-cols-[2fr_3fr] lg:p-8">
      <div className="border-b border-line pb-5 md:border-r md:border-b-0 md:pr-6">
        <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-foam text-accent">
          <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2 className="admin-heading">{title}</h2>
        <p className="mt-2 max-w-90 text-[15px] text-mute">{text}</p>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}
