import {
  CategoryItem,
  ClientDiary,
  CodSettings,
  CouponItem,
  CustomPage,
  DesignReference,
  InstagramReel,
  Order,
  Product,
  SeoSettings,
  SiteConfig,
} from '../types';

export const SEED_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-3pc',
    name: 'Three-Piece Sets',
    image: '/images/festive-suit-1.jpg',
    showInNav: true,
  },
  {
    id: 'cat-sarees',
    name: 'Specialty Sarees',
    image: '/images/designer-saree-1.jpg',
    showInNav: true,
  },
  {
    id: 'cat-maggam',
    name: 'Maggam Work Blouses',
    image: '/images/maggam-blouse-1.jpg',
    showInNav: true,
  },
  {
    id: 'cat-combo',
    name: 'Mother & Baby Combos',
    image: '/images/mother-baby-1.jpg',
    showInNav: true,
  },
  {
    id: 'cat-maternity',
    name: 'Custom & Maternity',
    image: '/images/maternity-wear-1.jpg',
    showInNav: true,
  },
];

export const SEED_COUPONS: CouponItem[] = [
  {
    id: 'coup-maguva15',
    code: 'MAGUVA15',
    discountType: 'percent',
    value: 15,
    minCartValue: 0,
    active: true,
    description: 'Festive Bridal Edit — Flat 15% OFF sitewide',
  },
  {
    id: 'coup-bridal1000',
    code: 'BRIDAL1000',
    discountType: 'flat',
    value: 1000,
    minCartValue: 12000,
    active: true,
    description: 'Flat ₹1,000 OFF on Bridal & Saree orders above ₹12,000',
  },
];

export const SEED_COD_SETTINGS: CodSettings = {
  mode: 'partial_cod',
  partialTokenAmount: 250,
  codHandlingFee: 50,
};

export const SEED_SEO_SETTINGS: SeoSettings = {
  metaTitle: "Maguva's Designing Hub — Bespoke Ethnic Elegance Since 2012 | Vijayawada",
  metaDescription:
    "Vijayawada's premier boutique since 2012 for hand-embroidered Maggam work bridal blouses, Kanjeevaram & Uppada silk sarees, Three-Piece festive sets, and Mother & Baby combos.",
  keywords:
    "Maguva's Designing Hub, Maggam Work Blouses Vijayawada, Kanjeevaram Bridal Sarees, Designer Boutique Vijayawada, Mother Daughter Combo Dresses, Custom Tailoring Andhra Pradesh",
  ogImage: '/images/hero-editorial.jpg',
  canonicalBaseUrl: 'https://maguvasdesigninghub.in',
  geoLat: '16.5356',
  geoLng: '80.6481',
  ratingValue: '4.8',
  reviewCount: '119',
};

export const SEED_CUSTOM_PAGES: CustomPage[] = [
  {
    id: 'page-bridal',
    slug: 'bridal-consultations',
    title: 'Bridal Consultations',
    heroHeadline: 'Bespoke Bridal & Muhurtham Atelier',
    heroSubtitle:
      'One-on-one Maggam sketching, pure Kanjeevaram draping, and guided NRI video-call fittings.',
    heroImage: '/images/hero-editorial.jpg',
    bodyText:
      'Since 2012, Maguva’s Designing Hub in Vijayawada has dressed hundreds of South Indian brides. Whether you visit our Pipul Road boutique or connect over WhatsApp Video from Hyderabad, Bengaluru, or the USA, our master karigars match your saree weave with custom zardosi, dabka, and freshwater pearl embroidery.',
    linkedCategory: 'Maggam Work Blouses',
    showInNav: true,
    showInFooter: true,
    published: true,
    createdAt: '2026-12-01T10:00:00Z',
  },
];

function getDefaultPromoEndIso(): string {
  const ms = (2 * 24 * 60 + 14 * 60 + 38) * 60 * 1000;
  return new Date(Date.now() + ms).toISOString();
}

export const SEED_SITE_CONFIG: SiteConfig = {
  announcementText:
    '14+ Years of Bespoke Tailoring in Vijayawada | Custom Maggam Work & Pan-India Shipping | WhatsApp: +91 93467 46514',
  heroHeadline: 'Crafting Bespoke',
  heroHighlight: 'Ethnic Elegance',
  heroSubheadline:
    'Heirloom bridal Maggam work blouses, handwoven Kanjeevaram & Uppada sarees, curated Three-Piece festive sets, and Mother & Baby ensembles — custom-tailored in Vijayawada with Pan-India & worldwide video-call fittings.',
  heroImage: '/images/hero-editorial.jpg',
  instagramHandle: '@maguvas_designing_hub',
  instagramUrl: 'https://www.instagram.com/maguvas_designing_hub',
  youtubeHandle: '@Maguvasdesigninghub',
  youtubeUrl: 'https://www.youtube.com/@Maguvasdesigninghub',
  promoEnabled: true,
  promoTitle: 'Festive Bridal Edit — Flat 15% OFF on Three-Piece Sets & Specialty Sarees',
  couponCode: 'MAGUVA15',
  discountPercent: 15,
  promoEndsAt: getDefaultPromoEndIso(),
  adminPin: '9346',
};

