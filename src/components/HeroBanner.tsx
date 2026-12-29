import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/assets';
import heroFallback from '../assets/medikart-hero.svg';

const defaultSlides = [
  {
    image: heroFallback,
    alt: 'Illustration of home medical equipment',
    eyebrow: 'Trusted healthcare essentials',
    title: 'Care that comes home.',
    detail: 'Find dependable medical equipment and support for every day.',
    category: 'Respiratory',
  },
  {
    image: IMAGES.heroRespiratory,
    alt: 'CPAP sleep therapy and oxygen concentrator equipment',
    eyebrow: 'Trusted healthcare essentials',
    title: 'Care that comes home.',
    detail: 'Explore respiratory care and medical equipment from trusted brands.',
    category: 'Respiratory',
  },
  {
    image: IMAGES.oxygenConcentrator,
    alt: 'Oxygen concentrator for home respiratory care',
    eyebrow: 'Breathe easier, every day',
    title: 'Respiratory care, made simple.',
    detail: 'Find dependable oxygen therapy equipment for home and hospital.',
    category: 'Respiratory',
  },
  {
    image: IMAGES.cpapAirsense,
    alt: 'CPAP therapy machine for restful sleep',
    eyebrow: 'Sleep better with the right support',
    title: 'Discover sleep therapy.',
    detail: 'Shop CPAP and BiPAP solutions with expert support.',
    category: 'Respiratory',
  },
];

export function HeroBanner() {
  const { navigate, apiConfigured, homepageContent } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const slides = apiConfigured
    ? (homepageContent?.heroSlides ?? []).filter((slide) => slide.enabled).sort((a, b) => a.order - b.order)
    : defaultSlides;

  useEffect(() => {
    setActiveSlide(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const intervalId = window.setInterval(
      () => {
        if (document.visibilityState === 'visible') {
          setActiveSlide((current) => (current + 1) % slides.length);
        }
      },
      6000
    );
    return () => window.clearInterval(intervalId);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const changeSlide = (direction: number) => {
    setActiveSlide((current) => (current + direction + slides.length) % slides.length);
  };

  return (
    <section aria-label="Featured promotions" className="relative w-full overflow-hidden bg-[#e9edf0]">
      <div className="relative aspect-[16/7] min-h-[260px] w-full sm:aspect-[16/6] lg:aspect-[16/5] lg:min-h-[380px]">
        {slides.map((slide, index) => (
          <div
            key={slide.image}
            aria-hidden={index !== activeSlide}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
              index === activeSlide ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            {index === activeSlide && (
              <img
                src={slide.image}
                alt={slide.alt}
                width={1920}
                height={760}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                onLoad={() => setLoadedImage(slide.image)}
                onError={(event) => {
                  if (event.currentTarget.dataset.fallbackApplied !== 'true') {
                    event.currentTarget.dataset.fallbackApplied = 'true';
                    event.currentTarget.src = heroFallback;
                  }
                }}
                loading="eager"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-[60%_center] transition-opacity duration-500 motion-reduce:transition-none ${
                  loadedImage === slide.image ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#eef3f6]/95 via-[#eef3f6]/75 to-[#eef3f6]/5"
              aria-hidden="true"
            />
            <div className="absolute inset-y-0 left-0 flex w-full items-center px-6 sm:px-12 lg:px-[6.5%]">
              <div key={activeSlide} className="hero-slide-copy max-w-[700px]">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#526b7a] sm:text-[13px]">
                  {slide.eyebrow}
                </p>
                <h1 className="max-w-[660px] font-headline text-[30px] font-bold leading-[1.12] text-[#171b20] sm:text-[42px] lg:text-[54px]">
                  {slide.title}
                </h1>
                <p className="mt-3 max-w-[580px] text-[14px] leading-6 text-[#4c5961] sm:text-[17px]">
                  {slide.detail}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate({ area: 'storefront', page: 'catalog', category: slide.category })
                  }
                  className="mt-6 rounded-[4px] bg-[#1555a5] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#10488e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1555a5] focus-visible:ring-offset-2"
                >
                  Shop now
                </button>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          aria-label="Previous promotion"
          onClick={() => changeSlide(-1)}
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#34476f] shadow hover:bg-white sm:left-6"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next promotion"
          onClick={() => changeSlide(1)}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#34476f] shadow hover:bg-white sm:right-6"
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>

        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              aria-label={`Show promotion ${index + 1}`}
              aria-current={index === activeSlide}
              onClick={() => setActiveSlide(index)}
              className={`h-2 rounded-full transition-all ${
                index === activeSlide ? 'w-6 bg-[#34476f]' : 'w-2 bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
