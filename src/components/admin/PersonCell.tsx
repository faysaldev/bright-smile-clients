/** Keep contact details readable even when a name or address needs two lines. */
export default function PersonCell({ name, children }: { name: string; children: React.ReactNode }) {
  const parts = name.trim().split(/\s+/);
  const initials = (parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts)
    .map((word) => Array.from(word)[0])
    .join("");

  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="staff-avatar bg-pale uppercase">{initials}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