export const SEED_PRODUCTS: Product[] = [
  // --- THREE-PIECE SETS (4 items) ---
  {
    id: 'prod-3pc-1',
    title: 'Chandrika Ivory Chanderi Anarkali Three-Piece Set',
    price: 9850,
    compareAtPrice: 11600,
    category: 'Three-Piece Sets',
    fabricAndHandwork:
      'Handwoven Chanderi Silk • 16-Kali Anarkali Kurta, Flared Palazzo & Organza Dupatta',
    description:
      'A regal three-piece ensemble featuring a 16-kali ivory Chanderi Anarkali kurta finished with antique brass gota patti, paired with breathable silk-blend palazzos and a scalloped zari organza dupatta.',
    craftOrigin:
      'Woven on traditional pit-looms in Chanderi, Madhya Pradesh, where ultra-fine mulberry silk warp meets combed cotton weft for a signature translucent shimmer, finished with Rajasthan-inspired hand-beaten gota patti.',
    artisanHours:
      '26 artisan hours across hand-cutting 16 symmetrical kalis, gota patti appliqué, and scalloped organza edging in our Vijayawada studio.',
    stylingNote:
      'Pair with antique gold chandbalis and ivory mojris for daytime haldi, temple poojas, and intimate sangeet soirées.',
    primaryImage: '/images/festive-suit-1.jpg',
    hoverImage: '/images/festive-suit-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      XS: 0,
      S: 3,
      M: 4,
      L: 3,
      XL: 2,
      XXL: 1,
      'Custom Stitching (Send Measurements)': 10,
    },
    inStock: true,
    badge: 'FESTIVE OFFER',
    deliveryEstimate: 'Ships in 4–6 business days',
    createdAt: '2026-11-22T14:20:00Z',
  },
  {
    id: 'prod-3pc-2',
    title: 'Gulabi Dusty Rose Chanderi Silk Three-Piece Suit',
    price: 11400,
    compareAtPrice: 13400,
    category: 'Three-Piece Sets',
    fabricAndHandwork:
      'Pure Chanderi Silk • Zari Badla Buttis, Straight Kurta, Cigarette Pants & Zari Dupatta',
    description:
      'Luminous rosewood Chanderi festive three-piece suit hand-finished with antique gold badla embroidery along the neckline and sleeves, balanced with tailored straight trousers and a sheer tissue dupatta.',
    craftOrigin:
      'Combines heritage Chanderi handloom weaving with classic badla metallic ribbon work—flattened gold-toned wire hand-pressed into the weave for heirloom sparkle without weight.',
    artisanHours:
      '22 hours of hand-tacked badla buttis, French-seamed mulmul lining, and tailored trouser finishing.',
    stylingNote:
      'Style with pearl choker necklaces and soft waves for engagement dinners or sister-of-the-bride festivities.',
    primaryImage:
      'https://images.unsplash.com/photo-1787831082735-4e1beaa13f23?fm=jpg&q=80&w=1000&auto=format&fit=crop',
    hoverImage: '/images/festive-suit-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      XS: 0,
      S: 3,
      M: 4,
      L: 3,
      XL: 2,
      XXL: 1,
      'Custom Stitching (Send Measurements)': 10,
    },
    inStock: true,
    badge: 'FESTIVE OFFER',
    deliveryEstimate: 'Ships in 5–7 business days',
    createdAt: '2026-12-01T08:45:00Z',
  },
  {
    id: 'prod-3pc-3',
    title: 'Kaveri Hand-Block Printed Cotton-Silk Three-Piece Set',
    price: 6800,
    compareAtPrice: 8000,
    category: 'Three-Piece Sets',
    fabricAndHandwork:
      'Mangalagiri Cotton-Silk • Hand-Block Botanical Print, Mulmul Lining & Kota Dupatta',
    description:
      'Effortless daytime elegance crafted in airy cotton-silk with artisanal wooden block prints, delicate mirror-tassel tie-ups, relaxed palazzo bottoms, and a feather-light Kota doria dupatta.',
    craftOrigin:
      'Rooted in Andhra’s Mangalagiri handloom clusters, paired with hand-carved teakwood block motifs stamped individually using natural vegetable-derived dyes.',
    artisanHours:
      '14 hours of hand-block registration, custom mirror-work piping, and breathable cotton mulmul inner lining.',
    stylingNote:
      'Ideal for Varalakshmi Vratham, daytime housewarmings, and effortless festive hosting in warm coastal weather.',
    primaryImage:
      'https://images.unsplash.com/photo-1774625225671-f13cad78120e?fm=jpg&q=80&w=1000&auto=format&fit=crop',
    hoverImage: '/images/festive-suit-1.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      XS: 0,
      S: 3,
      M: 4,
      L: 3,
      XL: 2,
      XXL: 1,
      'Custom Stitching (Send Measurements)': 10,
    },
    inStock: true,
    badge: 'Artisan Block Print',
    deliveryEstimate: 'Ships in 3–5 business days',
    createdAt: '2026-12-02T10:15:00Z',
  },
  {
    id: 'prod-3pc-4',
    title: 'Zoya Champagne Embroidered Tissue Three-Piece Set',
    price: 13600,
    compareAtPrice: 16000,
    category: 'Three-Piece Sets',
    fabricAndHandwork:
      'Crushed Tissue Silk • Resham & Sequins Yoke, Wide Sharara & Scalloped Organza Dupatta',
    description:
      'Designed for sangeet nights and intimate receptions, this sunlit champagne tissue three-piece suit pairs delicate tonal resham floral work with fluid flared sharara bottoms and a pearl-edged dupatta.',
    craftOrigin:
      'Crafted from luminous crushed zari-tissue silk with fine Aari-inspired tonal resham embroidery and micro-sequin highlights.',
    artisanHours:
      '32 hours of yoke hand-embroidery, box-pleated sharara tailoring, and hand-finished pearl dupatta edging.',
    stylingNote:
      'Elevate with Polki drop earrings and metallic heels for evening receptions and sangeet cocktail nights.',
    primaryImage:
      'https://images.unsplash.com/photo-1770747873943-ef6ed920ce89?fm=jpg&q=80&w=1000&auto=format&fit=crop',
    hoverImage: '/images/festive-suit-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    inStock: true,
    badge: 'Reception Edit',
    deliveryEstimate: 'Made to order in 6–8 days',
    createdAt: '2026-12-03T11:00:00Z',
  },

  // --- SPECIALTY SAREES (4 items) ---
  {
    id: 'prod-saree-1',
    title: 'Kanakambari Pure Kanjeevaram Bridal Silk Saree',
    price: 24500,
    compareAtPrice: 28800,
    category: 'Specialty Sarees',
    fabricAndHandwork:
      'Pure Mulberry Kanjeevaram Silk • Antique Gold Real Zari Korvai Bridal Border',
    description:
      'Handwoven in Kanchipuram for heirloom muhurthams and finished at Maguva’s Designing Hub with hand-knotted kuchu tassels and an optional custom-tailored Maggam blouse.',
    craftOrigin:
      'Authentic three-shuttle Korvai weaving from Kanchipuram, where two weavers operate in unison to interlock the rich emerald silk body seamlessly with the temple-inspired antique gold zari border.',
    artisanHours:
      '96+ hours on the handloom followed by 6 hours of hand-knotted silk kuchu tassel finishing in our Vijayawada boutique.',
    stylingNote:
      'Classic South Indian bridal drape — pair with Kemp temple jewellery and a contrasting crimson or matching emerald Maggam work blouse.',
    primaryImage: '/images/designer-saree-1.jpg',
    hoverImage: '/images/designer-saree-detail.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      S: 2,
      M: 3,
      L: 2,
      XL: 1,
      'Custom Stitching (Send Measurements)': 8,
    },
    inStock: true,
    badge: 'Bridal Heirloom',
    deliveryEstimate: 'Ships in 3–5 business days',
    createdAt: '2026-11-18T11:30:00Z',
  },
  {
    id: 'prod-saree-2',
    title: 'Surya Uppada Tissue Pattu Bridal Saree',
    price: 15900,
    compareAtPrice: 18700,
    category: 'Specialty Sarees',
    fabricAndHandwork:
      'Pure Uppada Tissue Silk • Jamdani Gold Zari Buttis & Hand-Scalloped Pallu',
    description:
      'Woven by coastal Andhra master weavers in lightweight champagne gold Uppada tissue pattu, catching warm daylight with delicate jamdani motifs and pearl-edged scalloped borders.',
    craftOrigin:
      'Originating in the coastal weaving village of Uppada (East Godavari, Andhra Pradesh), this Jamdani technique weaves floral zari motifs by hand directly into the sheer tissue weft.',
    artisanHours:
      '64 hours of Jamdani inlay weaving plus 10 hours of pearl-scalloped border hand-finishing.',
    stylingNote:
      'Luminous choice for daytime Pellikuturu, morning muhurthams, and NRI destination weddings due to its feather-light drape.',
    primaryImage: '/images/designer-saree-2.jpg',
    hoverImage: '/images/hero-editorial.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      S: 2,
      M: 3,
      L: 2,
      XL: 1,
      'Custom Stitching (Send Measurements)': 8,
    },
    inStock: true,
    badge: 'FESTIVE OFFER',
    deliveryEstimate: 'Ships in 4–5 business days',
    createdAt: '2026-11-28T12:10:00Z',
  },
  {
    id: 'prod-saree-3',
    title: 'Padmavati Gadwal Handloom Zari Border Saree',
    price: 13200,
    compareAtPrice: 15500,
    category: 'Specialty Sarees',
    fabricAndHandwork:
      'Authentic Gadwal Silk-Cotton Body • Rich Kumbh Temple Zari Pallu',
    description:
      'Celebrated across Telugu households for crisp pleating and feather-light drape, this forest-emerald Gadwal handloom saree features traditional kuttu temple borders in pure gold-dipped zari.',
    craftOrigin:
      'Woven in Telangana’s historic Gadwal cluster using the iconic Kuttu interlock, joining a breathable mercerized body with an opulent pure mulberry silk and zari pallu.',
    artisanHours:
      '52 hours of handloom kuttu interlocking and traditional hand-twisted pallu fringes.',
    stylingNote:
      'Pin neatly over the shoulder with a heritage waist-belt (Vaddanam) and gold jhumkas for traditional family ceremonies.',
    primaryImage:
      'https://images.unsplash.com/photo-1753981031189-27bb7bd1c079?fm=jpg&q=80&w=1000&auto=format&fit=crop',
    hoverImage: '/images/designer-saree-detail.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      S: 2,
      M: 3,
      L: 2,
      XL: 1,
      'Custom Stitching (Send Measurements)': 8,
    },
    inStock: true,
    badge: 'Handloom Heritage',
    deliveryEstimate: 'Ships in 3–4 business days',
    createdAt: '2026-12-04T09:10:00Z',
  },
  {
    id: 'prod-saree-4',
    title: 'Vastra Hand-Painted Kalamkari & Banarasi Drape',
    price: 17800,
    compareAtPrice: 20900,
    category: 'Specialty Sarees',
    fabricAndHandwork:
      'Srikalahasti Natural-Dye Kalamkari Pallu • Pure Banarasi Katan Silk Body',
    description:
      'A collector’s fusion saree uniting hand-painted mythological floral Kalamkari artistry from Srikalahasti with a lustrous Banarasi kadwa zari body and matching silk blouse piece.',
    craftOrigin:
      'Brings together two GI-tagged Indian treasures: bamboo-pen (kalam) natural-dye painting from Srikalahasti, Andhra Pradesh, and intricate kadwa brocade from Varanasi.',
    artisanHours:
      '70+ cumulative hours of buffalo-milk mordant prep, freehand kalam drawing, natural indigo/madder dyeing, and Banarasi finishing.',
    stylingNote:
      'A gallery-worthy drape for milestone anniversaries, classical concerts, and bridal reception portraits.',
    primaryImage:
      'https://images.unsplash.com/photo-1781077127258-2f3f22cf5d5e?fm=jpg&q=80&w=1000&auto=format&fit=crop',
    hoverImage: '/images/hero-editorial.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      S: 2,
      M: 3,
      L: 2,
      XL: 1,
      'Custom Stitching (Send Measurements)': 8,
    },
    inStock: true,
    badge: 'Limited Atelier Edition',
    deliveryEstimate: 'Ships in 5–6 business days',
    createdAt: '2026-12-05T10:30:00Z',
  },

  // --- MAGGAM WORK BLOUSES (3 items) ---
  {
    id: 'prod-maggam-1',
    title: 'Nizamabad Crimson Bridal Maggam Work Blouse',
    price: 12800,
    compareAtPrice: 15100,
    category: 'Maggam Work Blouses',
    fabricAndHandwork:
      'Pure Raw Silk • 42 Hours Hand-crafted Gold Zardosi, Dabka & Freshwater Pearls',
    description:
      'Hand-embroidered in our Vijayawada atelier, this deep crimson bridal blouse features heritage temple arches along the elbow sleeves and delicate pearl drops along a sculpted deep U-back.',
    craftOrigin:
      'Stretched taut on a traditional wooden Maggam (Aari adda) loom, using a hooked needle and metallic zardosi coils originally patronised by Deccan royal ateliers.',
    artisanHours:
      '42 hours of continuous hand-embroidery by two senior Maguva’s karigars in Vijayawada, followed by bespoke padded boutique tailoring.',
    stylingNote:
      'Designed to elevate Kanjeevaram gold, ivory, or emerald bridal sarees; customisable with bridal initials or date motifs on the back tassel.',
    primaryImage: '/images/maggam-blouse-1.jpg',
    hoverImage: '/images/maggam-blouse-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      XS: 0,
      S: 3,
      M: 4,
      L: 3,
      XL: 2,
      XXL: 1,
      'Custom Stitching (Send Measurements)': 10,
    },
    inStock: true,
    badge: 'Bridal Signature',
    deliveryEstimate: 'Made to order in 7–10 days',
    createdAt: '2026-11-15T10:00:00Z',
  },
  {
    id: 'prod-maggam-2',
    title: 'Mayuri Peacock Blue Temple Kasab Maggam Blouse',
    price: 10900,
    compareAtPrice: 12800,
    category: 'Maggam Work Blouses',
    fabricAndHandwork:
      'Duppion Raw Silk • Cutdana, Resham Knotwork & Antique Temple Zari',
    description:
      'Inspired by Amaravati temple carvings, this rich peacock blue blouse pairs geometric cutdana grids with hand-shaded peacock motifs and padded boutique-grade tailoring.',
    craftOrigin:
      'Draws motif geometry from Amaravati stupa florals and temple gopurams, executed with fine metallic kasab thread and faceted glass cutdana beads.',
    artisanHours:
      '36 hours of hand-cut dana grid alignment, French knot shading, and custom cup-fitted stitching.',
    stylingNote:
      'Stands out effortlessly against mustard, magenta, or antique gold pattu sarees.',
    primaryImage: '/images/maggam-blouse-2.jpg',
    hoverImage: '/images/maggam-blouse-2-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    inStock: true,
    badge: 'Artisan Edit',
    deliveryEstimate: 'Made to order in 7 days',
    createdAt: '2026-11-25T16:40:00Z',
  },
  {
    id: 'prod-maggam-3',
    title: 'Suvarna Ivory & Antique Gold Bridal Zardosi Blouse',
    price: 14200,
    compareAtPrice: 16800,
    category: 'Maggam Work Blouses',
    fabricAndHandwork:
      'Pure Tissue Raw Silk • Kundan Stones, French Knots & Antique Zardosi Jaal',
    description:
      'Crafted to complement pastel, ivory, and gold Kanjeevaram sarees. Features all-over kundan and kasab floral jaal with hand-beaded latkans and breathable cotton-silk inner lining.',
    craftOrigin:
      'Combines North Indian kundan stone-setting with South Indian bridal Maggam sleeve borders for soft pastel bridal aesthetics.',
    artisanHours:
      '48 hours of intricate hand-jaal embroidery, individually bezel-set kundans, and hand-woven latkan drops.',
    stylingNote:
      'Pairs dreamily with pastel peach, ivory, or champagne tissue sarees for daylight muhurthams.',
    primaryImage:
      'https://images.unsplash.com/photo-1743090834072-4f70339bc917?fm=jpg&q=80&w=1000&auto=format&fit=crop',
    hoverImage: '/images/maggam-blouse-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      XS: 0,
      S: 3,
      M: 4,
      L: 3,
      XL: 2,
      XXL: 1,
      'Custom Stitching (Send Measurements)': 10,
    },
    inStock: true,
    badge: 'FESTIVE OFFER',
    deliveryEstimate: 'Made to order in 8–10 days',
    createdAt: '2026-12-06T12:00:00Z',
  },

  // --- MOTHER & BABY COMBOS (2 items) ---
  {
    id: 'prod-combo-1',
    title: 'Aaradhya Peach Banarasi Mother & Daughter Duo',
    price: 16400,
    compareAtPrice: 19300,
    category: 'Mother & Baby Combos',
    fabricAndHandwork:
      'Soft Banarasi Katan Silk • Pure Cotton Mulmul Lining for Baby Comfort',
    description:
      'Designed for cradle ceremonies, half-saree functions, and festive family portraits. Includes an embroidered silk ensemble for mother paired with a feather-soft pattu langa for baby.',
    craftOrigin:
      'Cut from a single continuous bolt of soft Banarasi Katan brocade so mother and daughter carry identical floral zari motifs, lined in skin-friendly organic mulmul.',
    artisanHours:
      '30 hours of pattern scaling for both adult and infant proportions with hidden zero-scratch seams and growth-friendly tie closures.',
    stylingNote:
      'Our signature keepsake set for Annaprasana, cradle ceremonies, and milestone first birthdays.',
    primaryImage: '/images/mother-baby-1.jpg',
    hoverImage: '/images/mother-baby-detail.jpg',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    inStock: true,
    badge: 'Client Favourite',
    deliveryEstimate: 'Customised in 6–8 days',
    createdAt: '2026-11-20T09:15:00Z',
  },
  {
    id: 'prod-combo-2',
    title: 'Nandini Kanchipuram Pattu Mom & Baby Naming Set',
    price: 14900,
    category: 'Mother & Baby Combos',
    fabricAndHandwork:
      'Handloom Kanchipuram Pattu • Zero-Itch Organic Mulmul Inner Lining',
    description:
      'Coordinated gold-bordered traditional pattu set tailored for naming ceremonies and first birthdays, crafted with adjustable waist ties for growing little ones.',
    craftOrigin:
      'Tailored from authentic pure pattu borders repurposed cleanly with soft cotton-lined inner bodices so babies remain comfortable through long rituals.',
    artisanHours:
      '24 hours of dual-garment bespoke cutting, bordered pleating, and soft-finish piping.',
    stylingNote:
      'Available in custom baby ages from 3 months to 10 years via Custom Stitching notes.',
    primaryImage: '/images/mother-baby-detail.jpg',
    hoverImage: '/images/mother-baby-1.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'Custom Stitching (Send Measurements)'],
    sizeStock: {
      S: 2,
      M: 3,
      L: 2,
      XL: 1,
      'Custom Stitching (Send Measurements)': 8,
    },
    inStock: true,
    badge: 'Naming Ceremony Edit',
    deliveryEstimate: 'Customised in 7 days',
    createdAt: '2026-12-06T15:20:00Z',
  },

  // --- CUSTOM & MATERNITY (1 item -> total 14 products!) ---
  {
    id: 'prod-maternity-1',
    title: 'Vaidehi Terracotta Handloom Seemantham & Maternity Gown',
    price: 7600,
    compareAtPrice: 8950,
    category: 'Custom & Maternity',
    fabricAndHandwork:
      'Mangalagiri Silk-Cotton • Concealed Dual Nursing Zippers & Real Zari Border',
    description:
      'Thoughtfully tailored for baby showers (Seemantham) and postpartum ease. Crafted in breathable Mangalagiri handloom with graceful empire-waist pleats and discreet dual feeding zippers.',
    craftOrigin:
      'Woven by Mangalagiri handloom artisans near Vijayawada in warm terracotta-ochre silk-cotton with classic Nizam zari borders.',
    artisanHours:
      '18 hours of empire-gather pleating, concealed vertical feeding zipper integration, and adjustable side-tie tailoring.',
    stylingNote:
      'Crafted to expand gracefully through your third trimester and convert effortlessly into a nursing-friendly festive gown postpartum.',
    primaryImage: '/images/maternity-wear-1.jpg',
    hoverImage: '/images/mother-baby-detail.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)'],
    inStock: true,
    badge: 'Seemantham Special',
    deliveryEstimate: 'Tailored to your stage in 5 days',
    createdAt: '2026-12-04T15:00:00Z',
  },
];

