import React, { useState } from 'react';
import {
  ChevronDown,
  ClipboardList,
  Instagram,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Category } from '../../types';
import { useStore } from '../../context/StoreContext';

interface HeaderProps {
  selectedCategory: Category | 'All';
  onSelectCategory: (cat: Category | 'All') => void;
  onOpenCustomPage: (slug: string) => void;
  onNavigateHome: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedCategory,
  onSelectCategory,
  onOpenCustomPage,
  onNavigateHome,
  onOpenSearch,
  onOpenCart,
}) => {
  const {
    categories,
    customPages,
    cart,
    siteConfig,
    currentUser,
    openLoginModal,
    logoutCustomer,
    setMyOrdersOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const firstName = currentUser ? currentUser.fullName.trim().split(' ')[0] : '';

  const navCategories = categories.filter((c) => c.showInNav !== false);
  const navPages = customPages.filter((p) => p.published && p.showInNav);

  const handleCategoryClick = (cat: Category | 'All') => {
    onNavigateHome();
    onSelectCategory(cat);
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const scrollToSection = (sectionId: string) => {
    onNavigateHome();
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-[#1C1917] text-[#FAF8F5] text-[11px] sm:text-xs tracking-wide py-2 px-4 border-b border-[#9A6B42]/30">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
          <p className="truncate font-medium">{siteConfig.announcementText}</p>
          <a
            href={siteConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 shrink-0 text-[#E6C9A8] hover:text-[#FAF8F5] underline decoration-[#9A6B42] underline-offset-4 transition-colors"
          >
            <Instagram className="w-3 h-3" />
            <span>{siteConfig.instagramHandle}</span>
          </a>
        </div>
      </div>

      {/* Main Sticky Glassmorphic Navbar */}
      <div className="backdrop-blur-md bg-[#FAF8F5]/90 border-b border-[#E7E0D8] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Mobile Menu Button + Clean Editorial Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 -ml-2 text-[#1C1917] hover:text-[#9A6B42] transition-colors cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigateHome();
                onSelectCategory('All');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left group cursor-pointer"
            >
              <span className="block font-editorial text-xl sm:text-[24px] xl:text-[26px] font-semibold tracking-tight text-[#1C1917] leading-none group-hover:text-[#9A6B42] transition-colors whitespace-nowrap">
                Maguva&apos;s Designing Hub
              </span>
            </button>
          </div>

          {/* Desktop Dynamic Navigation */}
          <nav className="hidden lg:flex items-center justify-center gap-3 xl:gap-4 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => handleCategoryClick('All')}
              className={`text-[11px] uppercase tracking-[0.11em] whitespace-nowrap transition-colors pb-1 border-b cursor-pointer ${
                selectedCategory === 'All'
                  ? 'text-[#9A6B42] border-[#9A6B42] font-semibold'
                  : 'text-[#1C1917]/80 border-transparent hover:text-[#9A6B42]'
              }`}
            >
              All Edits
            </button>
            {navCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.name)}
                className={`text-[11px] uppercase tracking-[0.1em] whitespace-nowrap transition-colors pb-1 border-b cursor-pointer ${
                  selectedCategory === cat.name
                    ? 'text-[#9A6B42] border-[#9A6B42] font-semibold'
                    : 'text-[#1C1917]/80 border-transparent hover:text-[#9A6B42]'
                }`}
              >
                {cat.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollToSection('design-references')}
              className="text-[11px] uppercase tracking-[0.1em] whitespace-nowrap text-[#9A6B42] font-semibold hover:text-[#1C1917] transition-colors pb-1 border-b border-transparent cursor-pointer"
            >
              References
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('client-diaries')}
              className="text-[11px] uppercase tracking-[0.1em] whitespace-nowrap text-[#1C1917]/80 hover:text-[#9A6B42] transition-colors pb-1 border-b border-transparent cursor-pointer"
            >
              Client Diaries
            </button>
            {navPages.map((pg) => (
              <button
                key={pg.id}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCustomPage(pg.slug);
                }}
                className="text-[11px] uppercase tracking-[0.1em] whitespace-nowrap text-[#1C1917]/80 hover:text-[#9A6B42] transition-colors pb-1 border-b border-transparent cursor-pointer"
              >
                {pg.title}
              </button>
            ))}
          </nav>

          {/* Right Actions (Instagram, Search, Shopping Bag, Customer Profile) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full text-[#1C1917] hover:bg-[#F3EFEA] hover:text-[#9A6B42] transition-colors"
              aria-label={`Follow ${siteConfig.instagramHandle} on Instagram`}
              title={`Instagram ${siteConfig.instagramHandle}`}
            >
              <Instagram className="w-[18px] h-[18px]" />
            </a>

            <button
              type="button"
              onClick={onOpenSearch}
              className="p-2 rounded-full text-[#1C1917] hover:bg-[#F3EFEA] hover:text-[#9A6B42] transition-colors cursor-pointer"
              aria-label="Search designs"
              title="Search Collection"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative p-2 rounded-full text-[#1C1917] hover:bg-[#F3EFEA] hover:text-[#9A6B42] transition-colors cursor-pointer"
              aria-label="Shopping Bag"
              title="Your Shopping Bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#9A6B42] text-[#FAF8F5] text-[10px] font-semibold flex items-center justify-center shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>

            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#9A6B42]/45 text-xs font-semibold text-[#1C1917] hover:border-[#9A6B42] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#9A6B42]" />
                  <span className="max-w-[90px] truncate">Hi, {firstName}</span>
                  <ChevronDown className="w-3 h-3 text-[#1C1917]/60" />
                </button>

                {profileMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] shadow-xl py-2 z-50 animate-fade-in"
                    onMouseLeave={() => setProfileMenuOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-[#E7E0D8]">
                      <p className="text-xs font-semibold text-[#1C1917] truncate">
                        {currentUser.fullName}
                      </p>
                      <p className="text-[11px] text-[#1C1917]/65 truncate">
                        +91 {currentUser.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setMyOrdersOpen(true);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#1C1917] hover:bg-[#F3EFEA] flex items-center gap-2 cursor-pointer"
                    >
                      <ClipboardList className="w-3.5 h-3.5 text-[#9A6B42]" />
                      <span>My Orders &amp; Fittings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        logoutCustomer();
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-red-700 hover:bg-[#F3EFEA] flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openLoginModal(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] hover:border-[#9A6B42] text-xs font-semibold text-[#1C1917] transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#9A6B42]" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Category Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E7E0D8] bg-[#FAF8F5] px-4 py-4 space-y-1.5 animate-fade-in">
            <button
              type="button"
              onClick={() => handleCategoryClick('All')}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#F3EFEA] text-[#9A6B42] font-semibold'
                  : 'text-[#1C1917]'
              }`}
            >
              All Edits
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.name)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm cursor-pointer ${
                  selectedCategory === cat.name
                    ? 'bg-[#F3EFEA] text-[#9A6B42] font-semibold'
                    : 'text-[#1C1917]'
                }`}
              >
                {cat.name}
              </button>
            ))}
            <div className="pt-2 mt-2 border-t border-[#E7E0D8] space-y-1">
              <button
                type="button"
                onClick={() => scrollToSection('design-references')}
                className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#9A6B42] cursor-pointer"
              >
                Design Reference Lookbook
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('client-diaries')}
                className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#1C1917] cursor-pointer"
              >
                Client Diaries
              </button>
              {navPages.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCustomPage(pg.slug);
                  }}
                  className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#1C1917] cursor-pointer"
                >
                  {pg.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
