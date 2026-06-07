import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Image as ImageIcon,
  Layers3,
  X,
  Save,
  AlertCircle,
  Upload,
  Film,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  createCatalogCategoryFn,
  createCatalogProductFn,
  deleteCatalogProductFn,
  getCatalogAdminFn,
  saveCatalogProductFn,
} from "@/lib/backend";

const demoImage =
  "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1200&h=900&fit=crop&auto=format&q=80";

const blankCategory = () => ({
  slug: "new-category",
  name: "New Category",
  tagline: "Describe the product family here",
  image: demoImage,
  productCount: 0,
  products: [],
});

const blankProduct = (categorySlug) => {
  const uid = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  const slug = `new-product-${uid.slice(0, 8)}`;
  return {
    id: slug,
    slug,
    name: "New Product",
    category: categorySlug,
    basePrice: 999,
    sku: `SKU-${uid.slice(0, 8).toUpperCase()}`,
    rating: 4.5,
    reviews: 0,
    image: demoImage,
    images: [demoImage],
    videoUrls: [],
    badge: "",
    description: "Describe the product, its use case, and selling points.",
    quantityOptions: [100, 250, 500],
    sizes: ["Standard"],
    finishes: ["Matte"],
    turnarounds: [{ label: "Standard (5 days)", days: 5, multiplier: 1 }],
    artworkRequired: true,
    artworkHint: "Upload print-ready artwork.",
    swatches: [],
    variations: [],
  };
};

const splitCsv = (value) =>
  value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
const splitLines = (value) =>
  value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean);
const joinCsv = (values) => values.join(", ");
const joinLines = (values) => values.join("\n");
const toNumberList = (value) =>
  splitCsv(value)
    .map((entry) => Number(entry))
    .filter((entry) => Number.isFinite(entry) && entry > 0);

export const Route = createFileRoute("/superadmin/content")({
  loader: async () => {
    try {
      const categories = await getCatalogAdminFn();
      return { categories };
    } catch (err) {
      return { categories: [], _loadError: String(err?.message ?? err) };
    }
  },
  component: CatalogManagementPage,
});

