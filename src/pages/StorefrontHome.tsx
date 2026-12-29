import type { ReactNode } from 'react';
import { Play, Youtube } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STOREFRONT_GUIDE_FALLBACKS, STOREFRONT_TESTIMONIALS } from '../data/seed';
import { IMAGES } from '../data/assets';
import { MedicalDeviceIllustration } from '../components/MedicalDeviceIllustration';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  PopularCategories,
  ProductCarousel,
  PromotionGrid,
  PromoItem,
} from '../components/StorefrontShowcase';
import { HeroBanner } from '../components/HeroBanner';

const sleepPromotions: PromoItem[] = [
  {
    title: 'CPAP Machine',
    subtitle: 'From top brands ResMed & Philips',
    brands: 'Better sleep • Trusted brands • Reliable support',
    kind: 'cpap',
    category: 'Respiratory',
    background: '#e5efff',
  },
  {
    title: 'BiPAP Machine',
    subtitle: 'Advanced support for respiratory care',
    brands: 'Comfort • Performance • Expert support',
    kind: 'cpap',
    category: 'Respiratory',
    background: '#e4f1ff',
  },
  {
    title: 'Oxygen Concentrator',
    subtitle: 'From top brands Philips, Oxymed & Nidek',
    brands: 'High oxygen purity • Trusted brands',
    kind: 'concentrator',
    category: 'Respiratory',
    background: '#eef3fa',
  },
  {
    title: 'CPAP BiPAP Mask',
    subtitle: 'Comfortable fit from trusted brands',
    brands: 'Comfortable fit • Effective sealing',
    kind: 'mask',
    category: 'Respiratory',
    background: '#edf2ee',
  },
];

const hospitalPromotions: PromoItem[] = [
  {
    title: 'Ventilator',
    subtitle: 'Breathe better. Live better.',
    brands: 'Philips • Reliable performance',
    kind: 'monitor',
    category: 'ICU / Critical Care',
    background: '#e6f2ff',
  },
  {
    title: 'ECG Machine',
    subtitle: 'Accurate readings. Reliable performance.',
    brands: 'Philips • Bionet • BPL • EDAN',
    kind: 'ecg',
    category: 'Diagnostic',
    background: '#e9f2ff',
  },
  {
    title: 'Defibrillator',
    subtitle: 'Fast response. Ready when it matters most.',
    brands: 'Philips • Zoll • Nanocom • Instramed',
    kind: 'defibrillator',
    category: 'ICU / Critical Care',
    background: '#e9f2ff',
  },
  {
    title: 'Bio Safety Cabinet',
    subtitle: 'Superior lab safety for a safer tomorrow.',
    brands: 'AirBio • Reliable performance',
    kind: 'cabinet',
    category: 'Diagnostic',
    background: '#edf4fa',
  },
];

const papPromotions: PromoItem[] = [
  {
    title: 'Rent Your Sleep Respiratory & HomeCare Device',
    subtitle: 'Flexible rentals delivered to your doorstep.',
    brands: 'ResMed • Philips • BMC • Topson',
    kind: 'cpap',
    category: 'Respiratory',
    background: '#e8f0ff',
  },
  {
    title: 'Sleep Better. Start with Answers.',
    subtitle: 'At-home sleep test. Comfortable. Convenient. Accurate.',
    brands: 'Test at home • Clinically validated',
    kind: 'cpap',
    category: 'Respiratory',
    background: '#e7f3ff',
  },
  {
    title: 'Cloud Based PAP Monitoring',
    subtitle: 'Connect your device and follow therapy progress.',
    brands: 'Secure & private • Automatic sync',
    kind: 'monitor',
    category: 'Respiratory',
    background: '#e9f2ff',
  },
  {
    title: 'Better Sleep. Better Life.',
    subtitle: 'Personalized CPAP counselling and support.',
    brands: 'Understand therapy • Expert guidance',
    kind: 'mask',
    category: 'Respiratory',
    background: '#eaf2ff',
  },
];

const physiotherapyPromotions: PromoItem[] = [
  {
    title: 'Muscle Stimulator',
    subtitle: 'Advanced technology for pain relief and recovery.',
    brands: 'Johari • BPL • Omron',
    kind: 'therapy',
    category: 'Homecare',
    background: '#eaf2ff',
  },
  {
    title: 'Pain Relief. Better Living.',
    subtitle: 'Effective electrotherapy for pain relief.',
    brands: 'Safe • Effective • Comfortable',
    kind: 'therapy',
    category: 'Homecare',
    background: '#eaf3ff',
  },
  {
    title: 'Heal Better. Live Better.',
    subtitle: 'Advanced laser therapy for pain relief.',
    brands: 'Pain relief • Recovery • Support',
    kind: 'therapy',
    category: 'Homecare',
    background: '#eaf4ff',
  },
  {
    title: 'Deep Relief. Faster Healing.',
    subtitle: 'Ultrasound therapy for pain relief.',
    brands: 'Trusted quality • Expert support',
    kind: 'therapy',
    category: 'Homecare',
    background: '#eef3ff',
  },
];

