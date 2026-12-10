import { Suspense, lazy, useEffect, useState } from 'react';
import { Award, CheckCircle2, Scissors, Sparkles } from 'lucide-react';
import { Category, Product } from './types';
import { useStore } from './context/StoreContext';
import { Header } from './components/storefront/Header';
import { PromoCountdownBanner } from './components/storefront/PromoCountdownBanner';
import { HeroSection } from './components/storefront/HeroSection';
import { CategoryStrip } from './components/storefront/CategoryStrip';
import { InstagramCarousel } from './components/storefront/InstagramCarousel';
import { ReelLightboxModal } from './components/storefront/ReelLightboxModal';
import { ProductGrid } from './components/storefront/ProductGrid';
import { DesignReferenceSection } from './components/storefront/DesignReferenceSection';
import { ClientDiariesSection } from './components/storefront/ClientDiariesSection';
import { CustomPageView } from './components/storefront/CustomPageView';
import { ProductDetailModal } from './components/storefront/ProductDetailModal';
import { SearchDrawer } from './components/storefront/SearchDrawer';
import { CartDrawer } from './components/storefront/CartDrawer';
import { CustomTailoringModal } from './components/storefront/CustomTailoringModal';
import { CustomerLoginModal } from './components/storefront/CustomerLoginModal';
import { MyOrdersDrawer } from './components/storefront/MyOrdersDrawer';
import { PolicyModal, PolicyTopic } from './components/storefront/PolicyModal';
import { Footer } from './components/storefront/Footer';
import { applySeoAndSchema } from './utils/seo';

const AdminStudio = lazy(() =>
  import('./components/admin/AdminStudio').then((m) => ({ default: m.AdminStudio }))
);

type AppRoute =
  | { kind: 'home' }
  | { kind: 'admin' }
  | { kind: 'page'; slug: string };

