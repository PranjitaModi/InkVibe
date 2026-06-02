// Mock data for InkVibe storefront, vendor & admin portals

export type Category = {
  slug: string;
  name: string;
  tagline: string;
  image: string;
  productCount: number;
  products: Product[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  basePrice: number;
  sku: string;
  rating: number;
  reviews: number;
  image: string;
  images: string[];
  videoUrls?: string[];
  badge?: string;
  description: string;
  quantityOptions: number[];
  sizes: string[];
  finishes: string[];
  turnarounds: { label: string; days: number; multiplier: number }[];
  artworkRequired: boolean;
  artworkHint: string;
  swatches: { name: string; hex: string }[];
  variations: { name: string; sku: string; price: number; image?: string; active?: boolean }[];
};

const u = (q: string, w = 800, h = 600) =>
  `https://images.unsplash.com/${q}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;

type ProductPreset = {
  quantityOptions: number[];
  sizes: string[];
  finishes: string[];
  turnarounds: { label: string; days: number; multiplier: number }[];
  artworkRequired?: boolean;
  artworkHint?: string;
};

const defaultPreset: ProductPreset = {
  quantityOptions: [100, 250, 500, 1000],
  sizes: ["Standard", "Medium", "Large"],
  finishes: ["Matte", "Glossy", "Premium UV"],
  turnarounds: [
    { label: "Standard (5 days)", days: 5, multiplier: 1 },
    { label: "Express (2 days)", days: 2, multiplier: 1.35 },
    { label: "Same Day", days: 1, multiplier: 1.75 },
  ],
  artworkRequired: true,
  artworkHint: "Upload print-ready artwork (PDF, AI, PSD, PNG or JPG).",
};

const categoryPresets: Record<string, ProductPreset> = {
  "business-essentials": {
    quantityOptions: [100, 250, 500, 1000, 2000],
    sizes: ["Standard", "Premium", "Luxury"],
    finishes: ["Matte", "Glossy", "Spot UV"],
    turnarounds: [
      { label: "Standard (4 days)", days: 4, multiplier: 1 },
      { label: "Express (2 days)", days: 2, multiplier: 1.25 },
      { label: "Same Day", days: 1, multiplier: 1.6 },
    ],
    artworkHint: "Upload CMYK artwork with bleed marks for best card quality.",
  },
  "marketing-materials": {
    quantityOptions: [50, 100, 250, 500, 1000],
    sizes: ["A5", "A4", "A3"],
    finishes: ["Matte", "Gloss", "Lamination"],
    turnarounds: [
      { label: "Standard (5 days)", days: 5, multiplier: 1 },
      { label: "Express (2 days)", days: 2, multiplier: 1.3 },
      { label: "Next Day", days: 1, multiplier: 1.55 },
    ],
    artworkHint: "Upload a high-resolution design file with safe margins.",
  },
  "clothing-apparel": {
    quantityOptions: [10, 25, 50, 100, 200],
    sizes: ["S", "M", "L", "XL", "XXL"],
    finishes: ["Screen Print", "DTF", "Embroidery"],
    turnarounds: [
      { label: "Standard (7 days)", days: 7, multiplier: 1 },
      { label: "Express (4 days)", days: 4, multiplier: 1.25 },
    ],
    artworkHint: "Upload vector artwork or transparent PNG for apparel printing.",
  },
  "signage-display": {
    quantityOptions: [1, 2, 5, 10, 25],
    sizes: ["2x3 ft", "3x6 ft", "4x8 ft"],
    finishes: ["Flex", "Star Flex", "Vinyl"],
    turnarounds: [
      { label: "Standard (4 days)", days: 4, multiplier: 1 },
      { label: "Express (2 days)", days: 2, multiplier: 1.35 },
      { label: "Next Day", days: 1, multiplier: 1.7 },
    ],
    artworkHint: "Upload large-format artwork at print scale with 150+ DPI.",
  },
  "promotional-gifts": {
    quantityOptions: [12, 24, 48, 96, 240],
    sizes: ["Standard", "Premium", "Gift Box"],
    finishes: ["Single-side", "Wrap", "Engraved"],
    turnarounds: [
      { label: "Standard (6 days)", days: 6, multiplier: 1 },
      { label: "Express (3 days)", days: 3, multiplier: 1.3 },
    ],
    artworkHint: "Upload logo/text artwork; we will center it for product mockup.",
  },
  "photo-personal": {
    quantityOptions: [1, 10, 25, 50, 100],
    sizes: ["4x6 in", "5x7 in", "8x10 in"],
    finishes: ["Glossy", "Matte"],
    turnarounds: [
      { label: "Standard (3 days)", days: 3, multiplier: 1 },
      { label: "Express (1 day)", days: 1, multiplier: 1.35 },
    ],
    artworkHint: "Upload photos at 300 DPI for best print sharpness.",
  },
  "office-supplies": {
    quantityOptions: [10, 25, 50, 100, 250],
    sizes: ["Single Side", "Double Side"],
    finishes: ["Matte", "PVC"],
    turnarounds: [
      { label: "Standard (4 days)", days: 4, multiplier: 1 },
      { label: "Express (2 days)", days: 2, multiplier: 1.25 },
    ],
    artworkHint: "Upload CSV + photo assets if you need variable data printing.",
  },
  "seasonal-events": {
    quantityOptions: [50, 100, 200, 300, 500],
    sizes: ["Classic", "Square", "Premium Fold"],
    finishes: ["Matte", "Gloss", "Textured"],
    turnarounds: [
      { label: "Standard (6 days)", days: 6, multiplier: 1 },
      { label: "Express (3 days)", days: 3, multiplier: 1.3 },
    ],
    artworkHint: "Upload your event design, and we will share a digital proof before print.",
  },
};

const productOverrides: Record<string, Partial<ProductPreset>> = {
  "rubber-stamps": {
    quantityOptions: [1, 2, 5, 10],
    sizes: ["Small", "Medium", "Large"],
    finishes: ["Self-inking", "Wooden"],
    turnarounds: [
      { label: "Standard (3 days)", days: 3, multiplier: 1 },
      { label: "Express (1 day)", days: 1, multiplier: 1.3 },
    ],
  },
  "vinyl-banners": {
    quantityOptions: [1, 2, 5, 10],
    sizes: ["3x4 ft", "4x6 ft", "6x8 ft"],
    finishes: ["Flex", "Star Flex", "Vinyl"],
  },
  "ceramic-mugs": {
    quantityOptions: [12, 24, 48, 96],
    sizes: ["11 oz", "15 oz"],
    finishes: ["White", "Magic Mug", "Inner Color"],
  },
  "photo-prints": {
    quantityOptions: [1, 10, 25, 50, 100, 250],
    sizes: ["4x6 in", "5x7 in", "8x10 in", "12x18 in"],
    finishes: [],
  },
};

const mkProduct = (
  id: string,
  name: string,
  category: string,
  basePrice: number,
  imgId: string | string[],
  badge?: string,
): Product => {
  const categoryPreset = categoryPresets[category] ?? defaultPreset;
  const override = productOverrides[id] ?? {};
  const preset: ProductPreset = {
    ...defaultPreset,
    ...categoryPreset,
    ...override,
  };

  const imgList = Array.isArray(imgId) ? imgId : [imgId];
  const primaryImg = imgList[0] ?? "";
  const resolvedImage = primaryImg.startsWith("/") ? primaryImg : u(primaryImg);

  return {
    id,
    slug: id,
    name,
    category,
    basePrice,
    sku: id.toUpperCase().replace(/[^A-Z0-9]+/g, "-"),
    rating: 4.4 + (parseInt(id.replace(/\D/g, "0")) % 6) / 10,
    reviews: 80 + (parseInt(id.replace(/\D/g, "0")) % 400),
    image: resolvedImage,
    images: [resolvedImage],
    badge,
    description: `Premium quality ${name.toLowerCase()} printed on top-grade stock with crisp colors and durable finishes. Trusted by 10,000+ Indian businesses.`,
    quantityOptions: preset.quantityOptions,
    sizes: preset.sizes,
    finishes: preset.finishes,
    turnarounds: preset.turnarounds,
    artworkRequired: preset.artworkRequired ?? true,
    artworkHint: preset.artworkHint ?? defaultPreset.artworkHint,
    swatches: [],
    variations: [],
  };
};

export const categories: Category[] = [
  {
    slug: "business-essentials",
    name: "Business Essentials",
    tagline: "Cards, letterheads, envelopes & stamps",
    image: u("photo-1592398502598-a681c20c02c6"),
    productCount: 6,
    products: [
      mkProduct("biz-cards", "Business Cards", "business-essentials", 299, [
        "photo-1588702547919-26089e690ecc",
        "photo-1517245386807-bb43f82c33c4",
        "photo-1592398502598-a681c20c02c6"
      ], "Bestseller"),
      mkProduct("visiting-cards", "Visiting Cards", "business-essentials", 249, [
        "photo-1616628188506-4ec92d648f5a",
        "photo-1522202176988-66273c2fd55f",
        "photo-1588702547919-26089e690ecc"
      ]),
      mkProduct("letterheads", "Letterheads", "business-essentials", 599, [
        "photo-1626785774573-4b799315345d",
        "photo-1515378791036-0648a3ef77b2",
        "photo-1598833173761-013d88d0010e"
      ]),
      mkProduct("envelopes", "Envelopes", "business-essentials", 449, [
        "photo-1598833173761-013d88d0010e",
        "photo-1603513492128-ba9bc9b35843",
        "photo-1616628188506-4ec92d648f5a"
      ]),
      mkProduct("notepads", "Notepads", "business-essentials", 349, [
        "photo-1531346878377-a5be20888e57",
        "photo-1562240020-ce31ccb0fa7d",
        "photo-1515378791036-0648a3ef77b2"
      ]),
      mkProduct("rubber-stamps", "Rubber Stamps", "business-essentials", 199, [
        "photo-1580927757835-6302d5395663",
        "photo-1603796846097-bee99e4a60c9",
        "photo-1531346878377-a5be20888e57"
      ]),
    ],
  },
  {
    slug: "marketing-materials",
    name: "Marketing Materials",
    tagline: "Flyers, brochures, posters & banners",
    image: u("photo-1560169897-fc0cdbdfa4d5"),
    productCount: 5,
    products: [
      mkProduct("flyers", "Flyers (4 fold types)", "marketing-materials", 799, [
        "photo-1606857521015-7f9fcf423740",
        "photo-1583511655857-d19b40a7a54e",
        "photo-1560169897-fc0cdbdfa4d5"
      ], "Hot"),
      mkProduct("brochures", "Brochures", "marketing-materials", 1299, [
        "photo-1586075010923-2dd4570fb338",
        "photo-1557804506-669a67965ba0",
        "photo-1606857521015-7f9fcf423740"
      ]),
      mkProduct("posters", "Posters", "marketing-materials", 499, [
        "photo-1513519245088-0e12902e5a38",
        "photo-1561214115-f2f134cc4912",
        "photo-1586075010923-2dd4570fb338"
      ]),
      mkProduct("vinyl-banners", "Vinyl / Flex Banners", "marketing-materials", 899, [
        "photo-1603302576837-37561b2e2302",
        "photo-1572021335469-31706a17aaef",
        "photo-1513519245088-0e12902e5a38"
      ]),
      mkProduct("menus", "Menus", "marketing-materials", 699, [
        "photo-1588345921523-c2dcdb7f1dcd",
        "photo-1590846406792-0adc7f938f1d",
        "photo-1557804506-669a67965ba0"
      ]),
    ],
  },
  {
    slug: "clothing-apparel",
    name: "Clothing & Apparel",
    tagline: "T-shirts, polos, workwear & caps",
    image: u("photo-1523381210434-271e8be1f52b"),
    productCount: 5,
    products: [
      mkProduct("tshirts", "Custom T-Shirts", "clothing-apparel", 349, [
        "photo-1521572163474-6864f9cf17ab",
        "photo-1583743814966-8936f5b7be1a",
        "photo-1562157873-818bc0726f68"
      ], "New"),
      mkProduct("polo-shirts", "Polo Shirts", "clothing-apparel", 549, [
        "photo-1581655353564-df123a1eb820",
        "photo-1624378439575-d8705ad7ae80",
        "photo-1521572163474-6864f9cf17ab"
      ]),
      mkProduct("workwear", "Workwear", "clothing-apparel", 899, [
        "photo-1504307651254-35680f356dfd",
        "photo-1621905252507-b354bc25edac",
        "photo-1581655353564-df123a1eb820"
      ]),
      mkProduct("caps", "Caps", "clothing-apparel", 249, [
        "photo-1588850561407-ed78c282e89b",
        "photo-1521369909029-2afed882baee",
        "photo-1572426652809-2185ff50a1e3"
      ]),
      mkProduct("aprons", "Aprons", "clothing-apparel", 399, [
        "photo-1600565193348-f74bd3c7ccdf",
        "photo-1556910103-1c02745aae4d",
        "photo-1504307651254-35680f356dfd"
      ]),
    ],
  },
  {
    slug: "signage-display",
    name: "Signage & Display",
    tagline: "Foam boards, standees & decals",
    image: u("photo-1579783902614-a3fb3927b6a5"),
    productCount: 4,
    products: [
      mkProduct("foam-boards", "Foam Boards", "signage-display", 1199, [
        "photo-1579783902614-a3fb3927b6a5",
        "photo-1536924940846-227afb31e2a5",
        "photo-1497366216548-37526070297c"
      ]),
      mkProduct("standees", "Standees", "signage-display", 1499, [
        "photo-1560179707-f14e90ef3623",
        "photo-1513542789411-b6a5d4f31634",
        "photo-1579783902614-a3fb3927b6a5"
      ]),
      mkProduct("window-decals", "Window Decals", "signage-display", 799, [
        "photo-1497366216548-37526070297c",
        "photo-1441986300917-64674bd600d8",
        "photo-1560179707-f14e90ef3623"
      ]),
      mkProduct("wall-stickers", "Wall Stickers", "signage-display", 599, [
        "photo-1581858726788-75bc0f6a952d",
        "photo-1513694203232-719a280e022f",
        "photo-1497366216548-37526070297c"
      ]),
    ],
  },
  {
    slug: "promotional-gifts",
    name: "Promotional Gifts",
    tagline: "Mugs, bags, pens & calendars",
    image: u("photo-1577563908411-5077b6dc7624"),
    productCount: 6,
    products: [
      mkProduct("ceramic-mugs", "Ceramic Mugs", "promotional-gifts", 249, [
        "photo-1577937927133-66ef06acdf18",
        "photo-1539223963957-47e314647f30",
        "photo-1616401784845-180882ba9ba8"
      ], "Trending"),
      mkProduct("tote-bags", "Tote & Laptop Bags", "promotional-gifts", 449, [
        "photo-1622560480654-d9a4f475d41a",
        "photo-1544816155-12df9643f363",
        "photo-1577937927133-66ef06acdf18"
      ]),
      mkProduct("pens-notebooks", "Pens & Notebooks", "promotional-gifts", 199, [
        "photo-1517842645767-c639042777db",
        "photo-1506784983877-45594efa4cbe",
        "photo-1456513080510-7bf3a84b82f8"
      ]),
      mkProduct("keychains", "Keychains", "promotional-gifts", 99, [
        "photo-1622560480605-d83c853bc5c3",
        "photo-1584622650111-993a426fbf0a",
        "photo-1517842645767-c639042777db"
      ]),
      mkProduct("calendars", "Desk / Wall Calendars", "promotional-gifts", 499, [
        "photo-1506784365847-bbad939e9335",
        "photo-1600132806370-bf17e65e942f",
        "photo-1622560480605-d83c853bc5c3"
      ]),
      mkProduct("photo-frames", "Photo Frames", "promotional-gifts", 599, [
        "photo-1583847268964-b28dc8f51f92",
        "photo-1577083552431-6e5fd01aa342",
        "photo-1594909122845-11baa439b7bf"
      ]),
    ],
  },
  {
    slug: "photo-personal",
    name: "Photo & Personal",
    tagline: "Photo prints, canvas & framed posters",
    image: u("photo-1452587925148-ce544e77e70d"),
    productCount: 3,
    products: [
      mkProduct("photo-prints", "Photo Prints", "photo-personal", 9, [
        "photo-1606240724602-5b21f896eae8",
        "photo-1516035069371-29a1b244cc32",
        "photo-1506784365847-bbad939e9335"
      ]),
      mkProduct("canvas-prints", "Canvas Prints", "photo-personal", 999, [
        "photo-1513519245088-0e12902e5a38",
        "photo-1549490349-8643362247b5",
        "photo-1582201942988-13e60e4556ee"
      ]),
      mkProduct("framed-posters", "Framed Posters", "photo-personal", 799, [
        "photo-1618005182384-a83a8bd57fbe",
        "photo-1605721911519-3dfeb3be25e7",
        "photo-1513519245088-0e12902e5a38"
      ]),
    ],
  },
  {
    slug: "office-supplies",
    name: "Office Supplies",
    tagline: "ID cards & corporate stationery",
    image: u("photo-1590856029826-c7a73142bbf1"),
    productCount: 1,
    products: [
      mkProduct("id-cards", "ID Cards", "office-supplies", 49, [
        "photo-1590856029826-c7a73142bbf1",
        "photo-1596073410927-994804eb3291",
        "photo-1629909613654-28e377c37b09"
      ])
    ],
  },
  {
    slug: "seasonal-events",
    name: "Seasonal & Events",
    tagline: "Wedding, birthday & festival prints",
    image: u("photo-1515934751635-c81c6bc9a2d8"),
    productCount: 4,
    products: [
      mkProduct("wedding-cards", "Wedding Invitations", "seasonal-events", 1299, [
        "photo-1515934751635-c81c6bc9a2d8",
        "photo-1621252179027-94459d278660",
        "photo-1616486338812-3dadae4b4ace"
      ], "Premium"),
      mkProduct("greeting-cards", "Greeting Cards", "seasonal-events", 199, [
        "photo-1607344645866-009c320c5ab8",
        "photo-1513151233558-d860c5398176",
        "photo-1515934751635-c81c6bc9a2d8"
      ]),
      mkProduct("welcome-boards", "Event Welcome Boards", "seasonal-events", 999, [
        "photo-1616486338812-3dadae4b4ace",
        "photo-1507504038482-76214383655d",
        "photo-1621252179027-94459d278660"
      ]),
      mkProduct("event-banners", "Event Banners", "seasonal-events", 799, [
        "photo-1511795409834-ef04bbd61622",
        "photo-1501281668745-f7f57925c3b4",
        "photo-1616486338812-3dadae4b4ace"
      ]),
    ],
  },
];

export const allProducts: Product[] = categories.flatMap((c) => c.products);

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => allProducts.find((p) => p.slug === slug);

export const trendingProducts = allProducts.filter((p) => p.badge).slice(0, 8);

export const testimonials = [
  { name: "Priya Sharma", role: "Founder, Bloom Studio", quote: "InkVibe delivered 1000 business cards overnight. Quality is stunning.", avatar: u("photo-1494790108377-be9c29b29330", 200, 200) },
  { name: "Rahul Mehta", role: "Marketing Lead, Acme", quote: "Best vendor for our event banners. Pricing is unbeatable.", avatar: u("photo-1507003211169-0a1dd7228f2d", 200, 200) },
  { name: "Anita Desai", role: "Owner, Cafe Mosaic", quote: "Menus, posters, t-shirts — one stop shop. Saved us hours.", avatar: u("photo-1438761681033-6461ffad8d80", 200, 200) },
];

export const vendorOrders = [
  // New
  { id: "ORD-10245", customer: "Priya Sharma", product: "Business Cards x500", amount: 1499, status: "new", deadline: "2h 14m", date: "Today, 11:20 AM" },
  { id: "ORD-10246", customer: "Aarti M.", product: "Letterheads x1000", amount: 3200, status: "new", deadline: "4h", date: "Today, 1:15 PM" },
  { id: "ORD-10247", customer: "Rohan D.", product: "Custom Mugs x50", amount: 4500, status: "new", deadline: "8h", date: "Today, 2:30 PM" },
  // Accepted
  { id: "ORD-10244", customer: "Rahul Mehta", product: "Vinyl Banner 6x3 ft", amount: 2899, status: "accepted", deadline: "5h 02m", date: "Today, 09:45 AM" },
  { id: "ORD-10248", customer: "Sneha V.", product: "Standees x2", amount: 4500, status: "accepted", deadline: "6h 30m", date: "Today, 10:30 AM" },
  { id: "ORD-10249", customer: "Karan T.", product: "Flyers x2000", amount: 5600, status: "accepted", deadline: "1d", date: "Yesterday, 4:00 PM" },
  // In Production
  { id: "ORD-10243", customer: "Anita Desai", product: "Menus x100", amount: 1199, status: "in_production", deadline: "1d 04h", date: "Yesterday" },
  { id: "ORD-10250", customer: "Gaurav P.", product: "Polo Shirts x100", amount: 24500, status: "in_production", deadline: "2d", date: "Yesterday" },
  { id: "ORD-10251", customer: "Meera R.", product: "Event Banners x5", amount: 6200, status: "in_production", deadline: "1d 12h", date: "2 days ago" },
  // Quality Check
  { id: "ORD-10242", customer: "Vikram S.", product: "T-Shirts x25", amount: 8750, status: "quality_check", deadline: "6h", date: "Yesterday" },
  { id: "ORD-10252", customer: "Rajesh K.", product: "Notepads x500", amount: 7500, status: "quality_check", deadline: "4h", date: "Yesterday" },
  // Dispatched
  { id: "ORD-10241", customer: "Neha P.", product: "Brochures x250", amount: 3299, status: "dispatched", deadline: "—", date: "2 days ago" },
  { id: "ORD-10253", customer: "Sunita G.", product: "Rubber Stamps x10", amount: 1500, status: "dispatched", deadline: "—", date: "3 days ago" },
  { id: "ORD-10254", customer: "Arjun N.", product: "Envelopes x1000", amount: 2100, status: "dispatched", deadline: "—", date: "3 days ago" },
  // Completed
  { id: "ORD-10240", customer: "Sanjay K.", product: "Wedding Cards x300", amount: 4599, status: "completed", deadline: "—", date: "3 days ago" },
  { id: "ORD-10255", customer: "Pooja B.", product: "Photo Prints x50", amount: 950, status: "completed", deadline: "—", date: "4 days ago" },
  { id: "ORD-10256", customer: "Tariq A.", product: "ID Cards x200", amount: 8000, status: "completed", deadline: "—", date: "1 week ago" },
  // Cancelled
  { id: "ORD-10257", customer: "Varun M.", product: "Window Decals x5", amount: 3000, status: "cancelled", deadline: "—", date: "2 weeks ago" },
  { id: "ORD-10258", customer: "Nisha C.", product: "Greeting Cards x50", amount: 1200, status: "cancelled", deadline: "—", date: "2 weeks ago" },
];

export const weeklyRevenue = [
  { day: "Mon", revenue: 12400 },
  { day: "Tue", revenue: 18900 },
  { day: "Wed", revenue: 15200 },
  { day: "Thu", revenue: 22100 },
  { day: "Fri", revenue: 28700 },
  { day: "Sat", revenue: 31500 },
  { day: "Sun", revenue: 19800 },
];

export const orderStatusBreakdown = [
  { name: "New", value: 8, color: "var(--color-chart-1)" },
  { name: "In Production", value: 14, color: "var(--color-chart-2)" },
  { name: "Dispatched", value: 9, color: "var(--color-chart-3)" },
  { name: "Completed", value: 32, color: "var(--color-chart-4)" },
];

export const pendingVendors = [
  { id: "V-118", name: "Inkwell Press", city: "Mumbai", services: "Cards, Brochures, Posters", appliedOn: "2 days ago" },
  { id: "V-117", name: "Color Republic", city: "Bengaluru", services: "Apparel, Mugs, Bags", appliedOn: "3 days ago" },
  { id: "V-116", name: "Signcraft Studio", city: "Pune", services: "Signage, Standees, Decals", appliedOn: "5 days ago" },
];
