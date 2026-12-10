import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  FolderPlus,
  Globe,
  Heart,
  Instagram,
  Layers,
  LogOut,
  RotateCcw,
  Scissors,
  Sliders,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AnalyticsTab } from './AnalyticsTab';
import { InventoryTab } from './InventoryTab';
import { CategoriesTab } from './CategoriesTab';
import { CouponsAndCodTab } from './CouponsAndCodTab';
import { PagesAndSeoTab } from './PagesAndSeoTab';
import { ReelsManagerTab } from './ReelsManagerTab';
import { OrdersTab } from './OrdersTab';
import { SiteSettingsTab } from './SiteSettingsTab';
import { ClientDiariesTab } from './ClientDiariesTab';
import { DesignReferencesTab } from './DesignReferencesTab';
import { getLocalStorageUsageStats } from '../../utils/formatters';
import { AdminLoginScreen } from './AdminLoginScreen';

type AdminTab =
  | 'analytics'
  | 'inventory'
  | 'categories'
  | 'coupons'
  | 'pages_seo'
  | 'references'
  | 'diaries'
  | 'site'
  | 'reels'
  | 'orders';

interface AdminStudioProps {
  onBackToStorefront: () => void;
}

export const AdminStudio: React.FC<AdminStudioProps> = ({ onBackToStorefront }) => {
  const {
    products,
    categories,
    coupons,
    customPages,
    designReferences,
    clientDiaries,
    instagramReels,
    orders,
    cart,
    adminAuthenticated,
    logoutAdmin,
    resetDemoData,
  } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [confirmReset, setConfirmReset] = useState(false);

  if (!adminAuthenticated) {
    return <AdminLoginScreen onBackToStorefront={onBackToStorefront} />;
  }

  const activeCartQty = cart.reduce((s, i) => s + i.quantity, 0);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetDemoData();
    setConfirmReset(false);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    {
      id: 'orders',
      label: `Orders & Bags (${orders.length}${activeCartQty > 0 ? ` • ${activeCartQty}` : ''})`,
      icon: <ClipboardList className="w-3.5 h-3.5" />,
    },
    {
      id: 'inventory',
      label: `Inventory (${products.length})`,
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      id: 'categories',
      label: `Categories (${categories.length})`,
      icon: <FolderPlus className="w-3.5 h-3.5" />,
    },
    {
      id: 'coupons',
      label: `Coupons & COD (${coupons.length})`,
      icon: <Tag className="w-3.5 h-3.5" />,
    },
    {
      id: 'pages_seo',
      label: `Pages & SEO (${customPages.length})`,
      icon: <Globe className="w-3.5 h-3.5" />,
    },
    {
      id: 'references',
      label: `References (${designReferences.length})`,
      icon: <Scissors className="w-3.5 h-3.5" />,
    },
    {
      id: 'diaries',
      label: `Client Diaries (${clientDiaries.length})`,
      icon: <Heart className="w-3.5 h-3.5" />,
    },
    {
      id: 'reels',
      label: `Reels (${instagramReels.length})`,
      icon: <Instagram className="w-3.5 h-3.5" />,
    },
    { id: 'site', label: 'Settings & Health', icon: <Sliders className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between">
      {/* Standalone Admin Portal Top Bar */}
      <div>
        <header className="sticky top-0 z-30 bg-[#1C1917] text-[#FAF8F5] border-b border-[#9A6B42]/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#E6C9A8]" />
              <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight">
                Maguva&apos;s Designing Hub
              </span>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#FAF8F5]/10 text-[#E6C9A8] text-[10px] uppercase tracking-widest">
                Enterprise Staff Portal
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] text-[#1C1917] text-xs font-semibold hover:bg-[#E6C9A8] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>View Public Site</span>
              </button>

              <button
                type="button"
                onClick={logoutAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#FAF8F5]/25 text-[#FAF8F5]/85 hover:text-[#FAF8F5] hover:border-[#E6C9A8] text-xs font-medium transition-colors cursor-pointer"
                title="Lock Staff Portal"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lock Portal</span>
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
          {/* Studio Heading */}
          <div className="pb-5 border-b border-[#E7E0D8]">
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Boutique Control Center
            </h1>
            <p className="text-xs sm:text-sm text-[#1C1917]/65 mt-1">
              Real-time analytics, unlimited categories, custom pages, multi-coupons, COD rules,
              Shiprocket AWB dispatch, and SEO schema management.
            </p>
          </div>

          {/* Multi-Tab Navigation */}
          <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#1C1917] text-[#FAF8F5] shadow-sm'
                    : 'text-[#1C1917]/75 hover:text-[#1C1917]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Content */}
          <div>
            {activeTab === 'analytics' && <AnalyticsTab />}
            {activeTab === 'inventory' && <InventoryTab />}
            {activeTab === 'categories' && <CategoriesTab />}
            {activeTab === 'coupons' && <CouponsAndCodTab />}
            {activeTab === 'pages_seo' && <PagesAndSeoTab />}
            {activeTab === 'references' && <DesignReferencesTab />}
            {activeTab === 'diaries' && <ClientDiariesTab />}
            {activeTab === 'site' && <SiteSettingsTab />}
            {activeTab === 'reels' && <ReelsManagerTab />}
            {activeTab === 'orders' && <OrdersTab />}
          </div>
        </div>
      </div>

      {/* Admin Footer with Storage Meter & Reset Demo Data */}
      <footer className="border-t border-[#E7E0D8] bg-[#F3EFEA] py-5 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#1C1917]/70">
            <span>Standalone Staff Portal (`/admin` / `#/admin`) • Multi-tab sync active.</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] font-mono">
              Storage: {getLocalStorageUsageStats().usedKB} / 5120 KB
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              confirmReset
                ? 'bg-red-700 text-white border-red-700'
                : 'bg-[#FAF8F5] text-[#1C1917] border-[#E7E0D8] hover:border-[#9A6B42] hover:text-[#9A6B42]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {confirmReset ? 'Click Again to Confirm Reset Demo Data' : 'Reset Demo Data'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