function parseRoute(): AppRoute {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash === '#/admin' ||
    hash.startsWith('#/admin/')
  ) {
    return { kind: 'admin' };
  }
  if (path.startsWith('/page/')) {
    return { kind: 'page', slug: path.replace(/^\/page\//, '').replace(/\/$/, '') };
  }
  if (hash.startsWith('#/page/')) {
    return { kind: 'page', slug: hash.replace(/^#\/page\//, '').replace(/\/$/, '') };
  }
  return { kind: 'home' };
}

export function App() {
  const {
    products,
    customPages,
    seoSettings,
    instagramReels,
    toastMessage,
    cartOpen,
    setCartOpen,
    customTailoringOpen,
    setCustomTailoringOpen,
    triggerProtectedAction,
  } = useStore();

  const [route, setRoute] = useState<AppRoute>(() => parseRoute());
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');

  const [searchOpen, setSearchOpen] = useState(false);

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeReelIndex, setActiveReelIndex] = useState<number | null>(null);
  const [policyTopic, setPolicyTopic] = useState<PolicyTopic | null>(null);

  useEffect(() => {
    const syncRoute = () => setRoute(parseRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Apply Live SEO Meta & LocalBusiness + Product JSON-LD Schema
  useEffect(() => {
    applySeoAndSchema(seoSettings, products, activeProduct);
  }, [seoSettings, products, activeProduct]);

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setRoute({ kind: 'admin' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStorefront = () => {
    window.history.pushState({}, '', '/');
    setRoute({ kind: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCustomPage = (slug: string) => {
    window.history.pushState({}, '', `/page/${slug}`);
    setRoute({ kind: 'page', slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShopProductId = (productId: string) => {
    const found = products.find((p) => p.id === productId) || products[0];
    if (found) setActiveProduct(found);
  };

  const activeCustomPage =
    route.kind === 'page'
      ? customPages.find((p) => p.slug.toLowerCase() === route.slug.toLowerCase())
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      {route.kind === 'admin' ? (
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-sm font-medium text-[#9A6B42]">
              Loading Staff Portal...
            </div>
          }
        >
          <AdminStudio onBackToStorefront={navigateToStorefront} />
        </Suspense>
      ) : (
        <>
          <Header
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onOpenCustomPage={navigateToCustomPage}
            onNavigateHome={navigateToStorefront}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenCart={() => setCartOpen(true)}
          />

          <PromoCountdownBanner />

          <main className="flex-1">
            {route.kind === 'page' ? (
              <CustomPageView
                page={activeCustomPage}
                onBackHome={navigateToStorefront}
                onSelectProduct={setActiveProduct}
              />
            ) : (
              <>
                <HeroSection
                  onExplore={() => {
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onBookCustomTailoring={() => triggerProtectedAction({ type: 'book_video_call' })}
                />

                <CategoryStrip
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />

                <ProductGrid
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onSelectProduct={setActiveProduct}
                />

                <InstagramCarousel
                  onOpenReel={(idx) => setActiveReelIndex(idx)}
                  onShopProductId={handleShopProductId}
                />

                <DesignReferenceSection />

                <ClientDiariesSection onSelectProduct={setActiveProduct} />

                {/* Boutique Craftsmanship Promise Strip */}
                <section className="py-12 sm:py-14 bg-[#FAF8F5] border-b border-[#E7E0D8]">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-2">
                      <Sparkles className="w-5 h-5 text-[#9A6B42]" />
                      <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                        Hand-Embroidered Maggam
                      </h3>
                      <p className="text-xs text-[#1C1917]/75 leading-relaxed">
                        Every bridal blouse is tension-framed on traditional adda looms with real
                        zardosi, dabka, and freshwater pearls by master karigars.
                      </p>
                    </div>
                    <div className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-2">
                      <Scissors className="w-5 h-5 text-[#9A6B42]" />
                      <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                        Video-Call Custom Fit
                      </h3>
                      <p className="text-xs text-[#1C1917]/75 leading-relaxed">
                        Ordering from Hyderabad, Bengaluru, or abroad? Book a guided WhatsApp video
                        fitting with our Vijayawada head tailor.
                      </p>
                    </div>
                    <div className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-2">
                      <Award className="w-5 h-5 text-[#9A6B42]" />
                      <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                        Trusted Since 2012
                      </h3>
                      <p className="text-xs text-[#1C1917]/75 leading-relaxed">
                        Rated 4.8 ★ across 119+ brides and families in Andhra Pradesh for
                        Three-Piece Sets, Specialty Sarees, and Mother &amp; Baby ensembles.
                      </p>
                    </div>
                  </div>
                </section>
              </>
            )}

            <Footer
              onSelectCategory={(cat) => {
                navigateToStorefront();
                setSelectedCategory(cat);
              }}
              onOpenCustomPage={navigateToCustomPage}
              onBookCustomTailoring={() => triggerProtectedAction({ type: 'book_video_call' })}
              onOpenPolicy={(topic) => setPolicyTopic(topic)}
              onOpenStaffPortal={navigateToAdmin}
            />
          </main>

          {/* Drawers & Modals */}
          <SearchDrawer
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectProduct={setActiveProduct}
          />

          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

          <ProductDetailModal
            product={activeProduct}
            onClose={() => setActiveProduct(null)}
          />

          <ReelLightboxModal
            reels={instagramReels}
            activeIndex={activeReelIndex}
            products={products}
            onClose={() => setActiveReelIndex(null)}
            onChangeIndex={setActiveReelIndex}
            onViewProduct={(product) => setActiveProduct(product)}
          />

          <CustomTailoringModal
            open={customTailoringOpen}
            onClose={() => setCustomTailoringOpen(false)}
          />

          <CustomerLoginModal />
          <MyOrdersDrawer />
          <PolicyModal topic={policyTopic} onClose={() => setPolicyTopic(null)} />
        </>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[80] max-w-sm px-4 py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs font-medium shadow-xl border border-[#9A6B42]/50 flex items-center gap-2 animate-modal-in">
          <CheckCircle2 className="w-4 h-4 text-[#E6C9A8] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