export const SEED_CLIENT_DIARIES: ClientDiary[] = [
  {
    id: 'diary-1',
    clientName: 'Harika & Siddharth',
    city: 'Vijayawada',
    occasion: 'Bridal Muhurtham',
    quote:
      '“Every single pearl drop and temple arch on my bridal Maggam blouse drew gasps at the mandapam. The fitting on the very first trial was pure magic.”',
    story:
      'Harika visited our Ajit Singh Nagar studio two months before her December wedding with her heirloom red Kanjeevaram saree. Our master karigars spent 42 hours custom-shading gold zardosi and freshwater pearls to mirror her saree’s temple border.',
    photoUrl: '/images/maggam-blouse-1.jpg',
    linkedProductId: 'prod-maggam-1',
    createdAt: '2026-11-28T10:00:00Z',
  },
  {
    id: 'diary-2',
    clientName: 'Dr. Meghana & Baby Aanya',
    city: 'Hyderabad',
    occasion: 'Cradle Ceremony',
    quote:
      '“Aanya slept peacefully in her pattu langa for three hours straight because of the feather-soft mulmul lining—and our matching photos are priceless!”',
    story:
      'Fitted entirely via two WhatsApp video calls from Jubilee Hills, Hyderabad. We cut both outfits from one continuous Banarasi peach bolt and added expandable inner margins for little Aanya.',
    photoUrl: '/images/mother-baby-1.jpg',
    linkedProductId: 'prod-combo-1',
    createdAt: '2026-12-01T14:30:00Z',
  },
  {
    id: 'diary-3',
    clientName: 'Pranavi Chowdary',
    city: 'Guntur',
    occasion: 'Engagement & Reception',
    quote:
      '“The emerald Korvai Kanjeevaram draped like liquid gold, and the custom-stitched blouse felt weightless through 6 hours of rituals and photos.”',
    story:
      'Pranavi wanted a classic South Indian heirloom drape paired with modern elbow-length Maggam work. Our Vijayawada team hand-knotted matching silk kuchu tassels and delivered in 5 days.',
    photoUrl: '/images/designer-saree-1.jpg',
    linkedProductId: 'prod-saree-1',
    createdAt: '2026-12-04T11:15:00Z',
  },
  {
    id: 'diary-4',
    clientName: 'Niharika Varma',
    city: 'Dallas, USA (NRI Client)',
    occasion: 'Sangeet & Festive Long Frock',
    quote:
      '“Ordering custom couture from Dallas felt effortless—Maguva’s video-call measurement session nailed my Anarkali fit without a single alteration needed.”',
    story:
      'Crafted as a custom 16-kali ivory Chanderi long Anarkali set with antique brass gota patti and shipped insured to Texas in time for her sister’s wedding week.',
    photoUrl: '/images/festive-suit-1.jpg',
    linkedProductId: 'prod-3pc-1',
    createdAt: '2026-12-06T18:00:00Z',
  },
];

