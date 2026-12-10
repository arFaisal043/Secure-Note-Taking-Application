export default function ErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-lg bg-light-error-container border border-light-error/30 px-3.5 py-2.5 font-body text-body-md text-light-on-error-container"
    >
      {message}
    </div>
  );
}