function CatalogManagementPage() {
  const loaderData = Route.useLoaderData();
  const { categories: initialCategories, _loadError } = loaderData;
  const [catalog, setCatalog] = useState(initialCategories);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(null);

  // Modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [editMode, setEditMode] = useState("edit");
  const [modalTab, setModalTab] = useState("basic");
  // Category form state
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategory, setNewCategory] = useState(blankCategory());

  useEffect(() => {
    setCatalog(initialCategories);
  }, [initialCategories]);

  const refreshCatalog = async () => {
    const next = await getCatalogAdminFn();
    setCatalog(next);
    return next;
  };

  const allProducts = useMemo(
    () =>
      catalog.flatMap((entry) =>
        entry.products.map((product) => ({ ...product, categoryName: entry.name })),
      ),
    [catalog],
  );

  const openEditProduct = (product) => {
    setEditingProduct({ ...product });
    setEditMode("edit");
    setModalTab("basic");
  };

  const openNewProduct = () => {
    const categorySlug = catalog[0]?.slug ?? "business-essentials";
    setEditingProduct(blankProduct(categorySlug));
    setEditMode("create");
    setModalTab("basic");
  };

  const closeModal = () => {
    setEditingProduct(null);
  };

  const saveProduct = async () => {
    if (!editingProduct) return;
    setBusy("product");
    setStatus(null);

    const normalized = {
      ...editingProduct,
      id: editingProduct.id || editingProduct.slug,
      sku: editingProduct.sku.trim(),
      name: editingProduct.name.trim(),
      slug: editingProduct.slug.trim(),
      category: editingProduct.category.trim(),
      image: (editingProduct.images[0] ?? editingProduct.image).trim(),
      images: editingProduct.images.map((entry) => entry.trim()).filter(Boolean),
      videoUrls: editingProduct.videoUrls?.map((entry) => entry.trim()).filter(Boolean) ?? [],
      badge: editingProduct.badge?.trim() || undefined,
      description: editingProduct.description.trim(),
      quantityOptions: editingProduct.quantityOptions.filter(
        (entry) => Number.isFinite(entry) && entry > 0,
      ),
      sizes: editingProduct.sizes.map((entry) => entry.trim()).filter(Boolean),
      finishes: editingProduct.finishes.map((entry) => entry.trim()).filter(Boolean),
      turnarounds: editingProduct.turnarounds.map((entry) => ({
        label: entry.label.trim(),
        days: Number(entry.days),
        multiplier: Number(entry.multiplier),
      })),
      artworkHint: editingProduct.artworkHint.trim(),
      swatches: editingProduct.swatches
        .map((entry) => ({ name: entry.name.trim(), hex: entry.hex.trim() }))
        .filter((entry) => entry.name && entry.hex),
      variations: editingProduct.variations.map((entry) => ({
        name: entry.name.trim(),
        sku: entry.sku.trim(),
        price: Number(entry.price),
        image: entry.image?.trim() || undefined,
        active: Boolean(entry.active),
      })),
    };

    const result =
      editMode === "create"
        ? await createCatalogProductFn({ data: { product: normalized } })
        : await saveCatalogProductFn({
            data: { originalSlug: editingProduct.slug, product: normalized },
          });

    if (!result.success) {
      setStatus(result.error ?? "Could not save product.");
      setBusy(null);
      return;
    }

    await refreshCatalog();
    setStatus(
      editMode === "create"
        ? `Created product ${normalized.name}.`
        : `Saved product ${normalized.name}.`,
    );
    setEditingProduct(null);
    setBusy(null);
  };

  const deleteProduct = async (product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setBusy("delete");
    setStatus(null);
    const result = await deleteCatalogProductFn({ data: { slug: product.slug } });
    if (!result.success) {
      setStatus("Could not delete the product.");
      setBusy(null);
      return;
    }

    await refreshCatalog();
    setStatus(`Deleted "${product.name}".`);
    setBusy(null);
  };

  const createCategory = async () => {
    setBusy("category");
    setStatus(null);
    const result = await createCatalogCategoryFn({
      data: {
        slug: newCategory.slug,
        name: newCategory.name,
        tagline: newCategory.tagline,
        image: newCategory.image,
      },
    });
    if (!result.success) {
      setStatus(result.error ?? "Could not create category.");
      setBusy(null);
      return;
    }

    await refreshCatalog();
    setNewCategory(blankCategory());
    setShowCategoryForm(false);
    setStatus(`Created category ${result.category.name}.`);
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      {_loadError && (
        <Card className="border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          Failed to load catalog: {_loadError}
        </Card>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Products</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your product catalog with ease
          </p>
        </div>
        <Button onClick={openNewProduct} size="lg" className="rounded-xl w-full md:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Add New Product
        </Button>
      </div>

      {/* Status message */}
      {status && (
        <Card className="border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary font-medium">
          {status}
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Categories</div>
          <div className="mt-1 text-2xl font-bold">{catalog.length}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">
            Total Products
          </div>
          <div className="mt-1 text-2xl font-bold">{allProducts.length}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Categories</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {catalog.slice(0, 3).map((cat) => (
              <span
                key={cat.slug}
                className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
              >
                {cat.name}
              </span>
            ))}
            {catalog.length > 3 && (
              <span className="text-xs text-muted-foreground">+{catalog.length - 3}</span>
            )}
          </div>
        </Card>
      </div>

      {/* Products table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-sm font-semibold">
                <th className="px-4 py-4 w-12"></th>
                <th className="px-4 py-4">Product</th>
                <th className="px-4 py-4">SKU</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Price</th>
                <th className="px-4 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      No products yet. Create one to get started.
                    </p>
                  </td>
                </tr>
              ) : (
                allProducts.map((product) => (
                  <tr key={product.slug} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-medium">{product.name}</div>
                      <div className="text-xs text-muted-foreground">{product.slug}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{product.sku}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {product.categoryName}
                    </td>
                    <td className="px-4 py-4 font-semibold">₹{product.basePrice}</td>
                    <td className="px-4 py-4 text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg"
                        onClick={() => openEditProduct(product)}
                      >
                        <Edit2 className="mr-1 h-4 w-4" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-lg text-destructive hover:bg-destructive/10"
                        onClick={() => deleteProduct(product)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Categories section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Layers3 className="h-5 w-5 text-primary" />
              Product Categories
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Organize your products by category</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCategoryForm(!showCategoryForm)}
          >
            <Plus className="mr-1 h-4 w-4" /> New Category
          </Button>
        </div>

        {showCategoryForm && (
          <div className="bg-muted/40 rounded-xl p-4 mb-4 border border-dashed">
            <div className="grid gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Category name</label>
                <input
                  value={newCategory.name}
                  onChange={(e) =>
                    setNewCategory((current) => ({ ...current, name: e.target.value }))
                  }
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  placeholder="e.g., Business Essentials"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Slug</label>
                <input
                  value={newCategory.slug}
                  onChange={(e) =>
                    setNewCategory((current) => ({ ...current, slug: e.target.value }))
                  }
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  placeholder="business-essentials"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Tagline</label>
                <input
                  value={newCategory.tagline}
                  onChange={(e) =>
                    setNewCategory((current) => ({ ...current, tagline: e.target.value }))
                  }
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  placeholder="Short description"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Image URL</label>
                <input
                  value={newCategory.image}
                  onChange={(e) =>
                    setNewCategory((current) => ({ ...current, image: e.target.value }))
                  }
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={createCategory}
                  disabled={busy === "category"}
                  className="rounded-lg"
                >
                  Create Category
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowCategoryForm(false)}
                  className="rounded-lg"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-2">
          {catalog.map((category) => (
            <div
              key={category.slug}
              className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
            >
              <img
                src={category.image}
                alt={category.name}
                className="h-12 w-12 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="font-medium">{category.name}</div>
                <div className="text-xs text-muted-foreground">
                  {category.productCount} products
                </div>
              </div>
              <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">
                {category.slug}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Product Edit Modal */}
      {editingProduct && (
        <ProductEditModal
          product={editingProduct}
          mode={editMode}
          tab={modalTab}
          onTabChange={setModalTab}
          onProductChange={setEditingProduct}
          onClose={closeModal}
          onSave={saveProduct}
          isBusy={busy === "product"}
          catalog={catalog}
        />
      )}
    </div>
  );
}

function ProductEditModal({
  product,
  mode,
  tab,
  onTabChange,
  onProductChange,
  onClose,
  onSave,
  isBusy,
  catalog,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-background border-b p-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              {mode === "create" ? "Create Product" : `Edit: ${product.name}`}
            </h3>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Modal Tabs */}
        <div className="border-b flex bg-muted/50">
          {["basic", "media", "content", "advanced"].map((tabName) => (
            <button
              key={tabName}
              onClick={() => onTabChange(tabName)}
              className={`px-4 py-3 font-medium text-sm capitalize transition-colors ${
                tab === tabName
                  ? "border-b-2 border-primary text-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tabName}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {tab === "basic" && (
            <ModalTabBasic product={product} onChange={onProductChange} catalog={catalog} />
          )}
          {tab === "media" && <ModalTabMedia product={product} onChange={onProductChange} />}
          {tab === "content" && <ModalTabContent product={product} onChange={onProductChange} />}
          {tab === "advanced" && <ModalTabAdvanced product={product} onChange={onProductChange} />}
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-background border-t p-4 flex items-center justify-between">
          <Button variant="outline" onClick={onClose} className="rounded-lg">
            Cancel
          </Button>
          <Button onClick={onSave} disabled={isBusy} className="rounded-lg">
            <Save className="mr-2 h-4 w-4" /> {mode === "create" ? "Create" : "Save"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ModalTabBasic({ product, onChange, catalog }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Product name *</label>
          <input
            value={product.name}
            onChange={(e) => onChange({ ...product, name: e.target.value })}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Slug *</label>
          <input
            value={product.slug}
            onChange={(e) => onChange({ ...product, slug: e.target.value })}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">SKU *</label>
          <input
            value={product.sku}
            onChange={(e) => onChange({ ...product, sku: e.target.value })}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Category *</label>
          <select
            value={product.category}
            onChange={(e) => onChange({ ...product, category: e.target.value })}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          >
            {catalog.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Base Price *</label>
          <input
            type="number"
            min={0}
            step={1}
            value={product.basePrice}
            onChange={(e) => onChange({ ...product, basePrice: Number(e.target.value) })}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Badge</label>
          <input
            value={product.badge ?? ""}
            onChange={(e) => onChange({ ...product, badge: e.target.value })}
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
            placeholder="e.g., Best seller, New"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Quantity Options</label>
        <input
          value={joinCsv(product.quantityOptions.map(String))}
          onChange={(e) => onChange({ ...product, quantityOptions: toNumberList(e.target.value) })}
          className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
          placeholder="e.g., 100, 250, 500"
        />
      </div>
    </div>
  );
}

function ModalTabMedia({ product, onChange }) {
  const primaryImageInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const videoInputRef = useRef(null);

  const readFilesAsDataUrls = async (files) => {
    if (!files?.length) return [];

    return Promise.all(
      Array.from(files).map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ""));
            reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
            reader.readAsDataURL(file);
          }),
      ),
    );
  };

  const uploadImages = async (files, replacePrimary) => {
    const uploaded = await readFilesAsDataUrls(files);
    if (!uploaded.length) return;

    onChange({
      ...product,
      images: replacePrimary ? uploaded : [...product.images, ...uploaded],
      image: replacePrimary ? uploaded[0] : (product.images[0] ?? uploaded[0]),
    });
  };

  const uploadVideos = async (files) => {
    const uploaded = await readFilesAsDataUrls(files);
    if (!uploaded.length) return;

    onChange({
      ...product,
      videoUrls: [...(product.videoUrls ?? []), ...uploaded],
    });
  };

  return (
    <div className="space-y-5">
      <input
        ref={primaryImageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={async (event) => {
          await uploadImages(event.target.files, true);
          event.currentTarget.value = "";
        }}
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={async (event) => {
          await uploadImages(event.target.files, false);
          event.currentTarget.value = "";
        }}
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={async (event) => {
          await uploadVideos(event.target.files);
          event.currentTarget.value = "";
        }}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => primaryImageInputRef.current?.click()}
          className="justify-start rounded-xl"
        >
          <Upload className="mr-2 h-4 w-4" /> Upload Primary Image
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => galleryInputRef.current?.click()}
          className="justify-start rounded-xl"
        >
          <ImageIcon className="mr-2 h-4 w-4" /> Add Gallery Images
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => videoInputRef.current?.click()}
          className="justify-start rounded-xl"
        >
          <Film className="mr-2 h-4 w-4" /> Upload Videos
        </Button>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Image URLs / data URLs</label>
        <textarea
          rows={4}
          value={joinLines(product.images)}
          onChange={(e) => {
            const images = splitLines(e.target.value);
            onChange({ ...product, images, image: images[0] ?? product.image });
          }}
          className="w-full rounded-lg border bg-background p-3 text-sm"
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Video URLs / data URLs</label>
        <textarea
          rows={3}
          value={joinLines(product.videoUrls ?? [])}
          onChange={(e) => onChange({ ...product, videoUrls: splitLines(e.target.value) })}
          className="w-full rounded-lg border bg-background p-3 text-sm"
          placeholder="Upload a video or paste a video URL"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-muted/50 p-4">
          <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
            Primary image
          </div>
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-48 w-full rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              No image uploaded yet
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-muted/50 p-4">
          <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
            Gallery / media
          </div>
          <div className="grid grid-cols-2 gap-2">
            {product.images.slice(1, 5).map((image, index) => (
              <img
                key={`${image}-${index}`}
                src={image}
                alt={`${product.name} gallery ${index + 1}`}
                className="h-24 w-full rounded-lg object-cover"
              />
            ))}
            {(product.videoUrls ?? []).slice(0, 2).map((video, index) => (
              <div
                key={`${video}-${index}`}
                className="flex h-24 items-center justify-center rounded-lg border bg-background p-2 text-center text-xs text-muted-foreground"
              >
                Video uploaded
              </div>
            ))}
            {product.images.length <= 1 && (product.videoUrls?.length ?? 0) === 0 && (
              <div className="col-span-2 flex h-24 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                Use the buttons above to upload gallery images or videos
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ModalTabContent({ product, onChange }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          rows={4}
          value={product.description}
          onChange={(e) => onChange({ ...product, description: e.target.value })}
          className="w-full rounded-lg border bg-background p-3 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Artwork Hint</label>
        <textarea
          rows={4}
          value={product.artworkHint}
          onChange={(e) => onChange({ ...product, artworkHint: e.target.value })}
          className="w-full rounded-lg border bg-background p-3 text-sm"
        />
      </div>
      <label className="flex items-center gap-3 p-3 border rounded-lg">
        <input
          type="checkbox"
          checked={product.artworkRequired}
          onChange={(e) => onChange({ ...product, artworkRequired: e.target.checked })}
          className="h-4 w-4 accent-[var(--color-primary)]"
        />

        <span className="text-sm font-medium">Artwork required</span>
      </label>
    </div>
  );
}

function ModalTabAdvanced({ product, onChange }) {
  return (
    <div className="space-y-6">
      {/* Sizes & Finishes */}
      <div className="border-t pt-6">
        <h4 className="font-semibold mb-3 text-sm">Selection options</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Sizes</label>
            <input
              value={joinCsv(product.sizes)}
              onChange={(e) => onChange({ ...product, sizes: splitCsv(e.target.value) })}
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              placeholder="e.g., Small, Medium, Large"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Finishes</label>
            <input
              value={joinCsv(product.finishes)}
              onChange={(e) => onChange({ ...product, finishes: splitCsv(e.target.value) })}
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              placeholder="e.g., Matte, Glossy"
            />
          </div>
        </div>
      </div>

      {/* Turnarounds */}
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-sm">Turnarounds</h4>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...product,
                turnarounds: [...product.turnarounds, { label: "New", days: 5, multiplier: 1 }],
              })
            }
          >
            <Plus className="mr-1 h-3 w-3" /> Add
          </Button>
        </div>
        <div className="space-y-3">
          {product.turnarounds.map((turnaround, index) => (
            <div
              key={`${turnaround.label}-${index}`}
              className="grid gap-2 sm:grid-cols-[1fr_80px_80px_40px]"
            >
              <input
                value={turnaround.label}
                onChange={(e) =>
                  onChange({
                    ...product,
                    turnarounds: product.turnarounds.map((t, i) =>
                      i === index ? { ...t, label: e.target.value } : t,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Label"
              />

              <input
                type="number"
                min={1}
                value={turnaround.days}
                onChange={(e) =>
                  onChange({
                    ...product,
                    turnarounds: product.turnarounds.map((t, i) =>
                      i === index ? { ...t, days: Number(e.target.value) } : t,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Days"
              />

              <input
                type="number"
                min={0.1}
                step={0.05}
                value={turnaround.multiplier}
                onChange={(e) =>
                  onChange({
                    ...product,
                    turnarounds: product.turnarounds.map((t, i) =>
                      i === index ? { ...t, multiplier: Number(e.target.value) } : t,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Multiplier"
              />

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  onChange({
                    ...product,
                    turnarounds: product.turnarounds.filter((_, i) => i !== index),
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Swatches */}
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-sm">Swatches</h4>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...product,
                swatches: [...product.swatches, { name: "Color", hex: "#56B0E3" }],
              })
            }
          >
            <Plus className="mr-1 h-3 w-3" /> Add
          </Button>
        </div>
        <div className="space-y-2">
          {product.swatches.map((swatch, index) => (
            <div
              key={`${swatch.name}-${index}`}
              className="grid gap-2 sm:grid-cols-[1fr_120px_40px]"
            >
              <input
                value={swatch.name}
                onChange={(e) =>
                  onChange({
                    ...product,
                    swatches: product.swatches.map((s, i) =>
                      i === index ? { ...s, name: e.target.value } : s,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Name"
              />

              <input
                value={swatch.hex}
                onChange={(e) =>
                  onChange({
                    ...product,
                    swatches: product.swatches.map((s, i) =>
                      i === index ? { ...s, hex: e.target.value } : s,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="#56B0E3"
              />

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  onChange({
                    ...product,
                    swatches: product.swatches.filter((_, i) => i !== index),
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Variations */}
      <div className="border-t pt-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-sm">Variations</h4>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({
                ...product,
                variations: [
                  ...product.variations,
                  {
                    name: "Variant",
                    sku: `${product.sku}-V1`,
                    price: product.basePrice,
                    image: "",
                    active: true,
                  },
                ],
              })
            }
          >
            <Plus className="mr-1 h-3 w-3" /> Add
          </Button>
        </div>
        <div className="space-y-3">
          {product.variations.map((variation, index) => (
            <div
              key={`${variation.sku}-${index}`}
              className="grid gap-2 sm:grid-cols-[1fr_100px_100px_1fr_40px]"
            >
              <input
                value={variation.name}
                onChange={(e) =>
                  onChange({
                    ...product,
                    variations: product.variations.map((v, i) =>
                      i === index ? { ...v, name: e.target.value } : v,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Name"
              />

              <input
                value={variation.sku}
                onChange={(e) =>
                  onChange({
                    ...product,
                    variations: product.variations.map((v, i) =>
                      i === index ? { ...v, sku: e.target.value } : v,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="SKU"
              />

              <input
                type="number"
                min={0}
                value={variation.price}
                onChange={(e) =>
                  onChange({
                    ...product,
                    variations: product.variations.map((v, i) =>
                      i === index ? { ...v, price: Number(e.target.value) } : v,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Price"
              />

              <input
                value={variation.image ?? ""}
                onChange={(e) =>
                  onChange({
                    ...product,
                    variations: product.variations.map((v, i) =>
                      i === index ? { ...v, image: e.target.value } : v,
                    ),
                  })
                }
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                placeholder="Image URL"
              />

              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  onChange({
                    ...product,
                    variations: product.variations.filter((_, i) => i !== index),
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