function Testimonials({ title }: { title: string }) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  return (
    <section
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} px-5 py-12 sm:px-7`}
    >
      <h2 className="mb-8 text-center text-[28px] font-bold text-[#171717]">{title}</h2>
      <div className="grid gap-8 md:grid-cols-3">
        {STOREFRONT_TESTIMONIALS.map((item) => (
          <article key={item.author} className="flex flex-col gap-4">
            <div className="flex gap-0.5 text-[19px] text-[#ffbd16]" aria-label="5 out of 5 stars">
              {'★★★★★'.split('').map((star, index) => <span key={index}>{star}</span>)}
            </div>
            <p className="text-[16px] leading-7 text-[#929292]">{item.quote.replaceAll('"', '')}</p>
            <p className="mt-1 text-[15px] font-semibold uppercase text-[#333]">{item.author}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function BuyerGuide() {
  const { blogs, navigate } = useStore();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const published = blogs.filter((blog) => blog.status === 'published').slice(0, 3);
  const fallback = STOREFRONT_GUIDE_FALLBACKS[2];
  const articles = [
    ...published.map((blog) => ({
      id: blog.id,
      category: blog.category,
      title: blog.title,
      image: blog.img,
      meta: `By ${blog.author} • ${blog.date}`,
    })),
    {
      id: 'featured-cpap-guide',
      category: fallback.category,
      title: 'CPAP Machine Side Effects & Solutions in India',
      image: IMAGES.cpapAirsense,
      meta: 'By Manoj Kukreja • Jul 24, 2026',
    },
  ];

  return (
    <section
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} px-5 pb-12 pt-5 sm:px-7`}
    >
      <h2 className="mb-8 text-center text-[28px] font-bold text-[#171717]">
        Stay updated with the buyer&apos;s guide &amp; blog
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {articles.map((article, index) => (
          <article key={article.id} className="min-w-0">
            <button
              type="button"
              onClick={() => navigate({ area: 'admin', page: 'blogs' })}
              className="relative flex aspect-[1.65] w-full items-center justify-center overflow-hidden bg-[#e6f0fb] text-left"
              aria-label={`Read ${article.title}`}
            >
              <MedicalDeviceIllustration
                kind={index % 2 === 0 ? 'concentrator' : 'cpap'}
                className="h-full w-full object-contain p-2"
              />
            </button>
            <p className="mt-3 text-[14px] text-[#808080]">{article.meta}</p>
            <h3 className="mt-1 text-[18px] leading-6 text-[#202020]">{article.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}

function VideoSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const videos = [
    {
      title: 'Why choose the ResMed Lumis 150 ST-A? | Premium NIV BiPAP machine',
      imageKind: 'cpap' as const,
      background: '#6f17ba',
      search: 'Medikart ResMed Lumis 150 ST-A',
    },
    {
      title: 'Philips Respironics DreamStation Auto BiPAP | Therapy guide',
      imageKind: 'cpap' as const,
      background: '#0868d9',
      search: 'Medikart Philips Respironics DreamStation Auto BiPAP',
    },
  ];

  return (
    <section
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} px-5 pb-12 sm:px-7`}
    >
      <div className="mx-auto mb-1 flex min-h-[140px] max-w-[1800px] flex-col items-start justify-center gap-4 bg-[#e1eef6] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-[#344875] sm:h-[92px] sm:w-[92px]">
            <span className="grid grid-cols-2 gap-1">
              <i className="h-4 w-4 bg-[#c6d3d9]" />
              <i className="h-4 w-4 bg-[#f2c400]" />
              <i className="h-4 w-4 bg-[#56a34e]" />
              <i className="h-4 w-4 bg-[#8d9aa1]" />
            </span>
          </div>
          <div>
            <h2 className="text-[22px] font-semibold text-[#1d2939]">Medikart HealthCare</h2>
            <p className="mt-2 text-[13px] text-slate-500 sm:text-[15px]">1.8K Subscribers · 123 Videos · 58.9K Views</p>
          </div>
        </div>
        <a
          href="https://www.youtube.com/results?search_query=Medikart+HealthCare"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded bg-[#ed1c24] px-4 py-2 text-white hover:bg-[#c81920]"
        >
          <Youtube size={20} aria-hidden="true" />
          <span>YouTube</span>
        </a>
      </div>
      <div className="mx-auto grid max-w-[1780px] gap-6 md:grid-cols-2">
        {videos.map((video) => (
          <a
            key={video.title}
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(video.search)}`}
            target="_blank"
            rel="noreferrer"
            className="group min-w-0"
          >
            <div
              className="relative flex aspect-video items-center justify-center overflow-hidden"
              style={{ backgroundColor: video.background }}
            >
              <MedicalDeviceIllustration kind={video.imageKind} className="h-[88%] w-[80%] object-contain" />
              <span className="absolute left-3 top-3 rounded bg-white/90 px-3 py-1 text-xs font-bold uppercase text-[#18315a]">
                Medikart Healthcare
              </span>
              <span className="absolute left-1/2 top-1/2 flex h-12 w-[68px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-[#f20f19] text-white shadow-lg transition-transform group-hover:scale-110">
                <Play size={24} fill="currentColor" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 line-clamp-2 text-[18px] text-[#252525]">{video.title}</p>
            <p className="mt-1 text-sm text-slate-500">Medikart HealthCare</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export function StorefrontHome() {
  const { products, navigate, homepageContent } = useStore();
  const renderSection = (id: string, title: string, defaultOrder: number, content: (title: string) => ReactNode) => {
    const section = homepageContent?.sections.find((item) => item.id === id);
    if (section && !section.enabled) return null;
    return (
      <div key={id} className="w-full" style={{ order: section?.order ?? defaultOrder }}>
        {content(section?.title.trim() || title)}
      </div>
    );
  };
  const homecareProducts = products.filter((product) => product.homeSection === 'homecare');
  const respiratoryProducts = products.filter((product) => product.category === 'Respiratory');
  const hospitalProducts = products.filter(
    (product) => product.category === 'Diagnostic' || product.category === 'ICU / Critical Care'
  );
  const homecareCarousel = [
    ...homecareProducts,
    ...products.filter(
      (product) =>
        ['resmed-airfit-f20', 'philips-everflo-5l'].includes(product.id) &&
        !homecareProducts.some((homecare) => homecare.id === product.id)
    ),
  ];
  const supplyProducts = [
    ...homecareProducts,
    ...products.filter(
      (product) =>
        product.category === 'ICU / Critical Care' &&
        !homecareProducts.some((homecare) => homecare.id === product.id)
    ),
    ...products.filter(
      (product) =>
        product.id === 'resmed-airfit-f20' &&
        !homecareProducts.some((homecare) => homecare.id === product.id)
    ),
  ];
  const ecgProducts = products.filter((product) => product.homeSection === 'ecg');

  return (
    <main className="flex flex-1 flex-col bg-white text-[#151515]">
      <div className="w-full" style={{ order: -1 }}><HeroBanner /></div>
      {renderSection('popular-categories', 'Popular Medical Equipment and Devices', 0, () => <PopularCategories title="Popular Medical Equipment and Devices" />)}
      {renderSection('sleep-categories', 'Explore Sleep & Respiratory Categories', 1, (title) => <PromotionGrid title={title} items={sleepPromotions} />)}
      {renderSection('homecare', 'Discover Homecare Products', 2, (title) => <ProductCarousel title={title} products={homecareCarousel} />)}
      {renderSection('pap', 'Explore PAP Therapy & Sleep Management', 3, (title) => <PromotionGrid title={title} items={papPromotions} />)}
      {renderSection('respiratory', 'Respiratory Care at Home', 4, (title) => <ProductCarousel title={title} products={respiratoryProducts} />)}
      {renderSection('hospital-categories', 'Explore Hospital-Clinics Medical Products', 5, (title) => <PromotionGrid title={title} items={hospitalPromotions} />)}
      {renderSection('supplies', 'Medical Supplies and Consumables', 6, (title) => <ProductCarousel title={title} products={supplyProducts} />)}

      {renderSection('hospital-products', 'Hospital-Clinics Medical Products', 7, (title) => (
        <ProductCarousel
          title={title}
          products={hospitalProducts}
          onViewAll={() => navigate({ area: 'storefront', page: 'catalog', category: 'Diagnostic' })}
        />
      ))}

      {renderSection('ecg', 'Buy ECG Essentials', 8, (title) => <ProductCarousel title={title} products={ecgProducts} />)}
      {renderSection('physiotherapy', 'Explore Physiotherapy Products', 9, (title) => <PromotionGrid title={title} items={physiotherapyPromotions} />)}
      {renderSection('testimonials', 'Testimonials', 10, (title) => <Testimonials title={title} />)}
      {renderSection('buyer-guide', 'Buyer guides', 11, () => <BuyerGuide />)}
      {renderSection('videos', 'Video guides', 12, () => <VideoSection />)}
    </main>
  );
}
