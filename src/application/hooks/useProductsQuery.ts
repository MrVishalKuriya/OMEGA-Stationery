import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Product, StockStatus } from '@/types/store';
import { INITIAL_PRODUCTS } from '@/data/products';
import { fetchSupabaseProducts } from '@/lib/supabase';
import {
  fetchLiveProducts,
  createProductInDb,
  updateProductInDb,
  updateProductPriceInDb,
  updateProductStockInDb,
  deleteProductFromDb,
  resolveImageUrl,
} from '@/services/api';

import {
  PRODUCTS_QUERY_KEY,
  PRODUCTS_STORAGE_KEY,
  useProductCacheInvalidation,
} from './useProductCacheInvalidation';

const STORAGE_KEY = PRODUCTS_STORAGE_KEY;

function getCategoryFallbackImage(item: Partial<Product>): string {
  const text = `${item.name || ''} ${item.category || ''} ${item.quire || ''}`.toLowerCase();
  if (text.includes('q2') || text.includes('192')) {
    return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/37ac45ed9010-omega-hardcover-counter-book-q2-192-pages-1200.webp';
  }
  if (text.includes('q4') || text.includes('384')) {
    return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/14f77c72dcb5-omega-hardcover-counter-book-q4-384-pages-1200.webp';
  }
  if (text.includes('counter') || text.includes('q3') || text.includes('288')) {
    return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/437db75f2971-omega-hardcover-counter-book-q3-288-pages-1200.webp';
  }
  if (text.includes('bahasha') || text.includes('envelope')) {
    return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/1d9c1a54b6db-omega-heavy-kraft-bahasha-envelopes-a4-pack-of-50-800.webp';
  }
  if (text.includes('exercise')) {
    return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/1aba3bfbaffc-omega-exercise-book-200-pages-single-line-sl-1200.webp';
  }
  if (text.includes('register') || text.includes('attendance') || text.includes('visitor')) {
    return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/f2a357f122da-omega-security-gate-visitors-register-executive-foil-1200.webp';
  }
  return 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/437db75f2971-omega-hardcover-counter-book-q3-288-pages-1200.webp';
}

function normalizeLiveImage(liveImage: any, fallbackImage: any): any {
  const rawStr = typeof liveImage === 'string' ? liveImage : liveImage?.src || '';
  if (!rawStr) return fallbackImage;
  if (rawStr.includes('/uploads/')) {
    return resolveImageUrl(liveImage);
  }
  return liveImage;
}

function normalizeProductRecord(product: Product): Product {
  return {
    ...product,
    image: resolveImageUrl(product.image),
    gallery: Array.isArray(product.gallery)
      ? product.gallery.map((g) => resolveImageUrl(g))
      : product.gallery,
  };
}

function canonicalizeProducts(liveList: Product[]): Product[] {
  if (!Array.isArray(liveList) || liveList.length === 0) {
    return INITIAL_PRODUCTS;
  }

  const canonicalById = new Map<string, Product>();
  for (const canonical of INITIAL_PRODUCTS) {
    canonicalById.set(canonical.id, canonical);
  }

  const seenIds = new Set<string>();
  const merged: Product[] = [];

  for (const live of liveList) {
    if (!live || !live.id || seenIds.has(live.id)) continue;
    seenIds.add(live.id);

    const normalizedGallery = Array.isArray(live.gallery)
      ? live.gallery.map((g) => resolveImageUrl(g))
      : undefined;

    const canonical = canonicalById.get(live.id);
    if (canonical) {
      merged.push({
        ...canonical,
        ...live,
        price: Number(live.price ?? canonical.price),
        discountPrice:
          live.discountPrice !== undefined && live.discountPrice !== null
            ? Number(live.discountPrice)
            : undefined,
        wholesalePrice:
          live.wholesalePrice !== undefined && live.wholesalePrice !== null
            ? Number(live.wholesalePrice)
            : canonical.wholesalePrice,
        stockStatus: live.stockStatus || canonical.stockStatus,
        stockQuantity:
          live.stockQuantity !== undefined && live.stockQuantity !== null
            ? Number(live.stockQuantity)
            : canonical.stockQuantity,
        image: normalizeLiveImage(live.image, canonical.image),
        gallery: normalizedGallery ?? canonical.gallery,
      });
    } else {
      merged.push({
        ...live,
        price: Number(live.price || 0),
        discountPrice:
          live.discountPrice !== undefined && live.discountPrice !== null
            ? Number(live.discountPrice)
            : undefined,
        image: normalizeLiveImage(live.image, getCategoryFallbackImage(live)),
        gallery: normalizedGallery,
      });
    }
  }

  return merged.length > 0 ? merged : INITIAL_PRODUCTS;
}

function getInitialProducts(): Product[] {
  try {
    localStorage.removeItem('omega_products_v2');
    localStorage.removeItem('omega_products_v3');
    localStorage.removeItem('omega_products_v4');
    localStorage.removeItem('omega_products_v5');
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return canonicalizeProducts(parsed);
      }
    }
  } catch {}
  return INITIAL_PRODUCTS;
}

