interface PaginationProps {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}

export default function Pagination({ page, pages, onPage }: PaginationProps) {
  if (pages <= 1) return null;
  const btn =
    "rounded-neu-sm bg-surface text-foreground border border-border shadow-raised-sm active:shadow-pressed-sm px-3 py-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed";
  return (
    <div className="flex items-center justify-end gap-2 pt-4">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        className={btn}
      >
        Prev
      </button>
      <span className="text-sm text-muted">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pages}
        className={btn}
      >
        Next
      </button>
    </div>
  );
}
