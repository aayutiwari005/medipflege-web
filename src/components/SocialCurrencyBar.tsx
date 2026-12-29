import { ChevronDown, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const currencies = ['EUR', 'INR', 'USD'];

function CurrencyFlag({ currency }: { currency: string }) {
  if (currency === 'EUR') {
    return (
      <svg viewBox="0 0 24 16" className="h-3.5 w-5" aria-hidden="true">
        <rect width="24" height="16" rx="1" fill="#17479E" />
        {Array.from({ length: 12 }, (_, index) => {
          const angle = (index * Math.PI) / 6;
          return (
            <circle
              key={index}
              cx={12 + Math.cos(angle) * 4}
              cy={8 + Math.sin(angle) * 4}
              r="0.65"
              fill="#FFCC00"
            />
          );
        })}
      </svg>
    );
  }
  if (currency === 'INR') {
    return (
      <svg viewBox="0 0 24 16" className="h-3.5 w-5" aria-hidden="true">
        <rect width="24" height="5.34" fill="#FF9933" />
        <rect y="5.33" width="24" height="5.34" fill="#fff" />
        <rect y="10.66" width="24" height="5.34" fill="#138808" />
        <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.7" />
        <circle cx="12" cy="8" r="0.45" fill="#000080" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 16" className="h-3.5 w-5" aria-hidden="true">
      <rect width="24" height="16" fill="#fff" />
      <path d="M0 0h24v2H0zm0 4h24v2H0zm0 4h24v2H0zm0 4h24v2H0z" fill="#B22234" />
      <rect width="10.5" height="8" fill="#3C3B6E" />
      <g fill="#fff">
        <circle cx="2" cy="2" r=".45" /><circle cx="5" cy="2" r=".45" /><circle cx="8" cy="2" r=".45" />
        <circle cx="3.5" cy="4" r=".45" /><circle cx="6.5" cy="4" r=".45" /><circle cx="2" cy="6" r=".45" />
        <circle cx="5" cy="6" r=".45" /><circle cx="8" cy="6" r=".45" />
      </g>
    </svg>
  );
}

export function SocialCurrencyBar() {
  const [currency, setCurrency] = useState('EUR');
  const [open, setOpen] = useState(false);
  const selectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!selectorRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <div className="bg-[#26395f] text-white">
      <div className="mx-auto flex h-10 max-w-[1760px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full border border-white/70 p-1.5 hover:bg-white/10">
            <Facebook size={13} aria-hidden="true" />
          </a>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full border border-white/70 p-1.5 hover:bg-white/10">
            <Instagram size={13} aria-hidden="true" />
          </a>
          <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="rounded-full border border-white/70 p-1.5 hover:bg-white/10">
            <Linkedin size={13} aria-hidden="true" />
          </a>
        </div>

        <div ref={selectorRef} className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex items-center gap-2 rounded px-2 py-1 text-[12px] font-semibold hover:bg-white/10"
          >
            <CurrencyFlag currency={currency} />
            <span>{currency}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {open && (
            <div role="listbox" aria-label="Currency" className="absolute right-0 top-full z-[70] mt-1 min-w-24 overflow-hidden rounded border border-slate-200 bg-white py-1 text-sm text-slate-800 shadow-lg">
              {currencies.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={currency === option}
                  onClick={() => {
                    setCurrency(option);
                    setOpen(false);
                  }}
                  className="block w-full px-3 py-2 text-left hover:bg-slate-100"
                >
                  <span className="flex items-center gap-2">
                    <CurrencyFlag currency={option} />
                    {option}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
