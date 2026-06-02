import { createServerFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { categories as seedCategories, pendingVendors as seedPendingVendors, vendorOrders as seedVendorOrders, type Category, type Product } from "@/lib/data";

type Role = "customer" | "vendor" | "superadmin" | "admin";

type SessionData = {
  userId?: string;
};

type AppUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  gstin?: string;
};

type OrderItem = {
  id: string;
  product: {
    id: string;
    slug: string;
    name: string;
    image: string;
    category: string;
    basePrice: number;
  };
  quantity: number;
  size: string;
  finish: string;
  turnaround: { label: string; days: number; multiplier: number };
  artwork: { name: string; size: number; type: string } | null;
  customization?: {
    printSides?: string;
    dimensions?: { width: string; height: string; unit: string } | null;
    notes?: string;
  };
};

type CustomerOrder = {
  id: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  gst: number;
  total: number;
  status: "confirmed" | "processing" | "dispatched" | "delivered";
  createdAt: string;
};

type VendorOrder = {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: "new" | "accepted" | "in_production" | "quality_check" | "dispatched" | "completed" | "cancelled";
  deadline: string;
  date: string;
};

type VendorProduct = {
  slug: string;
  active: boolean;
  dailyCap: number;
  turnaroundDays: number;
};

type PlatformSettings = {
  commissionPercent: number;
  minimumPayout: number;
  freeShippingThreshold: number;
  flags: {
    sameDayDelivery: boolean;
    aiDesignAssistant: boolean;
    vendorSelfOnboarding: boolean;
    internationalShipping: boolean;
  };
};

type Store = {
  users: AppUser[];
  newsletter: Set<string>;
  catalogCategories: Category[];
  customerOrders: CustomerOrder[];
  vendorOrders: VendorOrder[];
  pendingVendors: typeof seedPendingVendors;
  vendorProducts: VendorProduct[];
  settings: PlatformSettings;
};

const sessionSecret = process.env.SESSION_SECRET ?? "inkvibe-development-session-secret-32chars";

function useAppSession() {
  return useSession<SessionData>({
    name: "inkvibe-session",
    password: sessionSecret,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  });
}

function clone<T>(value: T): T {
  if (value === undefined) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

function createStore(): Store {
  return {
    users: [
      { id: "user-customer-1", name: "Priya Sharma", email: "customer@inkvibe.in", password: "Customer@123", role: "customer" },
      { id: "user-vendor-1", name: "Inkwell Press", email: "vendor@inkvibe.in", password: "Vendor@123", role: "vendor", gstin: "22AAAAA0000A1Z5" },
      { id: "user-admin-1", name: "InkVibe Director", email: "superadmin@inkvibe.in", password: "Admin@123", role: "superadmin" },
      { id: "user-admin-2", name: "InkVibe Hub Controller", email: "admin@inkvibe.in", password: "Admin@123", role: "admin" },
    ],
    newsletter: new Set<string>(),
    catalogCategories: clone(seedCategories),
    customerOrders: [
      {
        id: "IV-10246",
        userId: "user-customer-1",
        customerName: "Priya Sharma",
        customerEmail: "customer@inkvibe.in",
        items: [],
        subtotal: 1270,
        gst: 0,
        total: 1270,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      },
    ],
    vendorOrders: clone(seedVendorOrders),
    pendingVendors: clone(seedPendingVendors),
    vendorProducts: seedCategories.flatMap((category) => category.products).map((product, index) => ({
      slug: product.slug,
      active: index < 10,
      dailyCap: 500,
      turnaroundDays: 3,
    })),
    settings: {
      commissionPercent: 18,
      minimumPayout: 500,
      freeShippingThreshold: 499,
      flags: {
        sameDayDelivery: true,
        aiDesignAssistant: true,
        vendorSelfOnboarding: false,
        internationalShipping: false,
      },
    },
  };
}

const globalStore = globalThis as typeof globalThis & { __inkvibeStore?: Store };
const store = globalStore.__inkvibeStore ?? (globalStore.__inkvibeStore = createStore());

function ensureStoreShape() {
  if (!store.users?.length) store.users = createStore().users;
  if (!store.newsletter) store.newsletter = new Set<string>();
  if (!store.catalogCategories?.length) {
    store.catalogCategories = clone(seedCategories);
  } else {
    // Synchronize category images and product images from seedCategories to pick up HMR and data updates
    for (const cat of store.catalogCategories) {
      const seedCat = seedCategories.find((c) => c.slug === cat.slug);
      if (seedCat) {
        cat.image = seedCat.image;
        for (const prod of cat.products) {
          const seedProd = seedCat.products.find((p) => p.slug === prod.slug);
          if (seedProd) {
            prod.image = seedProd.image;
            prod.images = seedProd.images.length > 0 ? seedProd.images : [seedProd.image];
          }
        }
      }
    }
  }
  if (!store.customerOrders?.length) store.customerOrders = createStore().customerOrders;
  if (!store.vendorOrders?.length) store.vendorOrders = clone(seedVendorOrders);
  if (!store.pendingVendors?.length) store.pendingVendors = clone(seedPendingVendors);
  if (!store.vendorProducts?.length) {
    store.vendorProducts = seedCategories.flatMap((category) => category.products).map((product, index) => ({
      slug: product.slug,
      active: index < 10,
      dailyCap: 500,
      turnaroundDays: 3,
    }));
  }
  if (!store.settings) store.settings = createStore().settings;
}

ensureStoreShape();

function getUserProfile(user: AppUser | undefined) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    gstin: user.gstin,
  };
}

