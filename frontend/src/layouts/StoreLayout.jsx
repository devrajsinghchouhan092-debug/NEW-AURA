import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Truck,
  Instagram,
  Twitter,
  Youtube,
  Facebook,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import SafeImage from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatCurrency } from '../utils/format';

const NAV_ITEMS = [
  {
    label: 'Men',
    to: '/products',
    mega: {
      heading: 'ALL MENSWEAR',
      links: [
        { label: 'Shop All Products', to: '/products' },
        { label: 'New Arrivals', to: '/products?isNewArrival=true' },
        { label: 'Trending Now', to: '/products?isTrending=true' },
        { label: 'Best Sellers', to: '/products?isBestSeller=true' },
      ],
      featuredLabel: 'Autumn / Winter 2026',
    },
  },
  {
    label: 'T-Shirts',
    to: '/products?navGroup=T-Shirts',
    mega: {
      heading: 'T-SHIRTS STUDIO',
      links: [
        { label: 'Oversized T-Shirts', to: '/category/oversized-t-shirts' },
        { label: 'Graphic T-Shirts', to: '/category/graphic-t-shirts' },
        { label: '260 GSM Heavyweight Tees', to: '/products?navGroup=T-Shirts&sort=popularity' },
      ],
      featuredLabel: 'Heavyweight Cotton Drops',
    },
  },
  {
    label: 'Shirts',
    to: '/category/shirts',
    mega: {
      heading: 'SHIRTS & OVERSHIRTS',
      links: [
        { label: 'All Men’s Shirts', to: '/category/shirts' },
        { label: 'Resort & Cuban Collars', to: '/category/shirts' },
        { label: 'Yarn-Dyed Flannels', to: '/category/shirts' },
      ],
      featuredLabel: 'Desk-to-Street Tailoring',
    },
  },
  {
    label: 'Bottomwear',
    to: '/products?navGroup=Bottomwear',
    mega: {
      heading: 'BOTTOMWEAR',
      links: [
        { label: 'Relaxed & Selvedge Jeans', to: '/category/jeans' },
        { label: 'Cargo & Chino Joggers', to: '/category/joggers' },
        { label: 'All Bottomwear', to: '/products?navGroup=Bottomwear' },
      ],
      featuredLabel: 'Structured Comfort Fits',
    },
  },
  {
    label: 'Hoodies',
    to: '/category/hoodies',
    mega: {
      heading: 'HOODIES & LAYERS',
      links: [
        { label: '420 GSM Pullover Hoodies', to: '/category/hoodies' },
        { label: 'Outerwear & Utility Layers', to: '/category/hoodies' },
      ],
      featuredLabel: 'Winter Streetwear Edit',
    },
  },
  {
    label: 'Footwear',
    to: '/category/footwear',
    mega: {
      heading: 'FOOTWEAR',
      links: [
        { label: 'High-Top Court Sneakers', to: '/category/footwear' },
        { label: 'Retro Mesh Runners', to: '/category/footwear' },
      ],
      featuredLabel: 'Urban Footwear Drops',
    },
  },
  {
    label: 'Accessories',
    to: '/category/accessories',
    mega: {
      heading: 'STUDIO ACCESSORIES',
      links: [
        { label: 'Minimalist Watches', to: '/category/accessories' },
        { label: 'Polarized Sunglasses', to: '/category/accessories' },
      ],
      featuredLabel: 'Everyday Finishing Touches',
    },
  },
];

