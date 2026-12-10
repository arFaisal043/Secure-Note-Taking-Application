interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  const buttonClass = (disabled: boolean) =>
    disabled
      ? "inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-light-surface-container-high border border-light-outline-variant text-light-on-surface-variant font-label text-label-lg cursor-not-allowed opacity-70"
      : "inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change";

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between pt-gutter-md"
    >
      <button
        type="button"
        disabled={isFirst}
        onClick={() => onPageChange(page - 1)}
        className={buttonClass(isFirst)}
      >
        Prev
      </button>
      <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={isLast}
        onClick={() => onPageChange(page + 1)}
        className={buttonClass(isLast)}
      >
        Next
      </button>
    </nav>
  );
}