async function currentUser() {
  const session = await useAppSession();
  const userId = session.data.userId;
  if (!userId) return null;
  return store.users.find((user) => user.id === userId) ?? null;
}

function catalogProducts() {
  return store.catalogCategories.flatMap((category) => category.products);
}

function findCategory(slug: string) {
  return store.catalogCategories.find((entry) => entry.slug === slug) ?? null;
}

function findProduct(slug: string) {
  for (const category of store.catalogCategories) {
    const productIndex = category.products.findIndex((entry) => entry.slug === slug);
    if (productIndex >= 0) {
      return { category, categoryIndex: store.catalogCategories.findIndex((entry) => entry.slug === category.slug), productIndex, product: category.products[productIndex] };
    }
  }
  return null;
}

function syncCategoryCounts() {
  for (const category of store.catalogCategories) {
    category.productCount = category.products.length;
  }
}

function normalizeProduct(product: Product) {
  return {
    ...product,
    image: product.images[0] ?? product.image,
    images: product.images.length > 0 ? product.images : [product.image],
    swatches: product.swatches ?? [],
    variations: product.variations ?? [],
  };
}

function replaceCatalogProduct(nextProduct: Product, previousSlug?: string) {
  const existing = findProduct(previousSlug ?? nextProduct.slug);
  if (existing) {
    existing.category.products.splice(existing.productIndex, 1);
  }

  const destination = findCategory(nextProduct.category);
  if (!destination) {
    return { success: false as const };
  }

  destination.products.unshift(normalizeProduct(nextProduct));
  syncCategoryCounts();
  return { success: true as const, product: clone(nextProduct) };
}

export const getCategoriesFn = createServerFn().handler(async () => clone(store.catalogCategories));

export const getCategoryFn = createServerFn()
  .inputValidator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const category = findCategory(data.slug);
    if (!category) throw notFound();
    return clone(category);
  });

export const getProductFn = createServerFn()
  .inputValidator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const product = catalogProducts().find((entry) => entry.slug === data.slug);
    if (!product) throw notFound();
    return clone(product);
  });

export const getCurrentUserFn = createServerFn().handler(async () => getUserProfile((await currentUser()) ?? undefined));

export const loginFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email(), password: z.string().min(1), role: z.enum(["customer", "vendor", "superadmin", "admin"]) }))
  .handler(async ({ data }) => {
    const normalizedEmail = data.email.trim().toLowerCase();
    const normalizedPassword = data.password.trim();
    const user = store.users.find((entry) => entry.email.toLowerCase() === normalizedEmail && entry.password === normalizedPassword) ?? null;
    if (!user) {
      return { error: "Invalid credentials. Please check your email and password." };
    }

    if (user.role !== data.role) {
      return { error: `Access denied. This account is registered as a ${user.role}, not a ${data.role}.` };
    }

    const session = await useAppSession();
    await session.update({ userId: user.id });
    return { user: getUserProfile(user) };
  });

export const googleLoginFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email(), role: z.enum(["customer", "vendor", "superadmin", "admin"]) }))
  .handler(async ({ data }) => {
    const normalizedEmail = data.email.trim().toLowerCase();
    const user = store.users.find((entry) => entry.email.toLowerCase() === normalizedEmail) ?? null;
    if (!user) {
      return { error: "This Google account is not registered. Please sign up first." };
    }

    if (user.role !== data.role) {
      return { error: `Access denied. This Google account is registered as a ${user.role}, not a ${data.role}.` };
    }

    const session = await useAppSession();
    await session.update({ userId: user.id });
    return { user: getUserProfile(user) };
  });

export const registerFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8), role: z.enum(["customer", "vendor"]), gstin: z.string().optional() }))
  .handler(async ({ data }) => {
    const existingUser = store.users.find((entry) => entry.email.toLowerCase() === data.email.toLowerCase());
    if (existingUser) {
      return { error: "An account already exists with that email address." };
    }

    const user: AppUser = {
      id: `user-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`,
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      gstin: data.gstin?.trim() || undefined,
    };

    store.users.unshift(user);
    const session = await useAppSession();
    await session.update({ userId: user.id });
    return { user: getUserProfile(user) };
  });

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
  const session = await useAppSession();
  await session.clear();
  return { success: true };
});

