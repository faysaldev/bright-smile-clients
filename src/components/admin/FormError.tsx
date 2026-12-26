/** What went wrong with a form, next to its button. */
export default function FormError({ message }: { message: string }) {
  return (
    <div role="alert">
      {message && (
        <p className="rounded-lg bg-rose px-4 py-3 text-[15px] text-wine">{message}</p>
      )}
    </div>
  );
}
