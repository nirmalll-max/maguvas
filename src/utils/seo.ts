import { CustomPage, Product, SeoSettings } from '../types';
import { BOUTIQUE_INFO } from '../data/boutiqueInfo';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function buildJsonLdGraph(
  seo: SeoSettings,
  products: Product[],
  activeProduct?: Product | null
): Record<string, unknown> {
  const baseUrl = (seo.canonicalBaseUrl || 'https://maguvasdesigninghub.in').replace(/\/$/, '');

  const localBusiness = {
    '@type': 'ClothingStore',
    '@id': `${baseUrl}/#boutique`,
    name: BOUTIQUE_INFO.name,
    description: seo.metaDescription,
    url: baseUrl,
    telephone: '+919346746514',
    image: seo.ogImage.startsWith('http') ? seo.ogImage : `${baseUrl}${seo.ogImage}`,
    priceRange: '₹₹₹',
    foundingDate: '2012',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1-96/4, 5th Cross Rd, Pipul Road, Ambapuram, Ajit Singh Nagar',
      addressLocality: 'Vijayawada',
      addressRegion: 'Andhra Pradesh',
      postalCode: '520015',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: Number(seo.geoLat) || 16.5356,
      longitude: Number(seo.geoLng) || 80.6481,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Monday',
        opens: '09:00',
        closes: '20:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '10:00',
        closes: '20:00',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: seo.ratingValue || '4.8',
      reviewCount: seo.reviewCount || '119',
    },
    sameAs: [BOUTIQUE_INFO.instagramUrl, BOUTIQUE_INFO.youtubeUrl],
  };

  const catalogSample = (activeProduct ? [activeProduct] : products.slice(0, 6)).map((p) => ({
    '@type': 'Product',
    name: p.title,
    description: p.description,
    category: p.category,
    image: p.primaryImage.startsWith('http') ? p.primaryImage : `${baseUrl}${p.primaryImage}`,
    brand: {
      '@type': 'Brand',
      name: BOUTIQUE_INFO.name,
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: p.price,
      availability: p.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [localBusiness, ...catalogSample],
  };
}

export function applySeoAndSchema(
  seo: SeoSettings,
  products: Product[],
  activeProduct?: Product | null
): void {
  document.title = activeProduct
    ? `${activeProduct.title} | ${BOUTIQUE_INFO.name}`
    : seo.metaTitle;

  upsertMeta('name', 'description', seo.metaDescription);
  upsertMeta('name', 'keywords', seo.keywords);
  upsertMeta('property', 'og:title', seo.metaTitle);
  upsertMeta('property', 'og:description', seo.metaDescription);
  upsertMeta('property', 'og:image', seo.ogImage);
  upsertMeta('property', 'og:type', 'website');

  let script = document.getElementById('maguvas-schema-ld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'maguvas-schema-ld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(buildJsonLdGraph(seo, products, activeProduct));
}

export function generateSitemapXml(
  seo: SeoSettings,
  products: Product[],
  customPages: CustomPage[]
): string {
  const baseUrl = (seo.canonicalBaseUrl || 'https://maguvasdesigninghub.in').replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const urls = [
    { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
    ...customPages
      .filter((p) => p.published)
      .map((p) => ({
        loc: `${baseUrl}/page/${p.slug}`,
        priority: '0.8',
        changefreq: 'weekly',
      })),
    ...products.map((p) => ({
      loc: `${baseUrl}/#product-${p.id}`,
      priority: '0.7',
      changefreq: 'weekly',
    })),
  ];

  const entries = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
