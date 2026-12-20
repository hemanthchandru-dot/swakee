import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShieldCheck, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Coloured Lenses', to: '/shop?category=coloured-lenses' },
  { label: 'Power Lenses', to: '/shop?category=power-lenses' },
  { label: 'Toric Lenses', to: '/shop?category=toric-astigmatism-lenses' },
  { label: 'Best Sellers', to: '/shop?bestSeller=true' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const { settings, cartCount, setCartDrawerOpen, profile, wishlistIds } = useStore();
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <div className="sticky top-0 z-40">
      {announcementVisible && settings?.announcementText && (
        <div className="relative flex min-h-[34px] items-center justify-center bg-[#1D1B1E] px-10 py-1.5 text-center text-xs tracking-wide text-[#FAF8F5]">
          <p className="truncate">{settings.announcementText}</p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#FAF8F5]/70 transition-colors hover:text-[#FAF8F5]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#1D1B1E]/10 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4] xl:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link
              to="/"
              className="font-editorial text-2xl font-semibold tracking-[0.22em] text-[#1D1B1E] whitespace-nowrap shrink-0 sm:text-3xl"
            >
              SWAKEE
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5 2xl:gap-7 text-sm font-medium text-[#5C555E]"
          >
            {NAV_LINKS.map((item) => {
              const currentFull = `${location.pathname}${location.search}`;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : currentFull === item.to ||
                    (item.to === '/shop' && location.pathname === '/shop' && !location.search);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#1D1B1E] ${
                    isActive
                      ? 'text-[#1D1B1E] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-[#8C6D7B]'
                      : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search lenses"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4]"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4]"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlistIds.size > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8C6D7B] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {wishlistIds.size}
                </span>
              )}
            </Link>

            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                aria-label="Admin Dashboard"
                title="Admin Dashboard"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#EFEAF4] px-3 text-xs font-semibold text-[#1D1B1E] transition-colors hover:bg-[#DDD4E8] whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-4 w-4 text-[#6E515F]" />
                <span className="hidden md:inline">Admin</span>
              </Link>
            )}

            <Link
              to="/account"
              aria-label="Account"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4]"
            >
              <User className="h-[19px] w-[19px]" />
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative inline-flex h-10 items-center gap-2 rounded-full bg-[#1D1B1E] px-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#322E34] whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Search Dropdown */}
        {searchOpen && (
          <div className="border-t border-[#1D1B1E]/10 bg-[#FAF8F5] px-4 py-4">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-2xl items-center gap-3"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C555E]" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Hazel, Pearl Grey, Honey, Daily, Power lenses..."
                  autoFocus
                  className="w-full rounded-full border border-[#1D1B1E]/15 bg-white py-2.5 pl-10 pr-4 text-sm text-[#1D1B1E] placeholder:text-[#5C555E]/70 focus:border-[#8C6D7B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#1D1B1E] px-5 py-2.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:bg-[#322E34] whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#5C555E] hover:bg-[#EFEAF4]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#1D1B1E]/10 bg-[#FAF8F5] px-6 py-5 xl:hidden">
            <nav className="flex flex-col space-y-3">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-base font-medium text-[#1D1B1E] transition-colors hover:text-[#6E515F]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="border-t border-[#1D1B1E]/10 pt-3 flex flex-col space-y-2.5 text-sm text-[#5C555E]">
                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)}>
                  Wishlist ({wishlistIds.size})
                </Link>
                <Link to="/track-order" onClick={() => setMobileMenuOpen(false)}>
                  Track Order
                </Link>
                <Link to="/account" onClick={() => setMobileMenuOpen(false)}>
                  My Account
                </Link>
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-semibold text-[#6E515F]"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