function persistProductsToStorage(list: Product[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function mapSupabaseRecordToProduct(row: any): Product {
  const meta = row.metadata || {};
  const images: string[] = Array.isArray(row.images) ? row.images : [];
  const primaryImage = images[0] || '';
  const stockMap: Record<string, StockStatus> = {
    in_stock: 'In Stock',
    low: 'Low Stock',
    out: 'Out of Stock',
  };
  const retailPrice = Number(row.retail_price_tzs ?? row.wholesale_price_tzs ?? 0);
  const wholesalePrice = Number(row.wholesale_price_tzs ?? retailPrice);
  const discountPrice =
    meta.discountPrice !== undefined && meta.discountPrice !== null
      ? Number(meta.discountPrice)
      : undefined;

  return {
    id: row.slug || row.id,
    sku: row.code || row.slug || row.id,
    name: row.name_en || '',
    nameSw: row.name_sw || undefined,
    subtitle: meta.subtitle || undefined,
    category: meta.categoryOriginal || 'Counter Books',
    price: retailPrice,
    discountPrice,
    wholesalePrice,
    stockStatus: stockMap[row.stock_status] || 'In Stock',
    stockQuantity: typeof row.stock_quantity === 'number' ? row.stock_quantity : 100,
    featured: Boolean(row.is_featured),
    badge: meta.badge || undefined,
    quire: meta.quire || undefined,
    pageCount: meta.pageCount || row.quires_pages || undefined,
    paperType: row.paper_type || undefined,
    binding: row.binding || undefined,
    packaging: row.packaging || undefined,
    dispatchTime: row.dispatch_time || undefined,
    barcode: row.barcode || undefined,
    rating: typeof row.rating === 'number' ? row.rating : 4.8,
    reviewCount: typeof row.review_count === 'number' ? row.review_count : 0,
    freeDelivery: meta.freeDelivery !== false,
    description: row.description_en || '',
    descriptionSw: row.description_sw || undefined,
    image: primaryImage,
    gallery: images.length > 0 ? images : undefined,
    specifications: Array.isArray(row.specifications) ? row.specifications : undefined,
    colorOptions: Array.isArray(row.color_options) ? row.color_options : undefined,
    isDemoData: false,
  };
}

export const useProductsQuery = () => {
  const queryClient = useQueryClient();
  const { invalidateAndRefetchProducts } = useProductCacheInvalidation();

  const query = useQuery<Product[]>({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: async () => {
      // 1. Fast Always-On Supabase Fetch (~50-150ms, zero cold-start)
      const supaRows = await fetchSupabaseProducts();
      if (supaRows && supaRows.length > 0) {
        const mapped = supaRows.map(mapSupabaseRecordToProduct);
        const canonicalized = canonicalizeProducts(mapped);
        persistProductsToStorage(canonicalized);
        return canonicalized;
      }

      // 2. Optional Fallback to Render/Mongo Backend if Supabase returned empty
      const res = await fetchLiveProducts({ forceRefresh: false, retries: 0 });
      if (res && res.length > 0) {
        const canonicalized = canonicalizeProducts(res);
        persistProductsToStorage(canonicalized);
        return canonicalized;
      }
      return getInitialProducts();
    },
    initialData: () => {
      const cached = getInitialProducts();
      return cached.length > 0 ? cached : undefined;
    },
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 30,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });

  // Optimistic Product Create Mutation
  const createProductMutation = useMutation({
    mutationFn: async (product: Product) => {
      const res = await createProductInDb(product);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to create product in database');
      }
      return { res, product };
    },
    onMutate: async (newProduct) => {
      await queryClient.cancelQueries({ queryKey: PRODUCTS_QUERY_KEY });
      const previousProducts = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];
      const normalized = normalizeProductRecord(newProduct);

      const next = [normalized, ...previousProducts.filter((p) => p.id !== normalized.id)];
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);

      return { previousProducts };
    },
    onSuccess: ({ res, product }) => {
      const authoritative = normalizeProductRecord({
        ...product,
        ...(res?.data || {}),
      });
      const current = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];
      const next = [authoritative, ...current.filter((p) => p.id !== authoritative.id)];
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);
    },
    onError: (_err, _newProduct, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(PRODUCTS_QUERY_KEY, context.previousProducts);
        persistProductsToStorage(context.previousProducts);
      }
    },
  });

  // Optimistic Product Update Mutation (PUT /api/products/:id)
  const updateProductMutation = useMutation({
    mutationFn: async (product: Product) => {
      const res = await updateProductInDb(product.id, product);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to update product in database');
      }
      return { res, product };
    },
    onMutate: async (updatedProduct) => {
      await queryClient.cancelQueries({ queryKey: PRODUCTS_QUERY_KEY });
      const previousProducts = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];
      const normalizedUpdated = normalizeProductRecord(updatedProduct);

      // Optimistically update cache immediately (upsert if missing)
      const exists = previousProducts.some((p) => p.id === normalizedUpdated.id);
      const next = exists
        ? previousProducts.map((p) => (p.id === normalizedUpdated.id ? normalizedUpdated : p))
        : [normalizedUpdated, ...previousProducts];

      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);

      return { previousProducts };
    },
    onSuccess: ({ res, product }) => {
      // Merge authoritative DB document with submitted fields so UI immediately reflects confirmed state
      const serverDoc = res?.data;
      const merged: Product = normalizeProductRecord({
        ...product,
        ...(serverDoc || {}),
        discountPrice:
          product.discountPrice === undefined
            ? undefined
            : Number(serverDoc?.discountPrice ?? product.discountPrice),
      });
      const current = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];
      const exists = current.some((p) => p.id === merged.id);
      const next = exists
        ? current.map((p) => (p.id === merged.id ? merged : p))
        : [merged, ...current];
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);
    },
    onError: (_err, _newProduct, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(PRODUCTS_QUERY_KEY, context.previousProducts);
        persistProductsToStorage(context.previousProducts);
      }
    },
  });

  // Optimistic Stock Update Mutation (PATCH /api/products/:id/stock)
  const updateStockMutation = useMutation({
    mutationFn: async ({
      id,
      stockStatus,
      stockQuantity,
    }: {
      id: string;
      stockStatus: StockStatus;
      stockQuantity?: number;
    }) => {
      const res = await updateProductStockInDb(id, stockStatus, stockQuantity);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to update stock status in database');
      }
      return { res, id, stockStatus, stockQuantity };
    },
    onMutate: async ({ id, stockStatus, stockQuantity }) => {
      await queryClient.cancelQueries({ queryKey: PRODUCTS_QUERY_KEY });
      const previousProducts = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];

      const next = previousProducts.map((p) =>
        p.id === id
          ? {
              ...p,
              stockStatus,
              ...(stockQuantity !== undefined ? { stockQuantity } : {}),
            }
          : p
      );
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);

      return { previousProducts };
    },
    onSuccess: ({ res, id, stockStatus, stockQuantity }) => {
      const current = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];
      const next = current.map((p) =>
        p.id === id
          ? normalizeProductRecord({
              ...p,
              ...(res?.data || {}),
              stockStatus: (res?.data?.stockStatus as StockStatus) || stockStatus,
              ...(stockQuantity !== undefined
                ? { stockQuantity: res?.data?.stockQuantity ?? stockQuantity }
                : {}),
            })
          : p
      );
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);
    },
    onError: (_err, _vars, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(PRODUCTS_QUERY_KEY, context.previousProducts);
        persistProductsToStorage(context.previousProducts);
      }
    },
  });

  // Optimistic Price Update Mutation (PATCH /api/products/:id/price)
  const updatePriceMutation = useMutation({
    mutationFn: async ({
      id,
      price,
      discountPrice,
      wholesalePrice,
    }: {
      id: string;
      price: number;
      discountPrice?: number;
      wholesalePrice?: number;
    }) => {
      const res = await updateProductPriceInDb(id, price, discountPrice, wholesalePrice);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to update product price in database');
      }
      return { res, id, price, discountPrice, wholesalePrice };
    },
    onMutate: async ({ id, price, discountPrice, wholesalePrice }) => {
      await queryClient.cancelQueries({ queryKey: PRODUCTS_QUERY_KEY });
      const previousProducts = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];

      const next = previousProducts.map((p) =>
        p.id === id
          ? {
              ...p,
              price,
              discountPrice,
              ...(wholesalePrice !== undefined ? { wholesalePrice } : {}),
            }
          : p
      );
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);

      return { previousProducts };
    },
    onSuccess: ({ res, id, price, discountPrice, wholesalePrice }) => {
      const current = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];
      const next = current.map((p) =>
        p.id === id
          ? normalizeProductRecord({
              ...p,
              ...(res?.data || {}),
              price: res?.data?.price ?? price,
              discountPrice:
                discountPrice === undefined
                  ? undefined
                  : (res?.data?.discountPrice ?? discountPrice),
              ...(wholesalePrice !== undefined
                ? { wholesalePrice: res?.data?.wholesalePrice ?? wholesalePrice }
                : {}),
            })
          : p
      );
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);
    },
    onError: (_err, _vars, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(PRODUCTS_QUERY_KEY, context.previousProducts);
        persistProductsToStorage(context.previousProducts);
      }
    },
  });

  // Optimistic Delete Mutation (DELETE /api/products/:id)
  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteProductFromDb(id);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to delete product from database');
      }
      return res;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: PRODUCTS_QUERY_KEY });
      const previousProducts = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY) || [];

      const next = previousProducts.filter((p) => p.id !== id);
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, next);
      persistProductsToStorage(next);

      return { previousProducts };
    },
    onError: (_err, _id, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(PRODUCTS_QUERY_KEY, context.previousProducts);
        persistProductsToStorage(context.previousProducts);
      }
    },
  });

  return {
    products: query.data || INITIAL_PRODUCTS,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    invalidateAndRefetchProducts,
    createProduct: createProductMutation.mutateAsync,
    updateProduct: updateProductMutation.mutateAsync,
    updateStock: updateStockMutation.mutateAsync,
    updatePrice: updatePriceMutation.mutateAsync,
    deleteProduct: deleteProductMutation.mutateAsync,
  };
};