export const SEED_REFERENCES: DesignReference[] = [
  {
    id: 'ref-1',
    refCode: 'REF-MAG-104',
    title: 'Bridal Temple Arch & Lotus Zardosi Back',
    category: 'Maggam Designs',
    timeline: '7–10 Days Custom Order',
    startingPrice: 9500,
    craftNote:
      'Hand-embroidered bridal blouse back featuring sacred lotus motifs, dabka outlines, and hanging freshwater pearl tassels.',
    imageUrl: '/images/maggam-blouse-detail.jpg',
  },
  {
    id: 'ref-2',
    refCode: 'REF-MAG-112',
    title: 'Amaravati Peacock & Cutdana Grid Sleeve',
    category: 'Maggam Designs',
    timeline: '6–8 Days Custom Order',
    startingPrice: 8200,
    craftNote:
      'Intricate peacock feather resham shading framed by geometric cutdana bead grids along elbow-length bridal sleeves.',
    imageUrl: '/images/maggam-blouse-2-detail.jpg',
  },
  {
    id: 'ref-3',
    refCode: 'REF-FRK-201',
    title: 'Peach Banarasi Pattu Short Festive Frock',
    category: 'Frocks',
    timeline: '5–7 Days Custom Order',
    startingPrice: 4800,
    craftNote:
      'Knee-length designer pattu frock for kids and teens with pure cotton mulmul lining and antique gold zari pleats.',
    imageUrl: '/images/mother-baby-detail.jpg',
  },
  {
    id: 'ref-4',
    refCode: 'REF-FRK-208',
    title: 'Hand-Block Botanical Midi Ethnic Frock',
    category: 'Frocks',
    timeline: '4–6 Days Custom Order',
    startingPrice: 4200,
    craftNote:
      'Breathable Mangalagiri cotton-silk midi frock with tie-up tassel back and subtle mirror accents for daytime poojas.',
    imageUrl:
      'https://images.unsplash.com/photo-1774625225671-f13cad78120e?fm=jpg&q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'ref-5',
    refCode: 'REF-LFR-305',
    title: 'Ivory Chanderi 16-Kali Floor-Length Gown',
    category: 'Long Frocks',
    timeline: '7–9 Days Custom Order',
    startingPrice: 8900,
    craftNote:
      'Sweeping floor-length Chanderi silk long frock / Anarkali gown finished with hand-beaten gota patti and matching organza dupatta.',
    imageUrl: '/images/festive-suit-1.jpg',
  },
  {
    id: 'ref-6',
    refCode: 'REF-LFR-314',
    title: 'Terracotta Zari-Bordered Pattu Long Frock',
    category: 'Long Frocks',
    timeline: '6–8 Days Custom Order',
    startingPrice: 7400,
    craftNote:
      'Custom-fitted Mangalagiri silk-cotton long frock with empire-waist gathers, optional nursing zips, and real zari hemline.',
    imageUrl: '/images/maternity-wear-1.jpg',
  },
  {
    id: 'ref-7',
    refCode: 'REF-FAM-402',
    title: 'Mother & Daughter Peach Banarasi Twinning Set',
    category: 'Family Combos',
    timeline: '7–10 Days Custom Order',
    startingPrice: 14500,
    craftNote:
      'Coordinated mother & daughter matching pattu ensembles cut from matching looms—customisable with father/son matching silk kurtas.',
    imageUrl: '/images/mother-baby-1.jpg',
  },
  {
    id: 'ref-8',
    refCode: 'REF-FAM-409',
    title: 'Full Family Kanjeevaram Festive Quartet',
    category: 'Family Combos',
    timeline: '10–12 Days Custom Order',
    startingPrice: 22500,
    craftNote:
      'Custom coordinated wedding & cradle ceremony family set: Mother’s saree blouse, daughter’s pattu langa, and matching men’s silk kurta borders.',
    imageUrl: '/images/hero-editorial.jpg',
  },
];

