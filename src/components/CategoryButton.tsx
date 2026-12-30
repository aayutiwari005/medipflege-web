import { Menu } from 'lucide-react';

interface CategoryButtonProps {
  expanded: boolean;
  compact?: boolean;
  onClick: () => void;
}

export function CategoryButton({ expanded, compact = false, onClick }: CategoryButtonProps) {
  const colorClasses = expanded
    ? 'bg-[#4b86bf] hover:bg-[#3f75a8]'
    : 'bg-[#26395f] hover:bg-[#1d2e50]';

  return (
    <button
      type="button"
      aria-label="Categories"
      aria-expanded={expanded}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-label text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26395f] focus-visible:ring-offset-2 ${colorClasses} ${
        compact
          ? 'h-10 w-10 px-0 py-0 xl:hidden'
          : 'hidden h-[54px] gap-2 px-6 py-3 text-[18px] xl:inline-flex'
      }`}
    >
      {compact ? (
        <svg
          viewBox="0 0 28 28"
          className="h-7 w-7 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.25"
          aria-hidden="true"
        >
          <path d="M2 6h24M2 14h24M2 22h24" />
        </svg>
      ) : (
        <Menu size={21} strokeWidth={2} aria-hidden="true" />
      )}
      {!compact && <span>Categories</span>}
    </button>
  );
}
