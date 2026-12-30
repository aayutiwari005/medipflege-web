const messages = [
  <>
    Today deal sale off <strong className="font-bold">70%</strong>. End in. Hurry Up!! →
  </>,
  <strong className="font-semibold">Trusted healthcare essentials, delivered with care.</strong>,
];

export function AnnouncementBar() {
  return (
    <div className="announcement-bar overflow-hidden bg-[#f5f5f5] text-[#333]">
      <div className="announcement-track flex w-max items-center" aria-label="Promotional announcements">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 items-center gap-8 px-4 py-4 font-body text-[12px] sm:text-[16px]"
            aria-hidden={copy === 1}
          >
            {messages.map((message, index) => (
              <span key={index} className="inline-flex items-center gap-8 whitespace-nowrap">
                {message}
                <span className="h-1 w-1 rounded-full bg-[#555]" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
