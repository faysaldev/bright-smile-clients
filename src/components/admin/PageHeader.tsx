export default function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Buttons on the right */
  children?: React.ReactNode;
}) {
  return (
    <header className="staff-header flex flex-wrap items-center justify-between gap-5">
      <div className="min-w-0">
        <h1 className="admin-title">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] text-mute">{subtitle}</p>}
      </div>
      {children && <div className="flex max-w-full flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}