export default function StoreLayout() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { cartCount, wishlistIds } = useCart();
  const { settings, categories } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const [footerEmail, setFooterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const searchInputRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveMega(null);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get(`/products?search=${encodeURIComponent(trimmed)}&limit=5`);
        setSearchResults(data.products || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
  };

  const handleFooterSubscribe = async (e) => {
    e.preventDefault();
    if (!footerEmail.trim()) return;
    setSubscribing(true);
    try {
      const { data } = await api.post('/newsletter/subscribe', { email: footerEmail.trim() });
      showToast(data.message);
      setFooterEmail('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Subscription failed.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const getMegaPreviewImage = (label) => {
    const cat = categories.find((c) => c.navGroup === label || c.name === label);
    return cat?.image || '/uploads/seed/hero-1.jpg';
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-950">
      {/* Slim Announcement Bar */}
      {settings?.announcementActive !== false && (
        <div className="bg-neutral-950 text-white text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase py-2 px-4 text-center">
          <Link to={settings?.announcementLink || '/products'} className="hover:underline underline-offset-4">
            {settings?.announcementText ||
              'NEW SEASON, NEW STYLE | EXTRA 10% OFF ON YOUR FIRST ORDER — CODE: AURA10'}
          </Link>
        </div>
      )}

      {/* Sticky Navigation Header */}
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Button + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-neutral-900 hover:bg-neutral-100 rounded-md"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="shrink-0">
              <BrandLogo settings={settings} />
            </Link>
          </div>

          {/* Center: Desktop Navigation with Mega-Menu */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {NAV_ITEMS.map((item) => (
              <div
                key={item.label}
                onMouseEnter={() => setActiveMega(item.label)}
                className="relative"
              >
                <Link
                  to={item.to}
                  className={`px-2.5 xl:px-3 py-5 text-xs font-bold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors ${
                    activeMega === item.label ? 'text-red-700' : 'text-neutral-900 hover:text-red-700'
                  }`}
                >
                  {item.label}
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </Link>
              </div>
            ))}
          </nav>

          {/* Right: Search, Account, Wishlist, Bag */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
              className="p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors flex items-center gap-1.5"
              aria-label="Account"
              title={isAuthenticated ? user?.fullName : 'Sign In'}
            >
              <User className="w-5 h-5" />
              {isAuthenticated && (
                <span className="hidden xl:inline text-xs font-semibold max-w-[90px] truncate">
                  {user?.fullName?.split(' ')[0]}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated ? '/account/wishlist' : '/login'}
              className="relative p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-neutral-950 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mega Menu Dropdown */}
        {activeMega && (
          <div className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-neutral-200 shadow-xl animate-fadeIn">
            {(() => {
              const current = NAV_ITEMS.find((n) => n.label === activeMega);
              if (!current) return null;
              return (
                <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8 items-center">
                  <div className="col-span-4 space-y-4">
                    <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-neutral-400">
                      {current.mega.heading}
                    </p>
                    <ul className="space-y-2.5">
                      {current.mega.links.map((lnk) => (
                        <li key={lnk.label}>
                          <Link
                            to={lnk.to}
                            className="text-sm font-semibold text-neutral-800 hover:text-red-700 inline-flex items-center gap-2 group"
                          >
                            {lnk.label}
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="col-span-4 space-y-3 border-l border-neutral-100 pl-8">
                    <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-neutral-400">
                      CURATED FILTERS
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {['S', 'M', 'L', 'XL'].map((sz) => (
                        <Link
                          key={sz}
                          to={`/products?size=${sz}`}
                          className="px-3 py-1.5 border border-neutral-200 text-xs font-semibold hover:border-neutral-950 hover:bg-neutral-950 hover:text-white transition-colors"
                        >
                          Size {sz}
                        </Link>
                      ))}
                    </div>
                    <p className="text-xs text-neutral-500 pt-2">
                      Complimentary express delivery across India on orders over ₹999.
                    </p>
                  </div>

                  <div className="col-span-4">
                    <Link
                      to={current.to}
                      className="group relative block aspect-[16/9] overflow-hidden bg-neutral-100"
                    >
                      <SafeImage
                        src={getMegaPreviewImage(current.label)}
                        alt={current.label}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-4">
                        <span className="text-[10px] font-bold tracking-[0.2em] text-neutral-300 uppercase">
                          FEATURED EDIT
                        </span>
                        <span className="text-sm font-bold text-white">{current.mega.featuredLabel}</span>
                      </div>
                    </Link>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-neutral-200 bg-white py-4 px-4 sm:px-6 lg:px-8 shadow-lg animate-fadeIn">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search oversized tees, hoodies, denim, sneakers..."
                  className="w-full pl-10 pr-24 py-2.5 bg-neutral-100 border border-transparent focus:border-neutral-950 focus:bg-white text-sm outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 px-4 py-1.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800"
                >
                  Search
                </button>
              </form>

              {searchQuery.trim() && (
                <div className="mt-3 border border-neutral-200 divide-y divide-neutral-100 max-h-80 overflow-y-auto bg-white">
                  {searching ? (
                    <p className="p-4 text-xs text-neutral-500">Searching NEW AURA catalog...</p>
                  ) : searchResults.length === 0 ? (
                    <p className="p-4 text-xs text-neutral-500">
                      No products matched "{searchQuery}". Press Search to browse all styles.
                    </p>
                  ) : (
                    searchResults.map((prod) => (
                      <Link
                        key={prod._id}
                        to={`/products/${prod.slug}`}
                        className="flex items-center gap-3 p-2.5 hover:bg-neutral-50 transition-colors"
                      >
                        <SafeImage
                          src={prod.images?.[0]}
                          alt={prod.name}
                          className="w-11 h-14 object-cover bg-neutral-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-neutral-950 truncate">{prod.name}</p>
                          <p className="text-xs text-neutral-500">{prod.category?.name}</p>
                        </div>
                        <span className="text-sm font-bold text-neutral-950">
                          {formatCurrency(prod.sellingPrice)}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
              <BrandLogo settings={settings} size="sm" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-neutral-600 hover:text-neutral-950"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-1 flex-1">
              {NAV_ITEMS.map((item) => (
                <div key={item.label} className="border-b border-neutral-100 py-2">
                  <Link
                    to={item.to}
                    className="block py-1.5 text-sm font-bold uppercase tracking-wider text-neutral-950"
                  >
                    {item.label}
                  </Link>
                  <div className="pl-3 space-y-1 mt-1">
                    {item.mega.links.map((sub) => (
                      <Link
                        key={sub.label}
                        to={sub.to}
                        className="block py-1 text-xs text-neutral-600 hover:text-neutral-950"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-2">
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="block w-full py-2.5 text-center bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
              >
                {isAuthenticated ? `My Account (${user?.fullName?.split(' ')[0]})` : 'Sign In / Register'}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="block w-full py-2 text-center border border-neutral-950 text-neutral-950 text-xs font-bold uppercase tracking-wider"
                >
                  Open Admin Panel
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Brand Trust Strip */}
      <section className="border-t border-neutral-200 bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <Truck className="w-6 h-6 text-neutral-900" />
            <h4 className="text-xs font-bold uppercase tracking-[0.16em]">Free Express Delivery</h4>
            <p className="text-xs text-neutral-500">
              Complimentary shipping above ₹{settings?.freeShippingThreshold || 999} across India
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 text-neutral-900" />
            <h4 className="text-xs font-bold uppercase tracking-[0.16em]">30-Day Easy Returns</h4>
            <p className="text-xs text-neutral-500">Hassle-free doorstep pickup & instant size exchanges</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-neutral-900" />
            <h4 className="text-xs font-bold uppercase tracking-[0.16em]">COD & Studio Quality</h4>
            <p className="text-xs text-neutral-500">260–420 GSM certified fabrics with Cash on Delivery</p>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="bg-neutral-950 text-neutral-300 pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-neutral-800">
            {/* Brand & Socials */}
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo settings={settings} light />
              <p className="text-xs leading-relaxed text-neutral-400 max-w-sm">
                {settings?.footerAbout ||
                  'NEW AURA crafts elevated everyday menswear—uniting heavyweight organic fabrics, relaxed streetwear silhouettes, and contemporary tailoring.'}
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={settings?.socialLinks?.instagram || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-neutral-900 hover:bg-white hover:text-neutral-950 rounded-full transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={settings?.socialLinks?.twitter || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-neutral-900 hover:bg-white hover:text-neutral-950 rounded-full transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={settings?.socialLinks?.facebook || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-neutral-900 hover:bg-white hover:text-neutral-950 rounded-full transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={settings?.socialLinks?.youtube || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-neutral-900 hover:bg-white hover:text-neutral-950 rounded-full transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Customer Care */}
            <div className="lg:col-span-2 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-[0.18em] text-white">Company</h5>
              <ul className="space-y-2 text-xs text-neutral-400">
                <li>
                  <Link to="/info/about" className="hover:text-white transition-colors">
                    About New Aura
                  </Link>
                </li>
                <li>
                  <Link to="/info/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/info/faqs" className="hover:text-white transition-colors">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    Shop All Menswear
                  </Link>
                </li>
              </ul>
            </div>

            {/* Policies */}
            <div className="lg:col-span-3 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-[0.18em] text-white">Policies & Help</h5>
              <ul className="space-y-2 text-xs text-neutral-400">
                <li>
                  <Link to="/info/shipping-policy" className="hover:text-white transition-colors">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link to="/info/return-policy" className="hover:text-white transition-colors">
                    Return & Exchange Policy
                  </Link>
                </li>
                <li>
                  <Link to="/info/privacy-policy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/info/terms" className="hover:text-white transition-colors">
                    Terms & Conditions
                  </Link>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-3 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                Join the Inner Circle
              </h5>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Early access to limited drops, private lookbooks, and 10% off your first order.
              </p>
              <form onSubmit={handleFooterSubscribe} className="flex">
                <input
                  type="email"
                  required
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 bg-neutral-900 border border-neutral-800 px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="bg-white text-neutral-950 px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors shrink-0"
                >
                  {subscribing ? '...' : 'Join'}
                </button>
              </form>
              <p className="text-[11px] text-neutral-500">
                {settings?.contactEmail || 'care@newaura.in'} • {settings?.contactPhone || '+91 80 4568 9200'}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
            <p>© {new Date().getFullYear()} {settings?.brandName || 'NEW AURA'} Apparel Pvt. Ltd. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/account" className="hover:text-neutral-300">
                Customer Portal
              </Link>
              <span>•</span>
              <Link to="/admin" className="hover:text-neutral-300">
                Admin Dashboard
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
