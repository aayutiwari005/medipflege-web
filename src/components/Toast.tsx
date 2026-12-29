import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  const toneClasses =
    toast.tone === 'error'
      ? 'bg-light-error text-light-on-error'
      : toast.tone === 'info'
        ? 'bg-light-inverse-surface text-light-inverse-on-surface'
        : 'bg-success text-on-success';

  const icon =
    toast.tone === 'error'
      ? 'error'
      : toast.tone === 'info'
        ? 'info'
        : 'check_circle';

  return (
    <div className="fixed bottom-5 right-5 z-[60] no-print">
      <div
        className={`flex items-center gap-gutter-sm rounded px-gutter-md py-gutter-sm shadow-lg ${toneClasses}`}
        role="status"
        aria-live="polite"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          {icon}
        </span>
        <span className="font-label text-label-md">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-1 opacity-80 hover:opacity-100"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            close
          </span>
        </button>
      </div>
    </div>
  );
}
