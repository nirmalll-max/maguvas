import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Globe,
  ImagePlus,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CustomPage } from '../../types';
import { compressImageFile } from '../../utils/formatters';
import { buildJsonLdGraph, generateSitemapXml } from '../../utils/seo';

export const PagesAndSeoTab: React.FC = () => {
  const {
    customPages,
    categories,
    products,
    seoSettings,
    addCustomPage,
    updateCustomPage,
    deleteCustomPage,
    updateSeoSettings,
    showToast,
  } = useStore();

  // Custom Page Builder state
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [heroHeadline, setHeroHeadline] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroImage, setHeroImage] = useState('/images/hero-editorial.jpg');
  const [bodyText, setBodyText] = useState('');
  const [linkedCategory, setLinkedCategory] = useState(categories[0]?.name || 'All');
  const [showInNav, setShowInNav] = useState(true);
  const [showInFooter, setShowInFooter] = useState(true);
  const [published, setPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  // SEO form state
  const [metaTitle, setMetaTitle] = useState(seoSettings.metaTitle);
  const [metaDescription, setMetaDescription] = useState(seoSettings.metaDescription);
  const [keywords, setKeywords] = useState(seoSettings.keywords);
  const [ogImage, setOgImage] = useState(seoSettings.ogImage);
  const [canonicalBaseUrl, setCanonicalBaseUrl] = useState(seoSettings.canonicalBaseUrl);
  const [geoLat, setGeoLat] = useState(seoSettings.geoLat);
  const [geoLng, setGeoLng] = useState(seoSettings.geoLng);
  const [ratingValue, setRatingValue] = useState(seoSettings.ratingValue);
  const [reviewCount, setReviewCount] = useState(seoSettings.reviewCount);

  const resetPageForm = () => {
    setEditingPageId(null);
    setTitle('');
    setSlug('');
    setHeroHeadline('');
    setHeroSubtitle('');
    setHeroImage('/images/hero-editorial.jpg');
    setBodyText('');
    setLinkedCategory(categories[0]?.name || 'All');
    setShowInNav(true);
    setShowInFooter(true);
    setPublished(true);
  };

  const handleEditPage = (p: CustomPage) => {
    setEditingPageId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setHeroHeadline(p.heroHeadline);
    setHeroSubtitle(p.heroSubtitle);
    setHeroImage(p.heroImage);
    setBodyText(p.bodyText);
    setLinkedCategory(p.linkedCategory);
    setShowInNav(p.showInNav);
    setShowInFooter(p.showInFooter);
    setPublished(p.published);
  };

  const handleHeroUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 1400, 900, 220 * 1024);
      setHeroImage(compressed);
      showToast('Page hero image compressed & ready');
    } catch {
      showToast('Failed to process image');
    } finally {
      setUploading(false);
    }
  };

  const handleSavePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !heroHeadline.trim()) {
      showToast('Enter page title and hero headline');
      return;
    }
    const finalSlug =
      slug.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      heroHeadline: heroHeadline.trim(),
      heroSubtitle: heroSubtitle.trim(),
      heroImage: heroImage.trim() || '/images/hero-editorial.jpg',
      bodyText: bodyText.trim(),
      linkedCategory,
      showInNav,
      showInFooter,
      published,
    };

    if (editingPageId) {
      updateCustomPage(editingPageId, payload);
    } else {
      addCustomPage(payload);
    }
    resetPageForm();
  };

  const handleSaveSeo = (e: React.FormEvent) => {
    e.preventDefault();
    updateSeoSettings({
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
      keywords: keywords.trim(),
      ogImage: ogImage.trim(),
      canonicalBaseUrl: canonicalBaseUrl.trim(),
      geoLat: geoLat.trim(),
      geoLng: geoLng.trim(),
      ratingValue: ratingValue.trim(),
      reviewCount: reviewCount.trim(),
    });
  };

  const handleDownloadSitemap = () => {
    const xml = generateSitemapXml(
      {
        ...seoSettings,
        canonicalBaseUrl,
      },
      products,
      customPages
    );
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded sitemap.xml');
  };

  const schemaPreview = JSON.stringify(
    buildJsonLdGraph(
      {
        metaTitle,
        metaDescription,
        keywords,
        ogImage,
        canonicalBaseUrl,
        geoLat,
        geoLng,
        ratingValue,
        reviewCount,
      },
      products.slice(0, 1)
    ),
    null,
    2
  );

  return (
    <div className="space-y-10">
      {/* SECTION 1: Custom Extra Pages Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSavePage}
            className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
                <FileText className="w-4 h-4" />
                <span>{editingPageId ? 'Edit Custom Page' : 'Create Custom Page (/page/slug)'}</span>
              </div>
              {editingPageId && (
                <button
                  type="button"
                  onClick={resetPageForm}
                  className="text-xs text-[#9A6B42] underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                  Nav Link Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Exhibition 2026"
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="exhibition-2026"
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs font-mono focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Hero Headline *
              </label>
              <input
                type="text"
                required
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                placeholder="e.g., Vijayawada Bridal Trunk Show"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Hero Subtitle
              </label>
              <input
                type="text"
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div className="flex items-center gap-3">
              <img
                src={heroImage}
                alt="Page hero"
                className="w-20 h-14 object-cover rounded-xl border border-[#E7E0D8] shrink-0"
              />
              <div className="flex-1 space-y-1.5">
                <input
                  type="file"
                  accept="image/*"
                  id="page-hero-upload"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleHeroUpload(f);
                  }}
                />
                <label
                  htmlFor="page-hero-upload"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] font-semibold cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#9A6B42]" />
                  <span>{uploading ? 'Compressing...' : 'Upload Hero Banner'}</span>
                </label>
                <input
                  type="text"
                  value={heroImage}
                  onChange={(e) => setHeroImage(e.target.value)}
                  className="w-full px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-[11px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Rich Text / Editorial Copy
              </label>
              <textarea
                rows={3}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="Write paragraphs for this landing page..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Linked Product Collection
              </label>
              <select
                value={linkedCategory}
                onChange={(e) => setLinkedCategory(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              >
                <option value="All">All Featured Products</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInNav}
                  onChange={(e) => setShowInNav(e.target.checked)}
                  className="accent-[#9A6B42]"
                />
                <span>Header Nav</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInFooter}
                  onChange={(e) => setShowInFooter(e.target.checked)}
                  className="accent-[#9A6B42]"
                />
                <span>Footer</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="accent-[#9A6B42]"
                />
                <span>Published</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingPageId ? 'Save Page' : 'Publish Custom Page'}</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
            Custom Landing Pages ({customPages.length})
          </h3>
          {customPages.map((pg) => (
            <div
              key={pg.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8]"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1C1917] text-[#E6C9A8] font-mono text-[10px]">
                    /page/{pg.slug}
                  </span>
                  <span className="text-[11px] font-semibold text-[#9A6B42]">
                    Linked: {pg.linkedCategory}
                  </span>
                </div>
                <h4 className="font-editorial text-xl font-semibold text-[#1C1917]">{pg.title}</h4>
                <p className="text-xs text-[#1C1917]/65 truncate">{pg.heroHeadline}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/page/${pg.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs font-medium hover:border-[#9A6B42]"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleEditPage(pg)}
                  className="px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs font-medium hover:border-[#9A6B42] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteCustomPage(pg.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: Advanced SEO, Schema.org & Sitemap Generator */}
      <form
        onSubmit={handleSaveSeo}
        className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
            <Globe className="w-4 h-4" />
            <span>Advanced SEO, LocalBusiness JSON-LD &amp; Sitemap</span>
          </div>

          <button
            type="button"
            onClick={handleDownloadSitemap}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#9A6B42] text-[#9A6B42] hover:bg-[#9A6B42] hover:text-[#FAF8F5] text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download sitemap.xml</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Meta Title
              </label>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                SEO Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Canonical Base URL
                </label>
                <input
                  type="url"
                  value={canonicalBaseUrl}
                  onChange={(e) => setCanonicalBaseUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Social Share OG Image
                </label>
                <input
                  type="text"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Geo Lat</label>
                <input
                  type="text"
                  value={geoLat}
                  onChange={(e) => setGeoLat(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Geo Lng</label>
                <input
                  type="text"
                  value={geoLng}
                  onChange={(e) => setGeoLng(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Rating ★</label>
                <input
                  type="text"
                  value={ratingValue}
                  onChange={(e) => setRatingValue(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Reviews</label>
                <input
                  type="text"
                  value={reviewCount}
                  onChange={(e) => setReviewCount(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 flex flex-col">
            <label className="block text-xs font-semibold text-[#1C1917]">
              Live LocalBusiness &amp; Product JSON-LD Preview
            </label>
            <pre className="flex-1 max-h-72 overflow-auto p-3.5 rounded-xl bg-[#1C1917] text-[#E6C9A8] text-[10px] font-mono leading-relaxed warm-scrollbar">
              {schemaPreview}
            </pre>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save SEO &amp; Inject JSON-LD Schema</span>
          </button>
        </div>
      </form>
    </div>
  );
};
