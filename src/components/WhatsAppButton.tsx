export function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/917669011322"
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Medikart on WhatsApp"
      className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition-transform hover:scale-105 sm:bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:left-7 sm:h-[72px] sm:w-[72px] xl:bottom-8"
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7 fill-current" aria-hidden="true">
        <path d="M16.02 3.2A12.72 12.72 0 0 0 5.1 22.44L3.4 28.7l6.42-1.68A12.72 12.72 0 1 0 16.02 3.2Zm0 23.1c-1.98 0-3.92-.53-5.62-1.55l-.4-.24-3.81 1 1.02-3.72-.26-.4A10.34 10.34 0 1 1 16.02 26.3Zm5.68-7.75c-.31-.16-1.84-.91-2.13-1.02-.28-.1-.49-.16-.7.16-.2.31-.8 1.02-.98 1.23-.18.2-.36.23-.67.08-.31-.16-1.32-.49-2.52-1.56-.93-.83-1.56-1.85-1.74-2.16-.18-.31-.02-.48.14-.64.14-.14.31-.36.46-.54.16-.18.21-.31.31-.52.1-.2.05-.38-.03-.54-.08-.16-.7-1.69-.96-2.31-.25-.6-.5-.52-.7-.53h-.59c-.2 0-.54.08-.82.39-.28.31-1.08 1.05-1.08 2.57 0 1.52 1.11 2.99 1.26 3.2.15.2 2.18 3.33 5.29 4.67.74.32 1.31.51 1.76.65.74.23 1.41.2 1.94.12.59-.09 1.84-.75 2.1-1.47.26-.72.26-1.34.18-1.47-.08-.13-.28-.2-.59-.36Z" />
      </svg>
    </a>
  );
}
