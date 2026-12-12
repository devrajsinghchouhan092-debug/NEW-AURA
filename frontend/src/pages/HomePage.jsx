import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import api from '../services/api';
import SafeImage from '../components/SafeImage';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export default function HomePage() {
  const { categories, settings } = useStore();
  const { showToast } = useToast();

  const [heroBanners, setHeroBanners] = useState([]);
  const [promoBanners, setPromoBanners] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [trending, setTrending] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadHome() {
      try {
        const [bannerRes, trendRes, newRes, bestRes] = await Promise.all([
          api.get('/banners'),
          api.get('/products?isTrending=true&limit=8'),
          api.get('/products?isNewArrival=true&limit=8'),
          api.get('/products?isBestSeller=true&sort=popularity&limit=8'),
        ]);
        if (!mounted) return;
        const allBanners = bannerRes.data.banners || [];
        setHeroBanners(allBanners.filter((b) => b.type === 'hero'));
        setPromoBanners(allBanners.filter((b) => b.type === 'promo'));
        setTrending(trendRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
        setBestSellers(bestRes.data.products || []);
      } catch {
        // handled cleanly with empty states
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadHome();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroBanners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const { data } = await api.post('/newsletter/subscribe', { email: newsletterEmail.trim() });
      showToast(data.message);
      setNewsletterEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not subscribe.', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  const activeHero = heroBanners[activeSlide] || {
    title: 'DEFINE YOUR OWN AURA.',
    subtitle: 'AUTUMN / WINTER COLLECTION',
    description: 'Discover the latest in everyday fashion. Designed for those who never follow the ordinary.',
    badge: 'NEW SEASON DROP',
    image: '/uploads/seed/hero-1.jpg',
    ctaText: 'EXPLORE COLLECTION',
    ctaLink: '/products',
    secondaryCtaText: 'SHOP NEW ARRIVALS',
    secondaryCtaLink: '/products?isNewArrival=true',
  };

  const homepageCategories = categories.filter((c) => c.showInHomepage !== false).slice(0, 8);
  const promo1 = promoBanners[0];
  const promo2 = promoBanners[1];
  const promo3 = promoBanners[2];

  return (
    <div className="bg-white">
      {/* C. HERO SECTION */}
      <section className="relative w-full min-h-[76vh] lg:min-h-[84vh] bg-neutral-950 overflow-hidden flex items-center">
        <SafeImage
          src={activeHero.image}
          alt={activeHero.title}
          className="absolute inset-0 w-full h-full object-cover object-center lg:object-[70%_22%] transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/15" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-16 lg:px-20 w-full py-20">
          <div className="max-w-xl space-y-5 text-white">
            {activeHero.badge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold tracking-[0.2em] uppercase">
                <Sparkles className="w-3 h-3" />
                {activeHero.badge}
              </span>
            )}
            {activeHero.subtitle && (
              <p className="text-xs sm:text-sm font-semibold tracking-[0.26em] uppercase text-neutral-300">
                {activeHero.subtitle}
              </p>
            )}
            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[0.98]">
              {activeHero.title}
            </h1>
            {activeHero.description && (
              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed max-w-md">
                {activeHero.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={activeHero.ctaLink || '/products'}
                className="px-7 py-3.5 bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-extrabold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors"
              >
                {activeHero.ctaText || 'EXPLORE COLLECTION'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {activeHero.secondaryCtaText && (
                <Link
                  to={activeHero.secondaryCtaLink || '/products?isNewArrival=true'}
                  className="px-6 py-3.5 border border-white/60 text-white hover:bg-white hover:text-neutral-950 text-xs font-bold uppercase tracking-[0.16em] transition-colors"
                >
                  {activeHero.secondaryCtaText}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        {heroBanners.length > 1 && (
          <>
            <button
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + heroBanners.length) % heroBanners.length)
              }
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-neutral-950 backdrop-blur-md items-center justify-center transition-colors"
              aria-label="Previous hero slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveSlide((prev) => (prev + 1) % heroBanners.length)}
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white text-white hover:text-neutral-950 backdrop-blur-md items-center justify-center transition-colors"
              aria-label="Next hero slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {heroBanners.map((b, i) => (
                <button
                  key={b._id || i}
                  onClick={() => setActiveSlide(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeSlide ? 'w-8 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Promotional Ticker Strip */}
      {settings?.promoStrip?.title && (
        <div className="bg-aura-stone border-b border-neutral-200 py-3.5 px-4 text-center">
          <p className="text-xs font-semibold text-neutral-800 tracking-wide">
            <span className="inline-block bg-red-700 text-white text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 mr-2.5">
              {settings.promoStrip.badge}
            </span>
            <span className="font-bold mr-2">{settings.promoStrip.title}</span>
            <span className="text-neutral-600 hidden sm:inline">— {settings.promoStrip.subtitle}</span>
          </p>
        </div>
      )}

      {/* D. SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400 mb-1">
              CURATED DEPARTMENTS
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">SHOP BY CATEGORY</h2>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold uppercase tracking-[0.15em] inline-flex items-center gap-1.5 hover:text-red-700 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          {homepageCategories.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-neutral-100 block"
            >
              <SafeImage
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white flex flex-col justify-end">
                <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-300 mb-0.5">
                  {cat.productCount || 0} Styles
                </span>
                <h3 className="text-sm sm:text-base font-bold tracking-tight">{cat.name}</h3>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/90 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* E. TRENDING NOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-700 mb-1">
              MOST COVETED
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">TRENDING NOW</h2>
          </div>
          <Link
            to="/products?isTrending=true"
            className="text-xs font-bold uppercase tracking-[0.15em] inline-flex items-center gap-1.5 hover:text-red-700"
          >
            Shop Trending <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-neutral-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {trending.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* G. PROMOTIONAL BANNER 1 */}
      {promo1 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="relative overflow-hidden bg-neutral-950 text-white grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-4">
              {promo1.badge && (
                <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-red-400">
                  {promo1.badge}
                </span>
              )}
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight">
                {promo1.title}
              </h2>
              {promo1.subtitle && (
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-neutral-400">
                  {promo1.subtitle}
                </p>
              )}
              <p className="text-sm text-neutral-300 max-w-md leading-relaxed">
                {promo1.description}
              </p>
              <div className="pt-2">
                <Link
                  to={promo1.ctaLink || '/products'}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-bold uppercase tracking-[0.18em] transition-colors"
                >
                  {promo1.ctaText || 'SHOP THE EDIT'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 relative min-h-[280px]">
              <SafeImage
                src={promo1.image}
                alt={promo1.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </section>
      )}

      {/* F. NEW ARRIVALS */}
      <section className="bg-aura-stone/60 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-500 mb-1">
                JUST DROPPED
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">NEW ARRIVALS</h2>
            </div>
            <Link
              to="/products?isNewArrival=true&sort=newest"
              className="text-xs font-bold uppercase tracking-[0.15em] inline-flex items-center gap-1.5 hover:text-red-700"
            >
              Explore All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* G. PROMOTIONAL BANNERS 2 & 3 */}
      {(promo2 || promo3) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[promo2, promo3].filter(Boolean).map((banner) => (
              <Link
                key={banner._id}
                to={banner.ctaLink || '/products'}
                className="group relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-neutral-900 block"
              >
                <SafeImage
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white space-y-2">
                  {banner.badge && (
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-300">
                      {banner.badge}
                    </span>
                  )}
                  <h3 className="font-editorial text-3xl sm:text-4xl font-semibold">{banner.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-200 max-w-md">{banner.description}</p>
                  <span className="inline-flex items-center gap-2 pt-2 text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:underline underline-offset-4">
                    {banner.ctaText || 'DISCOVER NOW'} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* H. BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400 mb-1">
              COMMUNITY FAVOURITES
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">BEST SELLERS</h2>
          </div>
          <Link
            to="/products?sort=popularity"
            className="text-xs font-bold uppercase tracking-[0.15em] inline-flex items-center gap-1.5 hover:text-red-700"
          >
            Shop Best Sellers <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
          {bestSellers.slice(0, 4).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* I. NEWSLETTER SECTION */}
      <section className="bg-neutral-950 text-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-red-400">
            THE NEW AURA DISPATCH
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold">
            First access to new drops & private edits.
          </h2>
          <p className="text-sm text-neutral-400 max-w-lg mx-auto">
            Subscribe for capsule announcements, restock alerts, and an extra 10% welcome reward on your first order.
          </p>
          <form
            onSubmit={handleNewsletter}
            className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5 pt-3"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-neutral-400 focus:outline-none focus:border-white"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="px-7 py-3 bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-extrabold uppercase tracking-[0.18em] transition-colors shrink-0"
            >
              {submittingNews ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