export const subscribeNewsletterFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.string().email() }))
  .handler(async ({ data }) => {
    store.newsletter.add(data.email.toLowerCase());
    return { success: true, count: store.newsletter.size };
  });

const orderItemSchema = z.object({
  id: z.string(),
  product: z.object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    image: z.string(),
    category: z.string(),
    basePrice: z.number(),
  }),
  quantity: z.number().int().positive(),
  size: z.string(),
  finish: z.string(),
  turnaround: z.object({
    label: z.string(),
    days: z.number().int().positive(),
    multiplier: z.number(),
  }),
  artwork: z.object({ name: z.string(), size: z.number().int().nonnegative(), type: z.string() }).nullable(),
  customization: z.object({
    printSides: z.string().optional(),
    dimensions: z.object({ width: z.string(), height: z.string(), unit: z.string() }).nullable().optional(),
    notes: z.string().optional(),
  }).optional(),
});

export const createOrderFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ items: z.array(orderItemSchema.extend({ finish: z.string().optional().default("") })).min(1) }))
  .handler(async ({ data }) => {
    const user = await currentUser();
    const subtotal = data.items.reduce((sum, item) => {
      const sizeMultiplier = item.size === "Medium" ? 1.4 : item.size === "Large" ? 1.9 : 1;
      const finishMultiplier = item.finish === "Glossy" ? 1.1 : item.finish === "Premium UV" ? 1.25 : 1;
      const itemSubtotal = Math.round(item.product.basePrice * (item.quantity / 50) * sizeMultiplier * finishMultiplier * item.turnaround.multiplier);
      return sum + itemSubtotal;
    }, 0);

    const gst = 0;
    const total = subtotal;
    const orderId = `IV-${(10000 + store.customerOrders.length + 1).toString()}`;

    const order: CustomerOrder = {
      id: orderId,
      userId: user?.id ?? null,
      customerName: user?.name ?? "Guest Checkout",
      customerEmail: user?.email ?? "guest@inkvibe.in",
      items: data.items,
      subtotal,
      gst,
      total,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    store.customerOrders.unshift(order);
    store.vendorOrders.unshift({
      id: `ORD-${orderId.slice(3)}`,
      customer: order.customerName,
      product: data.items.map((item) => `${item.product.name} x${item.quantity}`).join(", "),
      amount: total,
      status: "new",
      deadline: "2h 00m",
      date: "Today",
    });

    return order;
  });

export const getMyOrdersFn = createServerFn().handler(async () => {
  const user = await currentUser();
  if (!user) return [] as CustomerOrder[];
  return clone(store.customerOrders.filter((order) => order.userId === user.id));
});

export const getVendorOrdersFn = createServerFn().handler(async () => clone(store.vendorOrders));

export const updateVendorOrderStatusFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string(), status: z.enum(["new", "accepted", "in_production", "quality_check", "dispatched", "completed", "cancelled"]) }))
  .handler(async ({ data }) => {
    const order = store.vendorOrders.find((entry) => entry.id === data.id);
    if (!order) return { success: false };
    order.status = data.status;
    return { success: true, order: clone(order) };
  });

export const getVendorProductsFn = createServerFn().handler(async () => {
  return clone(
    store.vendorProducts
      .map((entry) => {
        const product = catalogProducts().find((item) => item.slug === entry.slug);
        if (!product) return null;
        return { ...clone(product), ...entry };
      })
      .filter(Boolean),
  );
});

export const getCatalogAdminFn = createServerFn().handler(async () => clone(store.catalogCategories));

export const saveCatalogCategoryFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: z.string().min(1), name: z.string().min(1), tagline: z.string().min(1), image: z.string().min(1) }))
  .handler(async ({ data }) => {
    const category = findCategory(data.slug);
    if (!category) return { success: false };
    category.name = data.name;
    category.tagline = data.tagline;
    category.image = data.image;
    syncCategoryCounts();
    return { success: true, category: clone(category) };
  });

export const createCatalogCategoryFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: z.string().min(1), name: z.string().min(1), tagline: z.string().min(1), image: z.string().min(1) }))
  .handler(async ({ data }) => {
    if (findCategory(data.slug)) return { success: false, error: "Category slug already exists." };
    const category: Category = { slug: data.slug, name: data.name, tagline: data.tagline, image: data.image, productCount: 0, products: [] };
    store.catalogCategories.unshift(category);
    syncCategoryCounts();
    return { success: true, category: clone(category) };
  });

const catalogProductSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  basePrice: z.coerce.number().min(0),
  sku: z.string().min(1),
  rating: z.coerce.number().min(0).max(5),
  reviews: z.coerce.number().int().min(0),
  image: z.string().min(1),
  images: z.array(z.string().min(1)),
  badge: z.string().optional().or(z.literal("")),
  description: z.string().min(1),
  quantityOptions: z.array(z.coerce.number().int().positive()),
  sizes: z.array(z.string().min(1)),
  finishes: z.array(z.string().min(1)),
  turnarounds: z.array(z.object({ label: z.string().min(1), days: z.coerce.number().int().positive(), multiplier: z.coerce.number().positive() })),
  artworkRequired: z.boolean(),
  artworkHint: z.string().min(1),
  swatches: z.array(z.object({ name: z.string().min(1), hex: z.string().min(1) })),
  variations: z.array(z.object({ name: z.string().min(1), sku: z.string().min(1), price: z.coerce.number().min(0), image: z.string().optional().or(z.literal("")), active: z.boolean().optional().default(true) })),
});

export const saveCatalogProductFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ originalSlug: z.string().min(1).optional(), product: catalogProductSchema }))
  .handler(async ({ data }) => replaceCatalogProduct(data.product, data.originalSlug));

export const createCatalogProductFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ product: catalogProductSchema }))
  .handler(async ({ data }) => {
    if (findProduct(data.product.slug)) {
      return { success: false, error: "Product slug already exists." };
    }

    const category = findCategory(data.product.category);
    if (!category) return { success: false, error: "Category not found." };

    category.products.unshift(normalizeProduct(data.product));
    syncCategoryCounts();
    return { success: true, product: clone(data.product) };
  });

export const deleteCatalogProductFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const existing = findProduct(data.slug);
    if (!existing) return { success: false };
    existing.category.products.splice(existing.productIndex, 1);
    syncCategoryCounts();
    return { success: true };
  });

export const setVendorProductActiveFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: z.string(), active: z.boolean() }))
  .handler(async ({ data }) => {
    const entry = store.vendorProducts.find((product) => product.slug === data.slug);
    if (!entry) return { success: false };
    entry.active = data.active;
    return { success: true };
  });

let activeVendorsList = [
  { id: "V-101", name: "Inkwell Press", city: "Mumbai", orders: 412, rating: 4.8, gmv: "₹18.4L", status: "active" },
  { id: "V-102", name: "Color Republic", city: "Bengaluru", orders: 389, rating: 4.7, gmv: "₹16.1L", status: "active" },
  { id: "V-103", name: "Signcraft Studio", city: "Pune", orders: 256, rating: 4.5, gmv: "₹11.9L", status: "active" },
  { id: "V-104", name: "PrintHub Co", city: "Delhi", orders: 198, rating: 4.3, gmv: "₹9.6L", status: "warning" },
  { id: "V-105", name: "Apparel Forge", city: "Tirupur", orders: 174, rating: 4.6, gmv: "₹8.2L", status: "active" },
];

export const getVendorNetworkFn = createServerFn().handler(async () => ({
  pending: clone(store.pendingVendors),
  active: activeVendorsList,
}));

export const approveVendorFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const pending = store.pendingVendors.find(v => v.id === data.id);
    if (pending) {
      activeVendorsList.push({
        id: pending.id,
        name: pending.name,
        city: pending.city,
        orders: 0,
        rating: 5.0,
        gmv: "₹0",
        status: "active"
      });
      store.pendingVendors = store.pendingVendors.filter((vendor) => vendor.id !== data.id);
    }
    return { success: true };
  });

export const rejectVendorFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    store.pendingVendors = store.pendingVendors.filter((vendor) => vendor.id !== data.id);
    return { success: true };
  });

export const getPlatformSettingsFn = createServerFn().handler(async () => clone(store.settings));

export const savePlatformSettingsFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      commissionPercent: z.coerce.number().min(0).max(100),
      minimumPayout: z.coerce.number().min(0),
      freeShippingThreshold: z.coerce.number().min(0),
      sameDayDelivery: z.boolean(),
      aiDesignAssistant: z.boolean(),
      vendorSelfOnboarding: z.boolean(),
      internationalShipping: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    store.settings = {
      commissionPercent: data.commissionPercent,
      minimumPayout: data.minimumPayout,
      freeShippingThreshold: data.freeShippingThreshold,
      flags: {
        sameDayDelivery: data.sameDayDelivery,
        aiDesignAssistant: data.aiDesignAssistant,
        vendorSelfOnboarding: data.vendorSelfOnboarding,
        internationalShipping: data.internationalShipping,
      },
    };
    return clone(store.settings);
  });

export const getCustomersCountFn = createServerFn().handler(async () => {
  return store.users.filter((u) => u.role === "customer").length;
});
