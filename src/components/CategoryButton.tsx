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
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-4 py-3 font-label text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26395f] focus-visible:ring-offset-2 ${colorClasses} ${
        compact
          ? 'h-10 w-10 px-0 py-0 xl:hidden'
          : 'hidden h-[54px] px-6 text-[18px] xl:inline-flex'
      }`}
    >
      <Menu size={compact ? 20 : 21} aria-hidden="true" />
      {!compact && <span>Categories</span>}
    </button>
  );
}
