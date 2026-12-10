export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="font-label text-label-sm text-light-error mt-1">{message}</p>
  );
}
