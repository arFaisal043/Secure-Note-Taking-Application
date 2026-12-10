import type { ReactNode } from "react";
import ErrorBanner from "@/components/ErrorBanner";
import { LockIcon } from "@/components/Icons";

interface AuthShellProps {
  title: string;
  subtitle: string;
  error?: string;
  children: ReactNode;
  footer: ReactNode;
}

export default function AuthShell({
  title,
  subtitle,
  error,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-center gap-2">
          <LockIcon className="w-6 h-6 text-light-primary" />
          <span className="font-headline text-headline-md text-light-primary">
            SecureNotes
          </span>
        </div>

        <article className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-1 text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {title}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {subtitle}
            </p>
          </header>

          <ErrorBanner message={error} />
          {children}

          <footer className="text-center pt-gutter-sm border-t border-light-outline-variant">
            {footer}
          </footer>
        </article>
      </div>
    </div>
  );
}
