import {
  ArrowUp,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
  UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

const categoryLinks = [
  { label: 'BIPAP', category: 'Respiratory' },
  { label: 'CPAP', category: 'Respiratory' },
  { label: 'Mask', category: 'Respiratory' },
  { label: 'OTHERS', category: 'Homecare' },
  { label: 'OXYGEN CONCENTRATOR', category: 'Respiratory' },
  { label: 'SUCTION MACHINE', category: 'ICU / Critical Care' },
];

const productLinks = [
  { label: 'DIGITAL THERMOMETER', category: 'Homecare' },
  { label: 'NEBULIZER', category: 'Homecare' },
  { label: 'NORMAL NEBULIZER', category: 'Homecare' },
  { label: 'ULTRASONIC NEBULIZER', category: 'Homecare' },
  { label: 'BLOOD PRESSURE MACHINE', category: 'Diagnostic' },
  { label: 'SINGLE CHANNEL ECG MACHINE', category: 'Diagnostic' },
];

const aboutText =
  'We are dedicated to deliver the best customer service, excellent quality and the latest products. We want to be the automatic supplier of first choice to our customers by providing them with the best available products. We not only serve the best products but built a unique relation as';

export function StorefrontFooter() {
  const { navigate } = useStore();
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <footer
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} bg-[#f3f3f3] text-[#343434]`}
    >
      <div className="mx-auto grid max-w-[1880px] gap-10 px-5 py-14 sm:grid-cols-2 sm:px-7 lg:grid-cols-4 lg:gap-8">
        <div>
          <h2 className="mb-7 text-[17px] font-medium uppercase tracking-[0.12em]">About Us</h2>
          <p className={`text-[15px] leading-6 text-[#555] ${aboutExpanded ? '' : 'line-clamp-7'}`}>
            {aboutText}
          </p>
          <button
            type="button"
            aria-expanded={aboutExpanded}
            onClick={() => setAboutExpanded((expanded) => !expanded)}
            className="mt-2 text-[14px] font-medium text-[#17396f] underline underline-offset-2 hover:text-[#0b5db4]"
          >
            {aboutExpanded ? 'Read Less' : 'Read More'}
          </button>
        </div>

        <div>
          <h2 className="mb-7 text-[17px] font-medium uppercase tracking-[0.12em]">Our Categories</h2>
          <ul className="space-y-3 text-[15px] text-[#555]">
            {categoryLinks.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => navigate({ area: 'storefront', page: 'catalog', category: item.category })}
                  className="text-left hover:text-[#17396f]"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-7 text-[17px] font-medium uppercase tracking-[0.12em]">Our Products</h2>
          <ul className="space-y-3 text-[15px] text-[#555]">
            {productLinks.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => navigate({ area: 'storefront', page: 'catalog', category: item.category })}
                  className="text-left hover:text-[#17396f]"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-7 text-[17px] font-medium uppercase tracking-[0.12em]">Get in Touch</h2>
          <div className="space-y-5 text-[15px] leading-6 text-[#363636]">
            <p className="flex items-center gap-3">
              <UserRound size={21} className="shrink-0 text-[#636b70]" aria-hidden="true" />
              <span>Aman Raj</span>
            </p>
            <p className="flex items-start gap-3">
              <MapPin size={22} className="mt-1 shrink-0 text-[#636b70]" aria-hidden="true" />
              <span>1/5, Basement, Vikram Vihar, Lajpat Nagar 4, New Delhi, Delhi 110024</span>
            </p>
            <p className="flex items-center gap-3">
              <Phone size={21} className="shrink-0 text-[#636b70]" aria-hidden="true" />
              <a href="tel:+918826493089" className="hover:text-[#17396f]">+91 88264 93089</a>
            </p>
            <p className="flex items-center gap-3">
              <Mail size={21} className="shrink-0 text-[#636b70]" aria-hidden="true" />
              <a href="mailto:info@medipflege.com" className="hover:text-[#17396f]">info@medipflege.com</a>
            </p>
          </div>
          <div className="mt-6 flex gap-2">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="border border-[#777] p-2 hover:bg-white"><Facebook size={18} /></a>
            <a href="https://www.twitter.com/" target="_blank" rel="noreferrer" aria-label="Twitter" className="border border-[#777] p-2 hover:bg-white"><Twitter size={18} /></a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="border border-[#777] p-2 hover:bg-white"><Instagram size={18} /></a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="border border-[#777] p-2 hover:bg-white"><Linkedin size={18} /></a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#dedede] px-5 py-5 text-center text-[14px] text-[#555]">
        Copyright © Medipflege Pvt. Ltd. 2026. All Rights Reserved.
      </div>

      <button
        type="button"
        aria-label="Back to top"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
        }
        className="fixed bottom-4 right-5 z-30 rounded-lg border border-[#dedede] bg-white p-3 text-[#343434] shadow-sm hover:bg-[#f9f9f9] sm:bottom-5 sm:right-7"
      >
        <ArrowUp size={20} aria-hidden="true" />
      </button>
    </footer>
  );
}