export const SEED_REELS: InstagramReel[] = [
  {
    id: 'reel-1',
    title: '42 Hours of Bridal Maggam Craft',
    caption:
      'Every zardosi petal and pearl drop hand-stitched in our Vijayawada studio for a December Muhurtham bride.',
    mediaUrl: '/images/maggam-blouse-detail.jpg',
    mediaType: 'image',
    linkedProductId: 'prod-maggam-1',
    viewsLabel: '48.2K',
  },
  {
    id: 'reel-2',
    title: 'Emerald Kanjeevaram Drape Diaries',
    caption:
      'Pure mulberry korvai weave paired with hand-knotted kuchu tassels. Timeless South Indian bridal grace.',
    mediaUrl: '/images/designer-saree-1.jpg',
    mediaType: 'image',
    linkedProductId: 'prod-saree-1',
    viewsLabel: '36.9K',
  },
  {
    id: 'reel-3',
    title: 'Twinning for Her First Cradle Ceremony',
    caption:
      'Bespoke Mother & Daughter Banarasi pattu combos lined in feather-soft mulmul for baby’s comfort.',
    mediaUrl: '/images/mother-baby-1.jpg',
    mediaType: 'image',
    linkedProductId: 'prod-combo-1',
    viewsLabel: '62.4K',
  },
  {
    id: 'reel-4',
    title: 'Uppada Tissue Bridal Glow',
    caption:
      'Feather-light champagne Uppada tissue pattu saree with hand-scalloped pearl borders — effortless movement all evening.',
    mediaUrl: '/images/designer-saree-2.jpg',
    mediaType: 'image',
    linkedProductId: 'prod-saree-2',
    viewsLabel: '29.5K',
  },
  {
    id: 'reel-5',
    title: 'Seemantham & Maternity Comfort',
    caption:
      'Breathable Mangalagiri silk-cotton empire gown tailored with concealed nursing zippers and real zari.',
    mediaUrl: '/images/maternity-wear-1.jpg',
    mediaType: 'image',
    linkedProductId: 'prod-maternity-1',
    viewsLabel: '41.1K',
  },
  {
    id: 'reel-6',
    title: 'Chanderi Three-Piece Festive Twirl',
    caption:
      '16-kali ivory Anarkali kurta, palazzo, and scalloped organza dupatta handcrafted for sangeet nights.',
    mediaUrl: '/images/festive-suit-1.jpg',
    mediaType: 'image',
    linkedProductId: 'prod-3pc-1',
    viewsLabel: '33.7K',
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'MDH-2026-841',
    bookingType: 'Product Order',
    customerName: 'Sravani Reddy',
    whatsappNumber: '9848011223',
    customerEmail: 'sravani.reddy@gmail.com',
    address: 'Plot 42, Bharathi Nagar, Ring Road',
    city: 'Vijayawada',
    pincode: '520008',
    videoCallMeasurement: true,
    videoCallSlot: '11 Dec 2026, 11:30 AM',
    trackingOrNote: 'Blouse sleeve 10.5", U-back pearl tassels',
    whatsappConfirmed: true,
    autoWhatsAppMessage:
      "Namaste Sravani Reddy ✨ Thank you for shopping with Maguva's Designing Hub, Vijayawada! Your payment of ₹12,800 is received and Order #MDH-2026-841 (Nizamabad Crimson Bridal Maggam Work Blouse (Custom Stitching (Send Measurements))) is CONFIRMED. We will notify you here as your outfit progresses!",
    whatsappLog: [
      {
        id: 'log-1',
        label:
          "Auto-sent 'Order Confirmed' WhatsApp from Maguva's (+91 93467 46514) to +91 9848011223",
        status: 'Order Confirmed',
        timestamp: 'Dec 8, 11:25 AM',
      },
    ],
    items: [
      {
        productId: 'prod-maggam-1',
        title: 'Nizamabad Crimson Bridal Maggam Work Blouse',
        category: 'Maggam Work Blouses',
        size: 'Custom Stitching (Send Measurements)',
        quantity: 1,
        price: 12800,
      },
    ],
    totalAmount: 12800,
    paymentStatus: 'Paid via Razorpay (UPI / Card)',
    razorpayPaymentId: 'pay_Q9xDemo11223',
    status: 'Order Confirmed',
    createdAt: '2026-12-07T11:20:00Z',
  },
  {
    id: 'MDH-2026-842',
    bookingType: 'Product Order',
    customerName: 'Ananya Deshmukh',
    whatsappNumber: '9989144556',
    customerEmail: 'ananya.deshmukh@gmail.com',
    address: 'Villa 18, Jubilee Hills Road No. 36',
    city: 'Hyderabad',
    pincode: '500033',
    videoCallMeasurement: false,
    trackingOrNote: 'DTDC-HYD-8834921',
    whatsappConfirmed: true,
    autoWhatsAppMessage:
      "Namaste Ananya Deshmukh ✨ Thank you for shopping with Maguva's Designing Hub, Vijayawada! Your payment of ₹34,350 is received and Order #MDH-2026-842 (Kanakambari Pure Kanjeevaram Bridal Silk Saree (M), Chandrika Ivory Chanderi Anarkali Three-Piece Set (M)) is CONFIRMED. We will notify you here as your outfit progresses!",
    whatsappLog: [
      {
        id: 'log-2',
        label:
          "Auto-sent 'Order Confirmed' WhatsApp from Maguva's (+91 93467 46514) to +91 9989144556",
        status: 'Order Confirmed',
        timestamp: 'Dec 8, 4:00 PM',
      },
      {
        id: 'log-3',
        label: "Sent 'Order Readied' message",
        status: 'Outfit Readied / Stitching Complete',
        timestamp: 'Dec 9, 5:15 PM',
      },
    ],
    items: [
      {
        productId: 'prod-saree-1',
        title: 'Kanakambari Pure Kanjeevaram Bridal Silk Saree',
        category: 'Specialty Sarees',
        size: 'M',
        quantity: 1,
        price: 24500,
      },
      {
        productId: 'prod-3pc-1',
        title: 'Chandrika Ivory Chanderi Anarkali Three-Piece Set',
        category: 'Three-Piece Sets',
        size: 'M',
        quantity: 1,
        price: 9850,
      },
    ],
    totalAmount: 34350,
    paymentStatus: 'Paid via Razorpay (UPI / Card)',
    razorpayPaymentId: 'pay_Q9xDemo44556',
    status: 'Outfit Readied / Stitching Complete',
    createdAt: '2026-12-08T15:45:00Z',
  },
  {
    id: 'MDH-2026-843',
    bookingType: 'Video-Call Consultation',
    customerName: 'Divya Koteswara Rao',
    whatsappNumber: '9440277889',
    address: 'D.No 14-2-9, Mogalrajpuram',
    city: 'Vijayawada',
    pincode: '520010',
    videoCallMeasurement: true,
    videoCallSlot: '12 Dec 2026, 4:00 PM',
    trackingOrNote: 'Mother & Baby Peach Banarasi Twinning',
    whatsappLog: [],
    items: [
      {
        productId: 'prod-combo-1',
        title: 'Aaradhya Peach Banarasi Mother & Daughter Duo',
        category: 'Mother & Baby Combos',
        size: 'Custom Stitching (Send Measurements)',
        quantity: 1,
        price: 16400,
      },
    ],
    totalAmount: 16400,
    paymentStatus: 'Pay on Confirmation (WhatsApp)',
    status: 'Video Call Confirmed',
    createdAt: '2026-12-09T09:30:00Z',
  },
];
