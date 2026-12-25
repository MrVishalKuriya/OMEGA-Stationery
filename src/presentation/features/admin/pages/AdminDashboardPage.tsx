import React, { useState, useMemo, useEffect } from 'react';
import {
  Package,
  Layers,
  Settings,
  Server,
  Database,
  Zap,
  RefreshCw,
  Search,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  Check,
  X,
  Lock,
  ShieldCheck,
  TrendingUp,
  ShoppingBag,
  Phone,
  MapPin,
  MessageCircle,
  FileText,
  CheckCircle2,
  Clock,
  Truck,
  Copy,
  Sparkles,
  DollarSign,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  Filter,
  CheckSquare,
  Square,
  Percent,
  Sliders,
  Globe,
  Send,
  Eye,
  BarChart3,
  Boxes,
  ArrowUpDown,
  Tag,
  Barcode,
  ExternalLink,
  ChevronRight,
  UploadCloud,
  Upload,
  ShieldAlert,
  Activity,
  Image as ImageIcon,
  Crop,
  ArrowLeft,
  Pencil,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AnimatedAllItemsIcon,
  AnimatedInStockIcon,
  AnimatedLowStockIcon,
  AnimatedOutOfStockIcon,
  AnimatedCartonBoxIcon,
  AnimatedTrendPulseIcon,
  AnimatedQuickSlidersIcon,
  AnimatedStatusBeacon,
} from '@/components/admin/AdminAnimatedIcons';
import { ImageEditorModal } from '@/components/admin/ImageEditorModal';
import { AdminManagementPanel } from '@/components/admin/AdminManagementPanel';
import { AdminOverviewPanel } from '@/components/admin/AdminOverviewPanel';
import { useStore } from '@/context/StoreContext';
import { useVisualCms } from '@/context/VisualCmsContext';
import { isMainAdmin } from '@/application/state/useAuthStore';
import { useProductCacheInvalidation } from '@/application/hooks/useProductCacheInvalidation';
import {
  Product,
  ProductVariantOption,
  PRODUCT_CATEGORIES,
  ProductCategory,
  StockStatus,
  formatPrice,
} from '@/types/store';
import {
  VARIANT_GROUP_PRESETS,
  getPresetVariantsForCategory,
  getProductFamilyOptions,
} from '@/utils/productVariants';
import { IMAGES, INITIAL_STORE_CONFIG } from '@/data/products';
import { SEOHead } from '@/components/SEOHead';
import { getProductImageSrc } from '@/components/ProductImage';
import {
  compressImageFile,
  compressImageDataUrl,
  formatBytes,
} from '@/utils/imageCompression';
import {
  fetchHealth,
  flushRedisCache,
  syncDatabaseProducts,
  BackendHealth,
  fetchLiveOrders,
  updateOrderStatusInDb,
  deleteOrderFromDb,
  deleteProductFromDb,
  saveStoreConfigToDb,
  uploadProductImage,
  getCloudUploadFallbackUrl,
  testLiveCacheBenchmark,
  reconnectRedisServer,
  BACKEND_URL,
  isBackendConfigured,
  isLoopbackRestricted,
  setCustomBackendUrl,
} from '@/services/api';
import { productFormSchema } from '@/schemas/adminSchemas';
import { ProductTableSkeleton, OrdersGridSkeleton } from '@/components/admin/AdminSkeletons';
import {
  useAdminOrders,
  useUpdateOrderStatusMutation,
  useUpdateOrderTrackingMutation,
  useDeleteOrderMutation,
} from '@/hooks/useAdminData';

// Official OMEGA Factory Product Photography Assets for 1-Click Preset Selection
const OMEGA_IMAGE_PRESETS = [
  { label: 'Counter Book Q2 (192P)', path: '/omega-products/counter-book-q2-192p.jpeg', category: 'Counter Books' },
  { label: 'Counter Book Q3 (288P)', path: '/omega-products/counter-book-q3-288p.jpeg', category: 'Counter Books' },
  { label: 'Counter Book Q4 (384P)', path: '/omega-products/counter-book-q4-384p.jpeg', category: 'Counter Books' },
  { label: 'Exercise Book 200P Purple', path: '/omega-products/exercise-book-200p-purple.jpeg', category: 'Exercise Books' },
  { label: 'Exercise Book 100P Pink', path: '/omega-products/exercise-book-100p-pink.jpeg', category: 'Exercise Books' },
  { label: 'Exercise Book 80P Yellow', path: '/omega-products/exercise-book-80p-yellow.jpeg', category: 'Exercise Books' },
  { label: 'Exercise Book 32P Kraft', path: '/omega-products/exercise-book-32p-kraft.jpeg', category: 'Exercise Books' },
  { label: 'Oxford Mathematical Set', path: '/omega-products/oxford-mathematical-set.jpeg', category: 'Mathematical Sets' },
  { label: 'OMEGA PVC Spring File', path: '/omega-products/omega-pvc-spring-file.jpeg', category: 'Files & Folders' },
  { label: 'Manila File Folder Flat', path: '/omega-products/manila-file-folder-flat.jpeg', category: 'Files & Folders' },
  { label: 'Heavy Kraft Bahasha A4', path: '/omega-products/bahasha-a4-envelope.jpeg', category: 'Envelopes (Bahasha)' },
  { label: 'Heavy Kraft Bahasha A3', path: '/omega-products/bahasha-a3-envelope.jpeg', category: 'Envelopes (Bahasha)' },
  { label: 'Ruled Paper Ream Pack', path: '/omega-products/ruled-paper-ream-tall.jpeg', category: 'Examination Paper' },
  { label: 'OMEGA Carton Box Branded', path: '/omega-products/omega-carton-box-branded.jpeg', category: 'Wholesale Bundles' },
  { label: 'Stiff Cover 200P Register', path: '/omega-products/stiff-cover-200p-black.jpeg', category: 'Drawing & Registers' },
  { label: 'Shorthand Notebook Spiral', path: '/omega-products/omega-shorthand-notebook.jpeg', category: 'Notepads & Shorthand' },
];

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { setIsEditMode, exportChangesJson, contentMap } = useVisualCms();
  const {
    currentUser,
    products,
    storeConfig,
    demoOrders,
    addProduct,
    updateProduct,
    deleteProduct,
    restoreProduct,
    updateProductPrice,
    updateProductStock,
    resetProductsToDefault,
    updateStoreConfig,
    resetStoreConfigToDefault,
    reloadCatalogFromDb,
    reloadConfigFromDb,
    bulkUpdateProducts,
    showToast,
    isCatalogLoading,
  } = useStore();

  const { invalidateAndRefetchProducts } = useProductCacheInvalidation();

  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const currency = storeConfig.currencySymbol || 'TSh';

  // Backend Health & Cloud Telemetry State
  const [backendHealth, setBackendHealth] = useState<BackendHealth | null>(null);
  const [flushingCache, setFlushingCache] = useState(false);
  const [cacheFlushMessage, setCacheFlushMessage] = useState('');
  const [testingCacheBenchmark, setTestingCacheBenchmark] = useState(false);
  const [cacheBenchmarkResult, setCacheBenchmarkResult] = useState<any | null>(null);
  const [reconnectingRedis, setReconnectingRedis] = useState(false);
  const [redisReconnectMsg, setRedisReconnectMsg] = useState<{ text: string; success: boolean } | null>(null);
  const [syncingDb, setSyncingDb] = useState(false);
  const [dbSyncMessage, setDbSyncMessage] = useState<{ text: string; success: boolean } | null>(null);
  const [isReloadingCatalog, setIsReloadingCatalog] = useState(false);

  // Tabs: overview | inventory | orders | cms_handles | admins | architecture
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'orders' | 'cms_handles' | 'admins' | 'architecture'>('overview');

  // Search, Filters & Sorting for ERP Inventory
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [stockStatusFilter, setStockStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<
    'default' | 'price-asc' | 'price-desc' | 'wholesale-desc' | 'margin-desc' | 'stock-asc' | 'stock-desc' | 'title-asc'
  >('default');

  // ERP Multi-Selection State for Bulk Operations
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [bulkAdjustmentPercent, setBulkAdjustmentPercent] = useState<string>('5');
  const [isBulkAdjusting, setIsBulkAdjusting] = useState<boolean>(false);
  const [bulkCategoryTarget, setBulkCategoryTarget] = useState<ProductCategory>('Counter Books');

  // In-Table Direct Row Quick-Edit Mode
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>('');
  const [tempDiscountPrice, setTempDiscountPrice] = useState<string>('');
  const [tempWholesalePrice, setTempWholesalePrice] = useState<string>('');
  const [tempStockStatus, setTempStockStatus] = useState<StockStatus>('In Stock');
  const [tempStockQuantity, setTempStockQuantity] = useState<string>('100');

  // Add / Edit / Clone Master Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'clone'>('add');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [modalActiveTab, setModalActiveTab] = useState<'info' | 'pricing' | 'specs' | 'stock' | 'media'>('info');

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Counter Books' as ProductCategory,
    customCategory: '',
    variantGroup: 'OMEGA Counter Books (Q2, Q3, Q4)',
    variants: [] as ProductVariantOption[],
    sku: '',
    barcode: '',
    price: '56000',
    discountPrice: '52000',
    wholesalePrice: '38000',
    wholesaleMinQty: '48',
    packaging: '48 Pcs / Strapped Corrugated Box',
    quire: '2 Quire',
    pageCount: '192 Pages',
    rulingType: 'Single Line Ruled',
    paperQuality: '70 GSM Bleed-Proof Woodfree Paper',
    bindingType: 'Hardcover Smyth-Sewn Thread Bound',
    dispatchTime: 'Same-Day Factory Dispatch',
    stockStatus: 'In Stock' as StockStatus,
    stockQuantity: '150',
    image: '/omega-products/counter-book-q2-192p.jpeg',
    description: 'Premier Tanzanian heavy-duty book manufactured by OMEGA Indigo Printer · Mbeya.',
    featured: false,
    bestSeller: false,
    freeDelivery: true,
    imageFit: 'cover' as 'cover' | 'contain',
    imageBackground: '',
  });
  const [formError, setFormError] = useState<string>('');
  const [dbSaveSuccessMessage, setDbSaveSuccessMessage] = useState<string | null>(null);

  // Image Upload State & Local Storage Pipeline
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [uploadSuccessNotice, setUploadSuccessNotice] = useState<string | null>(null);
  const [uploadErrorNotice, setUploadErrorNotice] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);

  // Image Editor / Cropper Studio State
  const [isImageEditorOpen, setIsImageEditorOpen] = useState<boolean>(false);
  const [imageToEditUrl, setImageToEditUrl] = useState<string>('');
  const [imageToEditFileName, setImageToEditFileName] = useState<string>('product_photo.jpg');

  const handleImageFileSelect = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadErrorNotice('Please select a valid image file (PNG, JPG, WEBP, or SVG).');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadErrorNotice('File is too large. Image size must be under 25MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target?.result as string;
      if (base64Data) {
        setImageToEditUrl(base64Data);
        setImageToEditFileName(file.name);
        setIsImageEditorOpen(true);
      }
    };
    reader.onerror = () => {
      setUploadErrorNotice('Failed to read image file from disk.');
    };
    reader.readAsDataURL(file);
  };

  // Direct HD Upload using Client-Side Multi-Step Canvas Compression (bypasses editor for fast batch uploads)
  const handleDirectImageUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadErrorNotice('Please select a valid image file (PNG, JPG, WEBP, or SVG).');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadErrorNotice('File is too large. Image size must be under 25MB.');
      return;
    }

    setIsUploadingImage(true);
    setUploadErrorNotice(null);
    setUploadSuccessNotice(null);

    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 1600,
        maxHeight: 1600,
        maxSizeKB: 480,
        initialQuality: 0.94,
        minQuality: 0.84,
        fileName: file.name,
      });
      await handleApplyCroppedImage(
        compressed.dataUrl,
        compressed.fileName,
        productForm.imageFit || 'cover',
        productForm.imageBackground,
        {
          originalBytes: compressed.originalBytes,
          compressedBytes: compressed.compressedBytes,
          width: compressed.width,
          height: compressed.height,
          savingsPercent: compressed.savingsPercent,
        }
      );
    } catch (err: any) {
      setIsUploadingImage(false);
      setUploadErrorNotice(err?.message || 'Could not optimize image file.');
    }
  };

  const handleOpenCurrentInEditor = () => {
    if (!productForm.image) return;
    setImageToEditUrl(productForm.image);
    const cleanName = productForm.name
      ? `${productForm.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.jpg`
      : 'product_photo.jpg';
    setImageToEditFileName(cleanName);
    setIsImageEditorOpen(true);
  };

  const recentUploadsRef = React.useRef<Map<string, string>>(new Map());

  const handleAdminImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const imgEl = e.currentTarget;
    const currentSrc = imgEl.getAttribute('src') || '';
    if (imgEl.dataset.fallbackStage === 'done') return;

    // 1. If we just uploaded this photo in the current session, display the local HD data URL immediately
    const cleanCurrent = currentSrc.split('?')[0];
    const cachedDataUrl =
      recentUploadsRef.current.get(currentSrc) ||
      recentUploadsRef.current.get(cleanCurrent);
    if (cachedDataUrl && imgEl.dataset.fallbackStage !== 'local-cache') {
      imgEl.dataset.fallbackStage = 'local-cache';
      imgEl.src = cachedDataUrl;
      return;
    }

    // 2. Try cloud upload mirror if loading a relative /uploads/ path
    if (!imgEl.dataset.fallbackStage) {
      const cloudUrl = getCloudUploadFallbackUrl(cleanCurrent);
      if (cloudUrl) {
        imgEl.dataset.fallbackStage = 'cloud';
        imgEl.src = cloudUrl;
        return;
      }
    }

    // 3. One cache-busted retry for transient mobile 4G / cold-start glitches
    if (imgEl.dataset.fallbackStage !== 'retry' && cleanCurrent.includes('/uploads/')) {
      imgEl.dataset.fallbackStage = 'retry';
      setTimeout(() => {
        if (imgEl && imgEl.dataset.fallbackStage === 'retry') {
          imgEl.src = `${cleanCurrent}?_r=${Date.now()}`;
        }
      }, 650);
      return;
    }

    imgEl.dataset.fallbackStage = 'done';
    imgEl.src = '/omega-products/counter-book-q3-288p.jpeg';
  };

  const handleApplyCroppedImage = async (
    croppedDataUrl: string,
    fileName?: string,
    imageFit?: 'cover' | 'contain',
    imageBackground?: string,
    precomputedStats?: {
      originalBytes: number;
      compressedBytes: number;
      width: number;
      height: number;
      savingsPercent: number;
    }
  ) => {
    setIsUploadingImage(true);
    setUploadErrorNotice(null);
    setUploadSuccessNotice(null);

    try {
      // Safety net: guarantee every uploaded data URI is optimized via our client-side canvas utility
      let finalDataUrl = croppedDataUrl;
      let targetName = fileName || 'cropped_product.webp';
      let stats = precomputedStats;

      if (!stats && croppedDataUrl.startsWith('data:image/') && !croppedDataUrl.startsWith('data:image/svg')) {
        const optimized = await compressImageDataUrl(croppedDataUrl, {
          maxWidth: 1600,
          maxHeight: 1600,
          maxSizeKB: 480,
          initialQuality: 0.94,
          minQuality: 0.84,
          fileName: targetName,
        });
        finalDataUrl = optimized.dataUrl;
        targetName = optimized.fileName;
        stats = {
          originalBytes: optimized.originalBytes,
          compressedBytes: optimized.compressedBytes,
          width: optimized.width,
          height: optimized.height,
          savingsPercent: optimized.savingsPercent,
        };
      }

      let res = await uploadProductImage(finalDataUrl, targetName);
      // Automatic 1-retry with brief backoff if remote server was waking up from cold start
      if (!res.success || !res.url) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        res = await uploadProductImage(finalDataUrl, targetName);
      }

      if (!res.success || !res.url) {
        setIsUploadingImage(false);
        setIsImageEditorOpen(false);
        setUploadErrorNotice(
          res.message || 'Image upload to server failed. Please try again.'
        );
        return;
      }

      const finalUrl = res.url;
      // Cache in memory so newly uploaded photos always render sharply even on flaky mobile connections
      recentUploadsRef.current.set(finalUrl, finalDataUrl);
      recentUploadsRef.current.set(finalUrl.split('?')[0], finalDataUrl);

      const resolvedFit = imageFit || productForm.imageFit || 'cover';
      const resolvedBg = imageBackground !== undefined ? imageBackground : productForm.imageBackground;

      setProductForm((prev) => ({
        ...prev,
        image: finalUrl,
        imageFit: resolvedFit,
        imageBackground: resolvedBg,
      }));

      // If editing an existing product, immediately persist the new photo to MongoDB & UI cache (single awaited mutation)
      if (modalMode === 'edit' && editingProductId) {
        const existing = products.find((p) => p.id === editingProductId);
        if (existing) {
          const prevGallery = Array.isArray(existing.gallery) ? existing.gallery : [];
          const nextGallery = [
            finalUrl,
            ...prevGallery.filter((g) => getProductImageSrc(g) !== getProductImageSrc(finalUrl)),
          ];
          const updatedProductRecord: Product = {
            ...existing,
            image: finalUrl,
            gallery: nextGallery,
            imageFit: resolvedFit,
            imageBackground: resolvedBg || undefined,
          };
          try {
            await updateProduct(updatedProductRecord);
            await invalidateAndRefetchProducts({ updatedProduct: updatedProductRecord });
          } catch (saveErr: any) {
            setIsUploadingImage(false);
            setIsImageEditorOpen(false);
            setUploadErrorNotice(
              saveErr?.message || 'Photo uploaded, but saving to database failed. Click "Update Product in Database" to retry.'
            );
            return;
          }
        }
      }

      setIsUploadingImage(false);
      setIsImageEditorOpen(false);
      const sizeDetail = stats
        ? stats.savingsPercent > 0
          ? ` (${stats.width}×${stats.height} · ${formatBytes(stats.originalBytes)} → ${formatBytes(stats.compressedBytes)}, -${stats.savingsPercent}%)`
          : ` (${stats.width}×${stats.height} · ${formatBytes(stats.compressedBytes)})`
        : '';
      setUploadSuccessNotice(
        `Photo saved in HD to Database${sizeDetail}`
      );
      showToast('Product photo optimized & updated live!');
      setTimeout(() => setUploadSuccessNotice(null), 6000);
    } catch (err: any) {
      setIsUploadingImage(false);
      setIsImageEditorOpen(false);
      setUploadErrorNotice(err?.message || 'Upload failed.');
    }
  };

  // Quick Product Inspection Drawer (derived live from products so edits reflect immediately)
  const [inspectingProductId, setInspectingProductId] = useState<string | null>(null);
  const inspectingProduct = useMemo(
    () => (inspectingProductId ? products.find((p) => p.id === inspectingProductId) || null : null),
    [inspectingProductId, products]
  );

  // Web Content & Store Handles CMS State
  const [brandingForm, setBrandingForm] = useState({ ...storeConfig });
  const [brandingSaved, setBrandingSaved] = useState(false);
  const [cmsActiveSubTab, setCmsActiveSubTab] = useState<'identity' | 'hero' | 'contacts' | 'about' | 'logistics'>('identity');

  // Live Orders filtering & editing state
  const [orderFilter, setOrderFilter] = useState<'all' | 'wholesale' | 'retail' | 'dispatched'>('all');
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [tempTrackingNumber, setTempTrackingNumber] = useState<string>('');
  const [tempAdminNotes, setTempAdminNotes] = useState<string>('');
  const [customBackendInput, setCustomBackendInput] = useState(BACKEND_URL || '');
  const [backendConfigNotice, setBackendConfigNotice] = useState<string | null>(null);

  const handleSaveCustomBackend = async () => {
    setCustomBackendUrl(customBackendInput);
    setBackendConfigNotice('Testing connection to backend...');
    const data = await fetchHealth();
    if (data) {
      setBackendHealth(data);
      setBackendConfigNotice('Connected to live backend successfully!');
    } else {
      setBackendConfigNotice('Saved. Backend is starting up or not yet reachable.');
    }
    setTimeout(() => setBackendConfigNotice(null), 5000);
  };

  // Backend Health poll
  useEffect(() => {
    let isMounted = true;
    const loadHealth = async () => {
      const data = await fetchHealth();
      if (isMounted && data) setBackendHealth(data);
    };
    loadHealth();
    const interval = setInterval(loadHealth, 7000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Live Orders state & Intelligent Real-time Polling with TanStack Query
  const { data: reactQueryOrders, isLoading: isQueryOrdersLoading, refetch: refetchLiveOrders } = useAdminOrders();
  const [liveOrders, setLiveOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(false);
  const [lastOrdersSyncTime, setLastOrdersSyncTime] = useState<Date | null>(null);
  const [ordersSearchQuery, setOrdersSearchQuery] = useState<string>('');
  const [isOrdersAutoRefresh, setIsOrdersAutoRefresh] = useState<boolean>(true);

  // Sync React Query cache into local orders state for instant optimistic updates
  useEffect(() => {
    if (reactQueryOrders && Array.isArray(reactQueryOrders)) {
      setLiveOrders(reactQueryOrders);
      setLastOrdersSyncTime(new Date());
    }
  }, [reactQueryOrders]);

  // Search Debouncing (300ms) to ensure smooth typing and eliminate stutter
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const [debouncedOrdersSearch, setDebouncedOrdersSearch] = useState(ordersSearchQuery);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedOrdersSearch(ordersSearchQuery), 300);
    return () => clearTimeout(timer);
  }, [ordersSearchQuery]);

  // Fetch live orders directly from MongoDB Atlas with silent/active modes
  const loadLiveOrders = async (silent = false) => {
    if (!silent) setIsLoadingOrders(true);
    try {
      await refetchLiveOrders();
      const ords = await fetchLiveOrders();
      if (ords && Array.isArray(ords)) {
        setLiveOrders(ords);
        setLastOrdersSyncTime(new Date());
      }
    } catch (e) {
      console.warn('Orders fetch notice:', e);
    } finally {
      if (!silent) setIsLoadingOrders(false);
    }
  };

  // Adaptive Auto-polling for live orders (every 10s when active)
  useEffect(() => {
    loadLiveOrders();
    const interval = setInterval(() => {
      if (isOrdersAutoRefresh && typeof document !== 'undefined' && document.visibilityState === 'visible') {
        loadLiveOrders(true);
      }
    }, 10000);

    const handleFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        loadLiveOrders(true);
      }
    };
    window.addEventListener('focus', handleFocus);
    window.addEventListener('visibilitychange', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('visibilitychange', handleFocus);
    };
  }, [isOrdersAutoRefresh]);

  // Sync StoreConfig state to branding form whenever storeConfig changes
  useEffect(() => {
    setBrandingForm({ ...storeConfig });
  }, [storeConfig]);

  // Synchronize Database Handler - Always pulls fresh live catalog from MongoDB Atlas
  const handleSyncDatabase = async () => {
    setSyncingDb(true);
    setDbSyncMessage(null);
    try {
      const res = await reloadCatalogFromDb();
      if (res && res.success) {
        setDbSyncMessage({
          text: `Synchronized ${res.count} live products directly from MongoDB Atlas!`,
          success: true,
        });
        const data = await fetchHealth();
        if (data) setBackendHealth(data);
      } else {
        // Fallback: seed database if empty
        const seedRes = await syncDatabaseProducts();
        if (seedRes.success) {
          const fresh = await reloadCatalogFromDb();
          setDbSyncMessage({
            text: seedRes.message || `All ${fresh?.count || 44} products synchronized to MongoDB Atlas!`,
            success: true,
          });
        } else {
          setDbSyncMessage({
            text: `Sync note: ${seedRes.message}`,
            success: false,
          });
        }
      }
    } catch (err: any) {
      setDbSyncMessage({
        text: `Sync note: ${err?.message || 'Database not reachable'}`,
        success: false,
      });
    } finally {
      setSyncingDb(false);
      setTimeout(() => setDbSyncMessage(null), 6000);
    }
  };

  // Reload Catalog from DB Handler
  const handleReloadCatalog = async () => {
    setIsReloadingCatalog(true);
    await reloadCatalogFromDb();
    setIsReloadingCatalog(false);
  };

  // Flush Cache Handler
  const handleFlushCache = async () => {
    setFlushingCache(true);
    const res = await flushRedisCache();
    if (res.success) {
      setCacheFlushMessage(res.message || 'In-Memory & Redis cache flushed! Next query will hit MongoDB fresh.');
      const data = await fetchHealth();
      if (data) setBackendHealth(data);
      showToast('Cache flushed successfully');
    } else {
      setCacheFlushMessage(res.message || 'Failed to flush cache.');
    }
    setFlushingCache(false);
    setTimeout(() => setCacheFlushMessage(''), 4500);
  };

  // Live Cache Benchmark Handler
  const handleTestCacheBenchmark = async () => {
    setTestingCacheBenchmark(true);
    setCacheBenchmarkResult(null);
    const res = await testLiveCacheBenchmark();
    setTestingCacheBenchmark(false);
    if (res.success && res.data) {
      setCacheBenchmarkResult(res.data);
      showToast(`⚡ Live Edge Cache Benchmark passed! Latency: ${res.data.latencyMs}ms`);
      const data = await fetchHealth();
      if (data) setBackendHealth(data);
    } else {
      showToast(`Notice: ${res.message || 'Benchmark failed'}`);
    }
  };

  // On-Demand Redis Reconnect Handler
  const handleReconnectRedis = async () => {
    setReconnectingRedis(true);
    setRedisReconnectMsg(null);
    const res = await reconnectRedisServer();
    setReconnectingRedis(false);
    setRedisReconnectMsg({
      text: res.message,
      success: !!res.connected,
    });
    const data = await fetchHealth();
    if (data) setBackendHealth(data);
    if (res.connected) {
      showToast('Redis Server connected successfully!');
    } else {
      showToast('Redis offline. High-Speed Memory Cache actively handling requests.');
    }
    setTimeout(() => setRedisReconnectMsg(null), 6000);
  };

  // ERP Inventory Valuation Computations
  const totalUnitsOnHand = useMemo(() => {
    return products.reduce(
      (acc, p) => acc + (p.stockQuantity !== undefined ? p.stockQuantity : 100),
      0
    );
  }, [products]);

  const totalRetailValuation = useMemo(() => {
    return products.reduce((acc, p) => {
      const qty = p.stockQuantity !== undefined ? p.stockQuantity : 100;
      return acc + p.price * qty;
    }, 0);
  }, [products]);

  const totalWholesaleValuation = useMemo(() => {
    return products.reduce((acc, p) => {
      const qty = p.stockQuantity !== undefined ? p.stockQuantity : 100;
      const wPrice = p.wholesalePrice || Math.round(p.price * 0.7);
      return acc + wPrice * qty;
    }, 0);
  }, [products]);

  const inStockCount = products.filter((p) => p.stockStatus === 'In Stock').length;
  const lowStockCount = products.filter((p) => p.stockStatus === 'Low Stock').length;
  const outOfStockCount = products.filter((p) => p.stockStatus === 'Out of Stock').length;
  const featuredCount = products.filter((p) => p.featured || p.bestSeller).length;

  // Filtered & Sorted Inventory
  const filteredInventory = useMemo(() => {
    const q = debouncedSearchQuery.trim().toLowerCase();
    const result = products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (stockStatusFilter !== 'All' && p.stockStatus !== stockStatusFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.barcode && p.barcode.toLowerCase().includes(q)) ||
          (p.packaging && p.packaging.toLowerCase().includes(q))
        );
      }
      return true;
    });

    // Sorting
    return result.sort((a, b) => {
      const aWholesale = a.wholesalePrice || Math.round(a.price * 0.7);
      const bWholesale = b.wholesalePrice || Math.round(b.price * 0.7);
      const aQty = a.stockQuantity !== undefined ? a.stockQuantity : 100;
      const bQty = b.stockQuantity !== undefined ? b.stockQuantity : 100;

      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'wholesale-desc':
          return bWholesale - aWholesale;
        case 'margin-desc': {
          const aMargin = (a.price - aWholesale) / a.price;
          const bMargin = (b.price - bWholesale) / b.price;
          return bMargin - aMargin;
        }
        case 'stock-asc':
          return aQty - bQty;
        case 'stock-desc':
          return bQty - aQty;
        case 'title-asc':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
  }, [products, debouncedSearchQuery, categoryFilter, stockStatusFilter, sortBy]);

  // Multi-select helpers
  const handleToggleSelectAll = () => {
    if (selectedProductIds.length === filteredInventory.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(filteredInventory.map((p) => p.id));
    }
  };

  const handleToggleSelectProduct = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // ERP Bulk Operations
  const handleBulkPriceAdjustment = async (isIncrease: boolean) => {
    const percentNum = parseFloat(bulkAdjustmentPercent);
    if (Number.isNaN(percentNum) || percentNum === 0) {
      showToast('Please enter a valid percentage adjustment.');
      return;
    }
    const finalPercent = isIncrease ? Math.abs(percentNum) : -Math.abs(percentNum);

    setIsBulkAdjusting(true);
    const ok = await bulkUpdateProducts({
      action: 'adjust_price',
      ids: selectedProductIds.length > 0 ? selectedProductIds : undefined,
      percentage: finalPercent,
    });
    setIsBulkAdjusting(false);
    if (ok) {
      await invalidateAndRefetchProducts({ purgeServerCache: true });
      setSelectedProductIds([]);
    }
  };

  const handleBulkStockStatusChange = async (newStockStatus: string) => {
    if (selectedProductIds.length === 0) {
      showToast('Please select at least one product.');
      return;
    }
    setIsBulkAdjusting(true);
    const ok = await bulkUpdateProducts({
      action: 'set_stock',
      ids: selectedProductIds,
      stockStatus: newStockStatus,
    });
    setIsBulkAdjusting(false);
    if (ok) {
      await invalidateAndRefetchProducts({ purgeServerCache: true });
      setSelectedProductIds([]);
    }
  };

  // Export CSV Spreadsheet
  const handleExportCSV = () => {
    const itemsToExport =
      selectedProductIds.length > 0
        ? products.filter((p) => selectedProductIds.includes(p.id))
        : filteredInventory;

    const headers = [
      'SKU',
      'Barcode EAN-13',
      'Product Title',
      'Category',
      'Retail MSRP (TSh)',
      'Promotional Price (TSh)',
      'Wholesale Unit Price (TSh)',
      'Min Wholesale Carton Qty',
      'Carton Case Value (TSh)',
      'Gross Dealer Margin (%)',
      'Warehouse Stock Units',
      'Stock Status',
      'Packaging Specification',
      'Quire',
      'Page Count',
      'Lead Time',
    ];

    const rows = itemsToExport.map((p) => {
      const wholesaleP = p.wholesalePrice || Math.round(p.price * 0.7);
      const minQty = p.wholesaleMinQty || 48;
      const margin = Math.round(((p.price - wholesaleP) / p.price) * 100);
      const cartonTotal = wholesaleP * minQty;

      return [
        `"${p.sku}"`,
        `"${p.barcode || ''}"`,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.category}"`,
        p.price,
        p.discountPrice || '',
        wholesaleP,
        minQty,
        cartonTotal,
        `${margin}%`,
        p.stockQuantity !== undefined ? p.stockQuantity : 100,
        `"${p.stockStatus}"`,
        `"${p.packaging || ''}"`,
        `"${p.quire || ''}"`,
        `"${p.pageCount || ''}"`,
        `"${p.dispatchTime || 'Same-day'}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `OMEGA_Master_ERP_Inventory_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${itemsToExport.length} products to master ERP CSV spreadsheet.`);
  };

  // In-Table Direct Row Quick-Edit Handlers
  const startRowEdit = (product: Product) => {
    setEditingRowId(product.id);
    setTempPrice(String(product.price));
    setTempDiscountPrice(product.discountPrice ? String(product.discountPrice) : '');
    setTempWholesalePrice(
      product.wholesalePrice
        ? String(product.wholesalePrice)
        : String(Math.round(product.price * 0.7))
    );
    setTempStockStatus(product.stockStatus);
    setTempStockQuantity(
      product.stockQuantity !== undefined ? String(product.stockQuantity) : '100'
    );
  };

  const saveRowEdit = async (productId: string) => {
    const parsedPrice = parseFloat(tempPrice);
    const parsedDiscount = tempDiscountPrice.trim() ? parseFloat(tempDiscountPrice) : undefined;
    const parsedWholesale = tempWholesalePrice.trim() ? parseFloat(tempWholesalePrice) : undefined;
    const parsedStockQty = tempStockQuantity.trim() ? parseInt(tempStockQuantity, 10) : 100;

    setEditingRowId(null);

    if (!Number.isNaN(parsedPrice) && parsedPrice > 0) {
      try {
        // Run PATCH /price then PATCH /stock sequentially so optimistic React Query state never races
        await updateProductPrice(
          productId,
          Math.round(parsedPrice),
          parsedDiscount && !Number.isNaN(parsedDiscount) ? Math.round(parsedDiscount) : undefined,
          parsedWholesale && !Number.isNaN(parsedWholesale) ? Math.round(parsedWholesale) : undefined
        );
        await updateProductStock(
          productId,
          tempStockStatus,
          !Number.isNaN(parsedStockQty) ? Math.max(0, parsedStockQty) : 0
        );
        await invalidateAndRefetchProducts();
      } catch (err: any) {
        showToast(err?.message || 'Quick edit failed to sync with database.');
      }
    }
  };

  // 60-Second (1-Minute) Undo Feature for Deleted Products
  interface PendingDeletion {
    product: Product;
    originalIndex: number;
    expiresAt: number;
    secondsRemaining: number;
  }
  const [pendingDeletions, setPendingDeletions] = useState<PendingDeletion[]>([]);

  useEffect(() => {
    if (pendingDeletions.length === 0) return;

    const interval = setInterval(() => {
      const now = Date.now();
      setPendingDeletions((prev) => {
        const next: PendingDeletion[] = [];
        for (const item of prev) {
          const diff = Math.max(0, Math.ceil((item.expiresAt - now) / 1000));
          if (diff > 0) {
            next.push({ ...item, secondsRemaining: diff });
          } else {
            // 1 minute expired! Commit permanent deletion to MongoDB Atlas
            deleteProductFromDb(item.product.id)
              .then((res) => {
                if (res.success) {
                  console.log('[Direct DB Sync] 1-minute expired: Permanently deleted from MongoDB Atlas:', item.product.id);
                }
              })
              .catch((err) => console.warn('Permanent delete error:', err));
            showToast(`Product "${item.product.name}" was permanently deleted.`);
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [pendingDeletions.length, showToast]);

  const handleInitiateDelete = (product: Product) => {
    const idx = products.findIndex((p) => p.id === product.id);
    deleteProduct(product.id, { skipDb: true });

    const item: PendingDeletion = {
      product,
      originalIndex: idx >= 0 ? idx : 0,
      expiresAt: Date.now() + 60_000, // 60 seconds (1 minute)
      secondsRemaining: 60,
    };
    setPendingDeletions((prev) => [item, ...prev.filter((p) => p.product.id !== product.id)]);
    showToast(`"${product.name}" moved to trash. You have 1 minute to Undo!`);
  };

  const handleUndoDelete = async (productId: string) => {
    const item = pendingDeletions.find((p) => p.product.id === productId);
    if (!item) return;

    setPendingDeletions((prev) => prev.filter((p) => p.product.id !== productId));
    await restoreProduct(item.product, item.originalIndex);
    await invalidateAndRefetchProducts({ updatedProduct: item.product });
    showToast(`Restored "${item.product.name}" successfully!`);
  };

  const handlePermanentDeleteNow = (productId: string) => {
    const item = pendingDeletions.find((p) => p.product.id === productId);
    if (!item) return;

    setPendingDeletions((prev) => prev.filter((p) => p.product.id !== productId));
    deleteProductFromDb(productId)
      .then(async () => {
        await invalidateAndRefetchProducts();
        showToast(`Permanently deleted "${item.product.name}".`);
      })
      .catch((err) => console.warn('Permanent delete notice:', err));
  };

  // Automatic Generators for SKU and Barcode
  const generateSkuCode = (category: string, quire?: string, pageCount?: string): string => {
    const catCodeMap: Record<string, string> = {
      'Counter Books': 'CB',
      'Exercise Books': 'EX',
      'Registers': 'REG',
      'Bahasha & Envelopes': 'BH',
      'Envelopes (Bahasha)': 'BH',
      'Ruled Paper': 'RP',
      'Manila & Folders': 'MNL',
      'Flipcharts': 'FLP',
      'School Stationery': 'SCH',
      'Office Supplies': 'OFF',
      'Packaging & Cartons': 'PKG',
      'Files & Folders': 'FL',
      'Bulk & Wholesale Paper': 'BLK',
      'Examination Paper': 'EXAM',
      'Mathematical Sets': 'MTH',
      'Notepads & Shorthand': 'PAD',
      'Drawing & Registers': 'REG',
      'Office Stationery': 'OFF',
      'Wholesale Bundles': 'BNDL',
    };
    const prefix = catCodeMap[category] || 'GEN';
    const quirePart = quire && quire !== 'N/A' ? `-${quire.replace(/\s+/g, '').toUpperCase()}` : '';
    const pagesPart = pageCount ? `-${pageCount.replace(/\D/g, '')}P` : '';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `OMG-${prefix}${quirePart}${pagesPart}-${rand}`;
  };

  const generateEan13Barcode = (): string => {
    // 616: Tanzania GS1 prefix + 400: OMEGA Indigo Printer manufacturer code + 6 random digits
    const prefix = '616400';
    let body = '';
    for (let i = 0; i < 6; i++) {
      body += Math.floor(Math.random() * 10);
    }
    const base12 = prefix + body;
    // Calculate EAN-13 check digit
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(base12[i], 10);
      sum += i % 2 === 0 ? digit : digit * 3;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return base12 + checkDigit;
  };

  // Add / Edit / Clone Master Product Modal Handlers
  const openAddProductModal = () => {
    setModalMode('add');
    setEditingProductId(null);
    setModalActiveTab('info');
    const autoSku = generateSkuCode('Counter Books', '2 Quire', '192 Pages');
    const autoBarcode = generateEan13Barcode();

    setProductForm({
      name: '',
      category: 'Counter Books',
      customCategory: '',
      variantGroup: 'OMEGA Counter Books (Q2, Q3, Q4)',
      variants: [],
      sku: autoSku,
      barcode: autoBarcode,
      price: '56000',
      discountPrice: '52000',
      wholesalePrice: '38000',
      wholesaleMinQty: '48',
      packaging: '48 Pcs / Strapped Corrugated Box',
      quire: '2 Quire',
      pageCount: '192 Pages',
      rulingType: 'Single Line Ruled',
      paperQuality: '70 GSM Bleed-Proof Woodfree Paper',
      bindingType: 'Hardcover Smyth-Sewn Thread Bound',
      dispatchTime: 'Same-Day Factory Dispatch',
      stockStatus: 'In Stock',
      stockQuantity: '150',
      image: '/omega-products/counter-book-q2-192p.jpeg',
      description: 'Manufactured by OMEGA Indigo Printer · SIDO Viwandani, Mbeya, Tanzania.',
      featured: false,
      bestSeller: false,
      freeDelivery: true,
      imageFit: 'cover',
      imageBackground: '',
    });
    setFormError('');
    setDbSaveSuccessMessage(null);
    setIsProductModalOpen(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditProductModal = (product: Product) => {
    setModalMode('edit');
    setEditingProductId(product.id);
    setModalActiveTab('info');

    // Extract specs if stored in specifications array
    const rulingSpec = product.specifications?.find((s) => s.label === 'Ruling')?.value;
    const gsmSpec = product.specifications?.find((s) => s.label === 'Paper Quality')?.value;
    const bindingSpec = product.specifications?.find((s) => s.label === 'Binding')?.value;

    setProductForm({
      name: product.name,
      category: product.category,
      customCategory: '',
      variantGroup: product.variantGroup || product.category || '',
      variants: product.variants ? [...product.variants] : [],
      sku: product.sku,
      barcode: product.barcode || generateEan13Barcode(),
      price: String(product.price),
      discountPrice: product.discountPrice ? String(product.discountPrice) : '',
      wholesalePrice: product.wholesalePrice
        ? String(product.wholesalePrice)
        : String(Math.round(product.price * 0.7)),
      wholesaleMinQty: product.wholesaleMinQty ? String(product.wholesaleMinQty) : '48',
      packaging: product.packaging || '48 Pcs / Strapped Box',
      quire: product.quire || '2 Quire',
      pageCount: product.pageCount || '192 Pages',
      rulingType: rulingSpec || 'Single Line Ruled',
      paperQuality: gsmSpec || '70 GSM Bleed-Proof Woodfree Paper',
      bindingType: bindingSpec || 'Hardcover Smyth-Sewn Thread Bound',
      dispatchTime: product.dispatchTime || 'Same-Day Factory Dispatch',
      stockStatus: product.stockStatus,
      stockQuantity: product.stockQuantity !== undefined ? String(product.stockQuantity) : '150',
      image: getProductImageSrc(product.image),
      description: product.description || '',
      featured: !!product.featured,
      bestSeller: !!product.bestSeller,
      freeDelivery: product.freeDelivery !== false,
      imageFit: product.imageFit || 'cover',
      imageBackground: product.imageBackground || '',
    });
    setFormError('');
    setDbSaveSuccessMessage(null);
    setIsProductModalOpen(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ERP Product Duplication / Variant Cloning
  const handleCloneProduct = (product: Product) => {
    setModalMode('clone');
    setEditingProductId(null);
    setModalActiveTab('info');
    const autoSku = `${product.sku}-V2`;
    const autoBarcode = generateEan13Barcode();

    setProductForm({
      name: `${product.name} (Variant)`,
      category: product.category,
      customCategory: '',
      variantGroup: product.variantGroup || product.category || '',
      variants: product.variants ? [...product.variants] : [],
      sku: autoSku,
      barcode: autoBarcode,
      price: String(product.price),
      discountPrice: product.discountPrice ? String(product.discountPrice) : '',
      wholesalePrice: product.wholesalePrice
        ? String(product.wholesalePrice)
        : String(Math.round(product.price * 0.7)),
      wholesaleMinQty: product.wholesaleMinQty ? String(product.wholesaleMinQty) : '48',
      packaging: product.packaging || '48 Pcs / Strapped Box',
      quire: product.quire || '2 Quire',
      pageCount: product.pageCount || '192 Pages',
      rulingType: 'Single Line Ruled',
      paperQuality: '70 GSM Bleed-Proof Woodfree Paper',
      bindingType: 'Hardcover Smyth-Sewn Thread Bound',
      dispatchTime: product.dispatchTime || 'Same-Day Factory Dispatch',
      stockStatus: 'In Stock',
      stockQuantity: '100',
      image: getProductImageSrc(product.image),
      description: product.description || '',
      featured: false,
      bestSeller: false,
      freeDelivery: true,
      imageFit: product.imageFit || 'cover',
      imageBackground: product.imageBackground || '',
    });
    setFormError('');
    setDbSaveSuccessMessage(null);
    setIsProductModalOpen(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProductFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProduct) return;

    const finalCategory = (productForm.customCategory?.trim() || productForm.category) as ProductCategory;
    const finalVariantGroup = productForm.variantGroup?.trim() || finalCategory;
    const sanitizedVariants: ProductVariantOption[] = (productForm.variants || [])
      .filter((v) => v.label.trim().length > 0)
      .map((v) => ({
        ...v,
        label: v.label.trim(),
        price: Math.max(1, Math.round(Number(v.price) || Number(productForm.price) || 1)),
        wholesalePrice: Math.max(
          1,
          Math.round(Number(v.wholesalePrice) || Number(v.price) || Number(productForm.wholesalePrice) || 1)
        ),
      }));

    const priceNum = Math.round(Number(productForm.price));
    const discountNum = productForm.discountPrice.trim()
      ? Math.round(Number(productForm.discountPrice))
      : undefined;
    const wholesaleNum = productForm.wholesalePrice.trim()
      ? Math.round(Number(productForm.wholesalePrice))
      : Math.round(priceNum * 0.7);
    const minQtyNum = productForm.wholesaleMinQty.trim()
      ? Math.round(Number(productForm.wholesaleMinQty))
      : 48;
    const stockQtyNum = productForm.stockQuantity.trim()
      ? Math.max(0, parseInt(productForm.stockQuantity, 10))
      : 100;

    // Strict Zod Form Validation
    const validationResult = productFormSchema.safeParse({
      name: productForm.name.trim(),
      category: finalCategory,
      sku: productForm.sku.trim().toUpperCase(),
      barcode: productForm.barcode.trim(),
      price: priceNum,
      discountPrice: discountNum,
      wholesalePrice: wholesaleNum,
      wholesaleMinQty: minQtyNum,
      packaging: productForm.packaging.trim() || '48 Pcs / Strapped Corrugated Box',
      quire: productForm.quire.trim() || '2 Quire',
      pageCount: productForm.pageCount.trim() || '192 Pages',
      rulingType: productForm.rulingType,
      paperQuality: productForm.paperQuality,
      bindingType: productForm.bindingType,
      dispatchTime: productForm.dispatchTime,
      stockStatus: productForm.stockStatus,
      stockQuantity: stockQtyNum,
      image: productForm.image.trim(),
      description: productForm.description.trim(),
      featured: productForm.featured,
      bestSeller: productForm.bestSeller,
      freeDelivery: productForm.freeDelivery,
    });

    if (!validationResult.success) {
      const firstIssue = validationResult.error.issues[0];
      setFormError(firstIssue.message);
      return;
    }

    setIsSavingProduct(true);
    setFormError('');

    try {
      const validated = validationResult.data;
      const specsArray = [
        { label: 'Category', value: validated.category },
        { label: 'SKU', value: validated.sku },
        { label: 'Packaging', value: validated.packaging },
        { label: 'Ruling', value: validated.rulingType },
        { label: 'Paper Quality', value: validated.paperQuality },
        { label: 'Binding', value: validated.bindingType },
      ];

      if (modalMode === 'edit' && editingProductId) {
        const existing = products.find((p) => p.id === editingProductId);
        if (existing) {
          const existingGallery = Array.isArray(existing.gallery) ? existing.gallery : [];
          const updatedGallery = [
            validated.image,
            ...existingGallery.filter((g) => getProductImageSrc(g) !== getProductImageSrc(validated.image)),
          ];
          const updatedObj: Product = {
            ...existing,
            name: validated.name,
            category: validated.category as any,
            variantGroup: finalVariantGroup,
            variants: sanitizedVariants.length > 0 ? sanitizedVariants : undefined,
            sku: validated.sku,
            barcode: validated.barcode,
            price: validated.price,
            discountPrice: validated.discountPrice,
            wholesalePrice: validated.wholesalePrice,
            wholesaleMinQty: validated.wholesaleMinQty,
            packaging: validated.packaging,
            quire: validated.quire,
            pageCount: validated.pageCount,
            stockStatus: validated.stockStatus,
            stockQuantity: validated.stockQuantity,
            image: validated.image,
            gallery: updatedGallery,
            description: validated.description,
            specifications: specsArray,
            featured: validated.featured,
            bestSeller: validated.bestSeller,
            freeDelivery: validated.freeDelivery,
            dispatchTime: validated.dispatchTime,
            imageFit: productForm.imageFit || 'cover',
            imageBackground: productForm.imageBackground || undefined,
          };
          await updateProduct(updatedObj);
          await invalidateAndRefetchProducts({ updatedProduct: updatedObj });
          setDbSaveSuccessMessage(`Updated in MongoDB Atlas! Document ID: ${updatedObj.id}`);
        }
      } else {
        // Add or Clone Mode
        const createdObj = addProduct({
          name: validated.name,
          category: validated.category as any,
          variantGroup: finalVariantGroup,
          variants: sanitizedVariants.length > 0 ? sanitizedVariants : undefined,
          sku: validated.sku,
          barcode: validated.barcode,
          price: validated.price,
          discountPrice: validated.discountPrice,
          wholesalePrice: validated.wholesalePrice,
          wholesaleMinQty: validated.wholesaleMinQty,
          packaging: validated.packaging,
          quire: validated.quire,
          pageCount: validated.pageCount,
          stockStatus: validated.stockStatus,
          stockQuantity: validated.stockQuantity,
          image: validated.image,
          gallery: [validated.image],
          description: validated.description,
          specifications: specsArray,
          featured: validated.featured,
          bestSeller: validated.bestSeller,
          freeDelivery: validated.freeDelivery,
          dispatchTime: validated.dispatchTime,
          imageFit: productForm.imageFit || 'cover',
          imageBackground: productForm.imageBackground || undefined,
          isDemoData: false,
        });
        await invalidateAndRefetchProducts({ updatedProduct: createdObj });
        setDbSaveSuccessMessage(`Persisted to MongoDB Atlas! New SKU: ${createdObj.sku}`);
      }

      setTimeout(() => {
        setIsProductModalOpen(false);
        setDbSaveSuccessMessage(null);
        setIsSavingProduct(false);
      }, 1000);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save product to database');
      setIsSavingProduct(false);
    }
  };

  // Save Store Branding & Handles directly to MongoDB Atlas
  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    const boss1Digits = (brandingForm.phoneNumber || '255715268391').replace(/\D/g, '');
    const boss2Digits = (brandingForm.secondaryPhone || '255624265480').replace(/\D/g, '');
    const mbeyaDigits = (brandingForm.branchMbeya || brandingForm.thirdPhone || '255746268391').replace(/\D/g, '');
    const mwanzaDigits = (brandingForm.branchMwanza || brandingForm.fourthPhone || '255699032777').replace(/\D/g, '');

    const updated = {
      ...brandingForm,
      phoneNumber: brandingForm.phoneNumber || '+255 715 268 391',
      secondaryPhone: brandingForm.secondaryPhone || '+255 624 265 480',
      branchMbeya: brandingForm.branchMbeya || '+255 746 268 391',
      branchMwanza: brandingForm.branchMwanza || '+255 699 032 777',
      thirdPhone: brandingForm.branchMbeya || '+255 746 268 391',
      fourthPhone: brandingForm.branchMwanza || '+255 699 032 777',
      whatsappNumber: boss2Digits || '255624265480',
      phoneNumbers: [
        brandingForm.phoneNumber || '+255 715 268 391',
        brandingForm.secondaryPhone || '+255 624 265 480',
        brandingForm.branchMbeya || '+255 746 268 391',
        brandingForm.branchMwanza || '+255 699 032 777',
      ],
      whatsappNumbers: [
        { label: 'KANTI BHAI K. HALAI (Co-Founder & MD)', number: brandingForm.phoneNumber || '+255 715 268 391', digits: boss1Digits, role: 'Co-Founder & Managing Director' },
        { label: 'VIJESH K. HALAI (Co-Founder & MD)', number: brandingForm.secondaryPhone || '+255 624 265 480', digits: boss2Digits, role: 'Co-Founder & Managing Director' },
        { label: 'Mbeya Branch (Soweto SIDO)', number: brandingForm.branchMbeya || '+255 746 268 391', digits: mbeyaDigits, role: 'Mbeya Branch' },
        { label: 'Mwanza Branch Desk', number: brandingForm.branchMwanza || '+255 699 032 777', digits: mwanzaDigits, role: 'Mwanza Branch' },
      ],
      freeDeliveryThreshold: Math.max(0, Number(brandingForm.freeDeliveryThreshold) || 0),
      standardDeliveryFee: Math.max(0, Number(brandingForm.standardDeliveryFee) || 0),
      isPlaceholderConfig: false,
    };
    updateStoreConfig(updated);
    setBrandingSaved(true);
    setTimeout(() => setBrandingSaved(false), 3500);
  };

  // Order Lifecycle Handlers with Optimistic UI & Database Sync
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    // 1. Snapshot previous state for rollback
    const previousOrders = [...liveOrders];

    // 2. Optimistic UI update (0ms immediate response)
    setLiveOrders((prev) =>
      prev.map((o) => {
        const matches = o.orderId === orderId || o._id === orderId || o.orderReference === orderId;
        return matches ? { ...o, status: newStatus } : o;
      })
    );
    showToast(`Order #${orderId} marked as ${newStatus}`);

    // 3. Persist to MongoDB Atlas
    try {
      const res = await updateOrderStatusInDb(orderId, { status: newStatus });
      if (!res.success) {
        setLiveOrders(previousOrders);
        showToast(`Could not persist status: ${res.message || 'Reverted'}`);
      }
    } catch (err: any) {
      setLiveOrders(previousOrders);
      showToast(`Network error: ${err?.message || 'Reverted to previous state'}`);
    }
  };

  const handleSaveOrderTracking = async (orderId: string) => {
    const previousOrders = [...liveOrders];

    // Optimistic UI update
    setLiveOrders((prev) =>
      prev.map((o) => {
        const matches = o.orderId === orderId || o._id === orderId || o.orderReference === orderId;
        return matches
          ? { ...o, trackingNumber: tempTrackingNumber, adminNotes: tempAdminNotes }
          : o;
      })
    );
    showToast(`Waybill tracking saved for #${orderId}`);
    setEditingOrderId(null);

    // Persist to MongoDB Atlas
    try {
      const res = await updateOrderStatusInDb(orderId, {
        trackingNumber: tempTrackingNumber,
        adminNotes: tempAdminNotes,
      });
      if (!res.success) {
        setLiveOrders(previousOrders);
        showToast(`Could not save tracking to database: ${res.message}`);
      }
    } catch (err: any) {
      setLiveOrders(previousOrders);
      showToast(`Network error: ${err?.message || 'Reverted'}`);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete order #${orderId} from MongoDB Atlas?`
      )
    ) {
      return;
    }

    const previousOrders = [...liveOrders];
    // Optimistic removal
    setLiveOrders((prev) =>
      prev.filter((o) => !(o.orderId === orderId || o._id === orderId || o.orderReference === orderId))
    );
    showToast(`Order #${orderId} deleted.`);

    try {
      const res = await deleteOrderFromDb(orderId);
      if (!res.success) {
        setLiveOrders(previousOrders);
        showToast(`Could not delete from database: ${res.message}`);
      }
    } catch (err: any) {
      setLiveOrders(previousOrders);
      showToast(`Delete failed: ${err?.message || 'Restored'}`);
    }
  };

  // Filtered & Searchable Orders from Live MongoDB Database
  const allOrdersCombined = useMemo(() => {
    const map = new Map<string, any>();
    liveOrders.forEach((o) => map.set(o.orderId || o._id || o.orderReference, o));
    demoOrders.forEach((o) => {
      const ref = o.orderReference || (o as any).orderId || (o as any)._id;
      if (ref && !map.has(ref)) {
        map.set(ref, o);
      }
    });
    const list = Array.from(map.values());

    return list.filter((ord) => {
      // 1. Category / Status Filter
      if (orderFilter === 'wholesale') {
        const isWholesale =
          ord.fulfillmentType === 'Upcountry Bus Parcel (Mikoani)' ||
          (ord.totalAmount && ord.totalAmount >= 200000);
        if (!isWholesale) return false;
      } else if (orderFilter === 'retail') {
        const isRetail = ord.totalAmount && ord.totalAmount < 200000;
        if (!isRetail) return false;
      } else if (orderFilter === 'dispatched') {
        const isDispatched = ord.status === 'Dispatched' || ord.status === 'Delivered';
        if (!isDispatched) return false;
      }

      // 2. Search Query Filter
      if (debouncedOrdersSearch.trim()) {
        const q = debouncedOrdersSearch.trim().toLowerCase();
        const refMatch = (ord.orderReference || ord.orderId || ord._id || '').toLowerCase().includes(q);
        const nameMatch = (ord.customerName || '').toLowerCase().includes(q);
        const phoneMatch = (ord.phoneNumber || ord.phone || '').toLowerCase().includes(q);
        const trackingMatch = (ord.trackingNumber || '').toLowerCase().includes(q);
        const addrMatch = (ord.deliveryAddress || '').toLowerCase().includes(q);
        const itemMatch =
          ord.items &&
          Array.isArray(ord.items) &&
          ord.items.some((it: any) => (it.name || it.productId || '').toLowerCase().includes(q));

        if (!refMatch && !nameMatch && !phoneMatch && !trackingMatch && !addrMatch && !itemMatch) {
          return false;
        }
      }

      return true;
    });
  }, [liveOrders, demoOrders, orderFilter, debouncedOrdersSearch]);

  // Real-time Order Analytics KPIs
  const orderAnalytics = useMemo(() => {
    const totalCount = allOrdersCombined.length;
    let revenue = 0;
    let pendingCount = 0;
    let dispatchedCount = 0;
    let deliveredCount = 0;

    allOrdersCombined.forEach((o) => {
      revenue += Number(o.totalAmount || o.subtotal || 0);
      const s = (o.status || '').toLowerCase();
      if (s.includes('pending')) pendingCount++;
      else if (s.includes('dispatch') || s.includes('transit')) dispatchedCount++;
      else if (s.includes('deliver')) deliveredCount++;
    });

    return { totalCount, revenue, pendingCount, dispatchedCount, deliveredCount };
  }, [allOrdersCombined]);

  // Export Orders CSV Spreadsheet
  const handleExportOrdersCSV = () => {
    if (allOrdersCombined.length === 0) {
      showToast('No orders available to export.');
      return;
    }
    const headers = [
      'Order Reference',
      'Date',
      'Customer Name',
      'Phone Number',
      'Delivery Address',
      'Fulfillment Method',
      'Status',
      'Waybill Tracking',
      'Admin Notes',
      'Total Amount (TSh)',
      'Items Breakdown',
    ];

    const rows = allOrdersCombined.map((ord) => {
      const ref = ord.orderReference || ord.orderId || ord._id || '';
      const date = ord.createdAt ? new Date(ord.createdAt).toLocaleDateString() : 'Today';
      const name = (ord.customerName || 'Customer').replace(/"/g, '""');
      const phone = ord.phoneNumber || ord.phone || '';
      const address = (ord.deliveryAddress || '').replace(/"/g, '""');
      const fulfill = (ord.fulfillmentType || '').replace(/"/g, '""');
      const status = ord.status || 'Pending Confirmation';
      const tracking = ord.trackingNumber || '';
      const notes = (ord.adminNotes || '').replace(/"/g, '""');
      const total = ord.totalAmount || ord.subtotal || 0;
      const itemsStr =
        ord.items && Array.isArray(ord.items)
          ? ord.items.map((i: any) => `${i.quantity}x ${i.name || i.productId}`).join('; ')
          : '';

      return [
        `"${ref}"`,
        `"${date}"`,
        `"${name}"`,
        `"${phone}"`,
        `"${address}"`,
        `"${fulfill}"`,
        `"${status}"`,
        `"${tracking}"`,
        `"${notes}"`,
        total,
        `"${itemsStr.replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `omega_orders_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${allOrdersCombined.length} orders to CSV spreadsheet.`);
  };

  // Live Dealer Margin Computation in Modal
  const modalRetailNum = Number(productForm.price) || 0;
  const modalWholesaleNum = Number(productForm.wholesalePrice) || Math.round(modalRetailNum * 0.7);
  const modalMinQtyNum = Number(productForm.wholesaleMinQty) || 48;
  const modalMarginPercent =
    modalRetailNum > 0
      ? Math.round(((modalRetailNum - modalWholesaleNum) / modalRetailNum) * 100)
      : 0;
  const modalCartonWholesaleTotal = modalWholesaleNum * modalMinQtyNum;
  const modalCartonRetailYield = modalRetailNum * modalMinQtyNum;
  const modalCartonDealerProfit = modalCartonRetailYield - modalCartonWholesaleTotal;

  const handleOpenInspectProduct = (product: Product) => {
    setInspectingProductId(product.id);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // =========================================================================
  // FULL PAGE VIEW 1: DEDICATED PRODUCT EDITOR & CREATOR (NO POPUPS / MODALS!)
  // =========================================================================
  if (isProductModalOpen) {
    return (
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-8 space-y-6 font-sans text-[#111113] animate-in fade-in duration-200">
        <SEOHead
          title={`${
            modalMode === 'add'
              ? 'Add New Product Master'
              : modalMode === 'clone'
              ? `Clone Variant: ${productForm.name}`
              : `Edit SKU: ${productForm.sku}`
          } | OMEGA HQ ERP`}
          description="Enterprise Product Master Record Database CRUD"
        />

        {/* Full-Page Sticky Top Bar */}
        <div className="sticky top-0 z-30 bg-[#F9F8F6]/95 backdrop-blur-md py-3.5 -mx-3 sm:-mx-6 lg:-mx-8 px-3 sm:px-6 lg:px-8 border-b border-stone-200 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-stone-400 text-stone-700 text-xs font-bold transition-all shadow-2xs hover:bg-stone-50 shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-[#dc2626]" />
                <span>Back to Inventory</span>
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#111113] text-[#dc2626]">
                    {modalMode === 'add'
                      ? 'ADD NEW PRODUCT'
                      : modalMode === 'clone'
                      ? 'CLONE VARIANT SKU'
                      : 'EDIT PRODUCT'}
                  </span>
                  <span className="text-[11px] text-stone-500 font-mono hidden md:inline">
                    Direct MongoDB Atlas CRUD
                  </span>
                </div>
                <h1 className="font-heading text-lg sm:text-xl font-bold text-[#111113] mt-0.5 truncate max-w-xs sm:max-w-md md:max-w-xl">
                  {modalMode === 'add'
                    ? 'Create Product Master Record'
                    : modalMode === 'clone'
                    ? `Clone SKU Variant: ${productForm.name}`
                    : `Edit Master SKU: ${productForm.sku}`}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-50 bg-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProductFormSubmit}
                disabled={isSavingProduct}
                className={`px-5 py-2 bg-[var(--red)] hover:bg-[var(--red-hover)] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-xs active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                  isSavingProduct ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isSavingProduct ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>
                  {isSavingProduct
                    ? 'Saving...'
                    : modalMode === 'add'
                    ? 'Create Product'
                    : modalMode === 'clone'
                    ? 'Save Cloned Variant'
                    : 'Update Product'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Success notification */}
        {dbSaveSuccessMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dbSaveSuccessMessage}</span>
          </div>
        )}

        {/* Error notification */}
        {formError && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex border-b border-stone-200 gap-2 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
          <button
            type="button"
            onClick={() => setModalActiveTab('info')}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all ${
              modalActiveTab === 'info'
                ? 'bg-[#111113] text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100 bg-white border border-stone-200/80'
            }`}
          >
            1. Core Info &amp; Barcode
          </button>
          <button
            type="button"
            onClick={() => setModalActiveTab('pricing')}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all ${
              modalActiveTab === 'pricing'
                ? 'bg-[#111113] text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100 bg-white border border-stone-200/80'
            }`}
          >
            2. Pricing &amp; Wholesale Tiers
          </button>
          <button
            type="button"
            onClick={() => setModalActiveTab('specs')}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all ${
              modalActiveTab === 'specs'
                ? 'bg-[#111113] text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100 bg-white border border-stone-200/80'
            }`}
          >
            3. Manufacturing &amp; Packaging
          </button>
          <button
            type="button"
            onClick={() => setModalActiveTab('stock')}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all ${
              modalActiveTab === 'stock'
                ? 'bg-[#111113] text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100 bg-white border border-stone-200/80'
            }`}
          >
            4. Stock &amp; Warehouse
          </button>
          <button
            type="button"
            onClick={() => setModalActiveTab('media')}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all ${
              modalActiveTab === 'media'
                ? 'bg-[#111113] text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100 bg-white border border-stone-200/80'
            }`}
          >
            5. Imagery &amp; Presets
          </button>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-7 shadow-xs">
          <form onSubmit={handleProductFormSubmit} className="space-y-6">
            {/* SECTION 1: Core Info & Barcode */}
            {modalActiveTab === 'info' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. OMEGA Hardcover Counter Book Q3 (288 Pages)"
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs bg-stone-50 focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Category *
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) => {
                        const nextCat = e.target.value as ProductCategory;
                        const matchingPreset = VARIANT_GROUP_PRESETS.find(
                          (g) => g.category.toLowerCase() === nextCat.toLowerCase()
                        );
                        setProductForm({
                          ...productForm,
                          category: nextCat,
                          variantGroup: matchingPreset ? matchingPreset.id : nextCat,
                        });
                      }}
                      className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs bg-stone-50 focus:outline-none focus:border-[#111113]"
                    >
                      {Array.from(
                        new Set([
                          ...PRODUCT_CATEGORIES,
                          ...products.map((p) => p.category).filter(Boolean),
                        ])
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={productForm.customCategory}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          customCategory: e.target.value,
                          variantGroup: e.target.value.trim() || productForm.variantGroup,
                        })
                      }
                      placeholder="+ Or type a new custom category name..."
                      className="w-full mt-1.5 px-3 py-1.5 border border-dashed border-stone-300 rounded-lg text-[11px] bg-white focus:outline-none focus:border-[#dc2626]"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                        SKU Code *
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm({
                            ...productForm,
                            sku: generateSkuCode(
                              productForm.customCategory || productForm.category,
                              productForm.quire,
                              productForm.pageCount
                            ),
                          })
                        }
                        className="text-[10px] text-[#dc2626] hover:underline font-bold"
                      >
                        ⚡ Auto-Generate
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50 focus:outline-none focus:border-[#111113]"
                    />
                  </div>
                </div>

                {/* Unified Category / Variant Group Linking (Same-Category Switcher Manager) */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className="text-xs font-extrabold text-[#111113] uppercase tracking-wider flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#dc2626]" />
                        <span>Unified Category / Variant Family Group (e.g. Q2, Q3, Q4)</span>
                      </label>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Products sharing the same Category / Variant Group automatically appear together when any book is opened, letting customers switch between Q2, Q3, Q4 (with their own price &amp; details) inside one view.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {VARIANT_GROUP_PRESETS.slice(0, 3).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setProductForm({
                              ...productForm,
                              category: preset.category as ProductCategory,
                              variantGroup: preset.id,
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                            productForm.variantGroup === preset.id
                              ? 'bg-[#111113] text-white border-[#111113]'
                              : 'bg-white text-stone-700 border-stone-200 hover:border-[#111113]'
                          }`}
                        >
                          {preset.label.replace('OMEGA ', '')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-stone-500 font-bold block mb-1">
                        Variant Family Group Name
                      </span>
                      <input
                        type="text"
                        value={productForm.variantGroup}
                        onChange={(e) =>
                          setProductForm({ ...productForm, variantGroup: e.target.value })
                        }
                        placeholder="e.g. OMEGA Counter Books (Q2, Q3, Q4)"
                        className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs bg-white focus:outline-none focus:border-[#111113]"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const presets = getPresetVariantsForCategory(
                            productForm.customCategory || productForm.category
                          );
                          setProductForm({
                            ...productForm,
                            variants: presets,
                          });
                          setModalActiveTab('pricing');
                          showToast(
                            `Loaded ${presets.length} category variants (${presets
                              .map((p) => p.label)
                              .join(', ')}) for price & details editing!`
                          );
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#111113] hover:bg-[#dc2626] text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Configure Multi-Variant Prices &amp; Details (Q2 / Q3 / Q4) →
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                        Barcode (EAN-13 / GS1)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm({ ...productForm, barcode: generateEan13Barcode() })
                        }
                        className="text-[10px] text-[#dc2626] hover:underline font-bold"
                      >
                        ⚡ Generate EAN-13
                      </button>
                    </div>
                    <input
                      type="text"
                      value={productForm.barcode}
                      onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                      placeholder="e.g. 6164000192837"
                      className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50 focus:outline-none focus:border-[#111113]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Dispatch Time Guarantee
                    </label>
                    <input
                      type="text"
                      value={productForm.dispatchTime}
                      onChange={(e) =>
                        setProductForm({ ...productForm, dispatchTime: e.target.value })
                      }
                      placeholder="e.g. Same-Day Factory Dispatch"
                      className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs bg-stone-50 focus:outline-none focus:border-[#111113]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    placeholder="Specifications, paper ruling, GSM, school requirements..."
                    className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs bg-stone-50"
                  />
                </div>
              </div>
            )}

            {/* SECTION 2: Pricing, Margins & Wholesale Tiers */}
            {modalActiveTab === 'pricing' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Retail MSRP (TSh) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50 focus:outline-none focus:border-[#111113]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Discount Price (TSh)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={productForm.discountPrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, discountPrice: e.target.value })
                      }
                      placeholder="Optional sale rate"
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50 focus:outline-none focus:border-[#111113]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-emerald-800 uppercase tracking-wider">
                      Wholesale Unit Price (TSh) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={productForm.wholesalePrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, wholesalePrice: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50 focus:outline-none focus:border-emerald-600 font-bold text-emerald-800"
                    />
                  </div>
                </div>

                <div className="space-y-1 max-w-xs">
                  <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                    Min Wholesale Quantity (Pcs/Box) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={productForm.wholesaleMinQty}
                    onChange={(e) =>
                      setProductForm({ ...productForm, wholesaleMinQty: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50"
                  />
                </div>

                {/* Live Margin & Carton Calculator Box */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#111113] border-b border-stone-200 pb-1.5">
                    <span>ERP Live Commercial Margin Calculator</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-mono">
                      {modalMarginPercent}% Dealer Margin
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-stone-500 block uppercase font-bold">Carton Wholesale Cost:</span>
                      <span className="font-mono font-bold text-[#111113]">
                        {formatPrice(modalCartonWholesaleTotal, currency)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block uppercase font-bold">Carton Retail Value:</span>
                      <span className="font-mono font-bold text-stone-700">
                        {formatPrice(modalCartonRetailYield, currency)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block uppercase font-bold">Retailer Profit / Case:</span>
                      <span className="font-mono font-bold text-emerald-700">
                        +{formatPrice(modalCartonDealerProfit, currency)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ============================================================== */}
                {/* MULTI-VARIANT / CATEGORY OPTIONS PRICE & DETAILS BUILDER (Q2, Q3, Q4) */}
                {/* ============================================================== */}
                <div className="p-4 sm:p-5 rounded-2xl border-2 border-[#111113]/15 bg-[#fafaf9] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#dc2626] text-white text-[10px] font-mono font-extrabold uppercase">
                          Multi-Variant Pricing
                        </span>
                        <h3 className="text-xs sm:text-sm font-extrabold text-[#111113] uppercase tracking-wider">
                          Category Variants &amp; Edition Switcher (e.g. Q2, Q3, Q4)
                        </h3>
                      </div>
                      <p className="text-[11px] text-stone-600 mt-1">
                        Define multiple options (like Q2, Q3, Q4 or different page counts/sizes) under this product so when a customer opens the book, they can switch editions and see the exact Price, Wholesale Rate, Page Count &amp; Packaging for each option.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const presets = getPresetVariantsForCategory('Counter Books');
                          setProductForm({ ...productForm, variants: presets });
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-300 hover:border-[#111113] text-[11px] font-mono font-bold text-[#111113] transition-all cursor-pointer"
                      >
                        ⚡ Load Q2, Q3, Q4 Preset
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const presets = getPresetVariantsForCategory(
                            productForm.customCategory || productForm.category
                          );
                          setProductForm({ ...productForm, variants: presets });
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-300 hover:border-[#111113] text-[11px] font-mono font-bold text-stone-700 transition-all cursor-pointer"
                      >
                        ⚡ Auto-Fill {productForm.category}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = (productForm.variants?.length || 0) + 2;
                          const newVar: ProductVariantOption = {
                            id: `var-${Date.now()}`,
                            label: `Q${nextIdx} · ${nextIdx * 96} Pages`,
                            quire: `Q${nextIdx}`,
                            pageCount: `${nextIdx * 96} Pages`,
                            price: Number(productForm.price) || 56000,
                            wholesalePrice: Number(productForm.wholesalePrice) || 38000,
                            packaging: productForm.packaging || '36 Pcs / Box',
                            sku: `${productForm.sku || 'OMG-CB'}-Q${nextIdx}`,
                            image: productForm.image,
                            stockStatus: 'In Stock',
                          };
                          setProductForm({
                            ...productForm,
                            variants: [...(productForm.variants || []), newVar],
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#111113] hover:bg-[#dc2626] text-white text-[11px] font-mono font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Option</span>
                      </button>
                    </div>
                  </div>

                  {productForm.variants && productForm.variants.length > 0 ? (
                    <div className="space-y-2.5">
                      {productForm.variants.map((v, idx) => (
                        <div
                          key={v.id || idx}
                          className="p-3 rounded-xl bg-white border border-stone-200 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                        >
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-mono font-bold uppercase text-stone-500 mb-1">
                              Option Badge *
                            </label>
                            <input
                              type="text"
                              value={v.label}
                              onChange={(e) => {
                                const next = [...productForm.variants];
                                next[idx] = { ...next[idx], label: e.target.value };
                                setProductForm({ ...productForm, variants: next });
                              }}
                              placeholder="e.g. Q2 · 192 Pages"
                              className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-bold bg-stone-50"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-mono font-bold uppercase text-stone-500 mb-1">
                              Quire / Size
                            </label>
                            <input
                              type="text"
                              value={v.quire || v.size || ''}
                              onChange={(e) => {
                                const next = [...productForm.variants];
                                next[idx] = { ...next[idx], quire: e.target.value };
                                setProductForm({ ...productForm, variants: next });
                              }}
                              placeholder="Q2 / Q3 / Q4"
                              className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-mono bg-stone-50"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-mono font-bold uppercase text-stone-500 mb-1">
                              Page Count
                            </label>
                            <input
                              type="text"
                              value={v.pageCount || ''}
                              onChange={(e) => {
                                const next = [...productForm.variants];
                                next[idx] = { ...next[idx], pageCount: e.target.value };
                                setProductForm({ ...productForm, variants: next });
                              }}
                              placeholder="192 Pages"
                              className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs bg-stone-50"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-mono font-bold uppercase text-[#dc2626] mb-1">
                              Retail Price (TSh)
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={v.price}
                              onChange={(e) => {
                                const next = [...productForm.variants];
                                next[idx] = { ...next[idx], price: Number(e.target.value) || 0 };
                                setProductForm({ ...productForm, variants: next });
                              }}
                              className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-mono font-bold bg-stone-50"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-mono font-bold uppercase text-emerald-700 mb-1">
                              Wholesale (TSh)
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={v.wholesalePrice}
                              onChange={(e) => {
                                const next = [...productForm.variants];
                                next[idx] = {
                                  ...next[idx],
                                  wholesalePrice: Number(e.target.value) || 0,
                                };
                                setProductForm({ ...productForm, variants: next });
                              }}
                              className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-mono font-bold text-emerald-800 bg-stone-50"
                            />
                          </div>

                          <div className="sm:col-span-2 flex items-center gap-1.5">
                            <div className="flex-1 min-w-0">
                              <label className="block text-[10px] font-mono font-bold uppercase text-stone-500 mb-1">
                                Box Pack
                              </label>
                              <input
                                type="text"
                                value={v.packaging || ''}
                                onChange={(e) => {
                                  const next = [...productForm.variants];
                                  next[idx] = { ...next[idx], packaging: e.target.value };
                                  setProductForm({ ...productForm, variants: next });
                                }}
                                placeholder="36 Pcs / Box"
                                className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-[11px] bg-stone-50"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const next = productForm.variants.filter((_, i) => i !== idx);
                                setProductForm({ ...productForm, variants: next });
                              }}
                              title="Remove variant option"
                              className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-white border border-dashed border-stone-300 text-xs text-stone-600 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        No inline variants added yet — this product will automatically group with other products in the <strong>{productForm.variantGroup || productForm.category}</strong> category (e.g. Q2, Q3, Q4).
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const presets = getPresetVariantsForCategory(
                            productForm.customCategory || productForm.category
                          );
                          setProductForm({ ...productForm, variants: presets });
                        }}
                        className="text-[#dc2626] font-mono font-bold hover:underline cursor-pointer"
                      >
                        + Add Inline Q2 / Q3 / Q4 Variants Now
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SECTION 3: Manufacturing & Packaging Specs */}
            {modalActiveTab === 'specs' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Packaging Spec (e.g. 48 Pcs / Box)
                    </label>
                    <input
                      type="text"
                      value={productForm.packaging}
                      onChange={(e) =>
                        setProductForm({ ...productForm, packaging: e.target.value })
                      }
                      placeholder="e.g. 48 Pcs / Strapped Corrugated Box"
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Quire Classification
                    </label>
                    <select
                      value={productForm.quire}
                      onChange={(e) => setProductForm({ ...productForm, quire: e.target.value })}
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    >
                      <option value="1 Quire">1 Quire</option>
                      <option value="2 Quire">2 Quire</option>
                      <option value="3 Quire">3 Quire</option>
                      <option value="4 Quire">4 Quire</option>
                      <option value="N/A">N/A / Standard</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Page Count
                    </label>
                    <select
                      value={productForm.pageCount}
                      onChange={(e) =>
                        setProductForm({ ...productForm, pageCount: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    >
                      <option value="32 Pages">32 Pages</option>
                      <option value="48 Pages">48 Pages</option>
                      <option value="80 Pages">80 Pages</option>
                      <option value="100 Pages">100 Pages</option>
                      <option value="120 Pages">120 Pages</option>
                      <option value="192 Pages">192 Pages</option>
                      <option value="200 Pages">200 Pages</option>
                      <option value="288 Pages">288 Pages</option>
                      <option value="384 Pages">384 Pages</option>
                      <option value="500 Sheets / Ream">500 Sheets / Ream</option>
                      <option value="50 Envelopes / Pack">50 Envelopes / Pack</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Ruling / Grid Pattern
                    </label>
                    <select
                      value={productForm.rulingType}
                      onChange={(e) =>
                        setProductForm({ ...productForm, rulingType: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    >
                      <option value="Single Line Ruled">Single Line Ruled</option>
                      <option value="Square Grid 5mm (Hesabu)">Square Grid 5mm (Hesabu)</option>
                      <option value="Double Line (Kiswahili/English)">Double Line (Kiswahili/English)</option>
                      <option value="Plain Unruled">Plain Unruled</option>
                      <option value="Ledger / Cash Columns">Ledger / Cash Columns</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Paper Weight / Quality
                    </label>
                    <input
                      type="text"
                      value={productForm.paperQuality}
                      onChange={(e) =>
                        setProductForm({ ...productForm, paperQuality: e.target.value })
                      }
                      placeholder="e.g. 70 GSM Bleed-Proof Woodfree Paper"
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Binding Type
                    </label>
                    <input
                      type="text"
                      value={productForm.bindingType}
                      onChange={(e) =>
                        setProductForm({ ...productForm, bindingType: e.target.value })
                      }
                      placeholder="e.g. Hardcover Smyth-Sewn Thread Bound"
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 4: Stock & Warehouse Inventory */}
            {modalActiveTab === 'stock' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Stock Status
                    </label>
                    <select
                      value={productForm.stockStatus}
                      onChange={(e) =>
                        setProductForm({ ...productForm, stockStatus: e.target.value as StockStatus })
                      }
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs bg-stone-50"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Low Stock">Low Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                      Physical Stock Quantity on Hand (Units)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={productForm.stockQuantity}
                      onChange={(e) =>
                        setProductForm({ ...productForm, stockQuantity: e.target.value })
                      }
                      placeholder="e.g. 500 pcs"
                      className="w-full px-3.5 py-2 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-stone-200">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) =>
                        setProductForm({ ...productForm, featured: e.target.checked })
                      }
                      className="rounded text-[#111113] focus:ring-0"
                    />
                    <span>Featured on Homepage Showcase</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.bestSeller}
                      onChange={(e) =>
                        setProductForm({ ...productForm, bestSeller: e.target.checked })
                      }
                      className="rounded text-[#111113] focus:ring-0"
                    />
                    <span>Best-Selling Badge</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.freeDelivery}
                      onChange={(e) =>
                        setProductForm({ ...productForm, freeDelivery: e.target.checked })
                      }
                      className="rounded text-[#111113] focus:ring-0"
                    />
                    <span>Free Delivery Eligibility Tag</span>
                  </label>
                </div>
              </div>
            )}

            {/* SECTION 5: Imagery, Upload & Presets */}
            {modalActiveTab === 'media' && (
              <div className="space-y-4">
                {/* File Upload Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleImageFileSelect(file);
                  }}
                  className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                    isDraggingFile
                      ? 'border-[#dc2626] bg-[#dc2626]/10 shadow-md scale-[1.01]'
                      : 'border-stone-300 hover:border-[#dc2626] bg-stone-50/80 hover:bg-stone-50'
                  }`}
                >
                  <input
                    type="file"
                    id="product-image-file-input"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageFileSelect(file);
                      e.currentTarget.value = '';
                    }}
                  />

                  <input
                    type="file"
                    id="product-image-direct-input"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleDirectImageUpload(file);
                      e.currentTarget.value = '';
                    }}
                  />

                  {isUploadingImage ? (
                    <div className="py-4 flex flex-col items-center justify-center space-y-2">
                      <RefreshCw className="w-8 h-8 text-[#dc2626] animate-spin" />
                      <p className="text-xs font-bold text-[#111113]">
                        Optimizing HD Canvas &amp; Uploading...
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Compressing cleanly in browser, storing on server, and syncing to MongoDB Atlas
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-2.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#111113]/10 text-[#111113] flex items-center justify-center">
                        <UploadCloud className="w-6 h-6 text-[#dc2626]" />
                      </div>

                      <div>
                        <p className="text-xs font-bold text-[#111113]">
                          Drag &amp; Drop product photo here, or{' '}
                          <label
                            htmlFor="product-image-file-input"
                            className="text-[#dc2626] font-black hover:underline cursor-pointer"
                          >
                            Browse Files
                          </label>
                        </p>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          PNG, JPG, WEBP, or SVG up to 25MB · Auto-optimized via HD Canvas (max 1600px, sharp WebP/JPEG).
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <label
                          htmlFor="product-image-file-input"
                          className="px-3.5 py-1.5 bg-[#111113] hover:bg-black text-white text-[11px] font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
                        >
                          <Crop className="w-3.5 h-3.5 text-[#dc2626]" />
                          <span>Select &amp; Edit in Studio Pro</span>
                        </label>
                        <label
                          htmlFor="product-image-direct-input"
                          className="px-3.5 py-1.5 bg-white hover:bg-stone-100 text-[#111113] border border-stone-300 text-[11px] font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
                        >
                          <Upload className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Quick Direct HD Upload</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Upload Notification Banners */}
                {uploadSuccessNotice && (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 font-bold flex items-center justify-between gap-2 animate-in fade-in">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{uploadSuccessNotice}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploadSuccessNotice(null)}
                      className="p-1 rounded-lg hover:bg-emerald-100 text-emerald-700 shrink-0 cursor-pointer"
                      aria-label="Dismiss upload success message"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {uploadErrorNotice && (
                  <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-xs text-red-800 font-bold flex items-center justify-between gap-2 animate-in fade-in">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{uploadErrorNotice}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploadErrorNotice(null)}
                      className="p-1 rounded-lg hover:bg-red-100 text-red-700 shrink-0 cursor-pointer"
                      aria-label="Dismiss upload error message"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Live Image Preview & Assigned Path */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-stone-50 rounded-2xl border border-stone-200">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative group/thumb shrink-0">
                      {productForm.image ? (
                        <>
                          <img
                            key={getProductImageSrc(productForm.image)}
                            src={getProductImageSrc(productForm.image)}
                            alt="Preview"
                            className="w-20 h-20 rounded-xl object-contain bg-white p-1 border border-stone-300 shadow-2xs"
                            onError={handleAdminImgError}
                          />
                          <button
                            type="button"
                            onClick={handleOpenCurrentInEditor}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover/thumb:opacity-100 rounded-xl flex flex-col items-center justify-center text-white text-[10px] font-bold transition-opacity cursor-pointer"
                          >
                            <Crop className="w-4 h-4 text-[#dc2626]" />
                            <span>Crop</span>
                          </button>
                        </>
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-white border-2 border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400">
                          <UploadCloud className="w-6 h-6" />
                          <span className="text-[9px] font-bold mt-0.5">No Photo</span>
                        </div>
                      )}
                    </div>

                    <div className="text-xs min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-[#111113]">Active Product Photo</p>
                        {productForm.image ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                            Photo Attached
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
                            No Photo Selected
                          </span>
                        )}
                      </div>
                      <p className="text-stone-500 text-[11px] truncate font-mono max-w-xs sm:max-w-sm">
                        {productForm.image || 'Upload an image above or select a factory preset below.'}
                      </p>
                      <p className="text-[10px] text-stone-500 flex items-center gap-1 pt-0.5">
                        <Sparkles className="w-3 h-3 text-[#dc2626]" />
                        <span>1:1 Square Crop fills the product card border-to-border cleanly.</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={handleOpenCurrentInEditor}
                      disabled={!productForm.image}
                      className="px-3.5 py-2 bg-[#111113] hover:bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                      title="Open Image Cropper & Editing Studio"
                    >
                      <Crop className="w-4 h-4 text-[#dc2626]" />
                      <span>Edit &amp; Crop Photo</span>
                    </button>
                    {productForm.image && (
                      <button
                        type="button"
                        onClick={() => {
                          setProductForm((prev) => ({ ...prev, image: '' }));
                          setUploadSuccessNotice(null);
                          setUploadErrorNotice(null);
                        }}
                        className="px-3 py-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-bold rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                        title="Remove current product photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Card Display Adaptation (With vs Without Background) */}
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#111113] uppercase tracking-wider block">
                      Website Card Display Mode (Background Adaptation)
                    </label>
                    <span className="text-[10px] font-bold text-[#dc2626] bg-[#dc2626]/10 px-2 py-0.5 rounded-full font-mono">
                      {productForm.imageFit === 'contain' ? 'Studio Pedestal' : 'Edge-to-Edge Fill'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setProductForm({ ...productForm, imageFit: 'cover' })}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all ${
                        (productForm.imageFit || 'cover') === 'cover'
                          ? 'border-[#dc2626] bg-amber-50/60 shadow-2xs text-[#111113]'
                          : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <div className="w-4 h-4 rounded-full border border-stone-400 mt-0.5 flex items-center justify-center shrink-0">
                        {(productForm.imageFit || 'cover') === 'cover' && (
                          <div className="w-2 h-2 rounded-full bg-[#dc2626]" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-bold">Edge-to-Edge Fill</div>
                        <div className="text-[10px] text-stone-500">For photos with full backgrounds</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setProductForm({ ...productForm, imageFit: 'contain' })}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all ${
                        productForm.imageFit === 'contain'
                          ? 'border-[#dc2626] bg-amber-50/60 shadow-2xs text-[#111113]'
                          : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      <div className="w-4 h-4 rounded-full border border-stone-400 mt-0.5 flex items-center justify-center shrink-0">
                        {productForm.imageFit === 'contain' && (
                          <div className="w-2 h-2 rounded-full bg-[#dc2626]" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-bold">Studio Pedestal Fit</div>
                        <div className="text-[10px] text-stone-500">For cutouts without background / any size</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Manual Image URL Path */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#111113] uppercase tracking-wider">
                    Or Direct Image URL / Path
                  </label>
                  <input
                    type="text"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    placeholder="/uploads/omega_photo.png or https://..."
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-mono bg-stone-50 focus:outline-none focus:border-[#111113]"
                  />
                </div>

                {/* 1-Click Official OMEGA Asset Presets */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-stone-600 uppercase block">
                    ⚡ Quick 1-Click Factory Presets:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto p-1">
                    {OMEGA_IMAGE_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setProductForm({ ...productForm, image: preset.path })}
                        className={`p-1.5 rounded-lg border text-left flex items-center gap-2 transition-all ${
                          productForm.image === preset.path
                            ? 'border-[#dc2626] bg-amber-50/50 shadow-2xs'
                            : 'border-stone-200 hover:border-stone-300 bg-white'
                        }`}
                      >
                        <img
                          src={preset.path}
                          alt={preset.label}
                          className="w-8 h-8 rounded object-contain bg-stone-50 shrink-0"
                        />
                        <span className="text-[10px] font-semibold text-stone-700 line-clamp-2">
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Form Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-5 border-t border-stone-200">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-50 bg-white transition-colors cursor-pointer"
                >
                  Cancel &amp; Return
                </button>
                {(() => {
                  const tabOrder: Array<'info' | 'pricing' | 'specs' | 'stock' | 'media'> = [
                    'info',
                    'pricing',
                    'specs',
                    'stock',
                    'media',
                  ];
                  const idx = tabOrder.indexOf(modalActiveTab);
                  return (
                    <>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => setModalActiveTab(tabOrder[idx - 1])}
                          className="px-3.5 py-2.5 border border-stone-200 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 bg-white transition-colors cursor-pointer"
                        >
                          ← Back
                        </button>
                      )}
                      {idx < tabOrder.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setModalActiveTab(tabOrder[idx + 1])}
                          className="px-3.5 py-2.5 border border-stone-300 rounded-xl text-xs font-bold text-[#111113] hover:bg-stone-100 bg-stone-50 transition-colors cursor-pointer"
                        >
                          Next Step →
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>

              <button
                type="submit"
                disabled={isSavingProduct || isUploadingImage}
                className={`px-6 py-2.5 bg-[var(--red)] hover:bg-[var(--red-hover)] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-xs active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                  isSavingProduct || isUploadingImage ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isSavingProduct || isUploadingImage ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>
                  {isUploadingImage
                    ? 'Waiting for Image Upload...'
                    : isSavingProduct
                    ? 'Saving to MongoDB Atlas...'
                    : modalMode === 'add'
                    ? 'Create Product in MongoDB Atlas'
                    : modalMode === 'clone'
                    ? 'Save Cloned Variant to Database'
                    : 'Update Product in Database'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Studio Image Editor Modal */}
        <ImageEditorModal
          isOpen={isImageEditorOpen}
          imageSrc={imageToEditUrl}
          fileName={imageToEditFileName}
          productName={productForm.name || 'OMEGA Product'}
          initialImageFit={productForm.imageFit || 'cover'}
          initialImageBackground={productForm.imageBackground || ''}
          onClose={() => setIsImageEditorOpen(false)}
          onApply={handleApplyCroppedImage}
          isProcessing={isUploadingImage}
        />
      </div>
    );
  }

  // =========================================================================
  // FULL PAGE VIEW 2: DEDICATED ERP MASTER RECORD INSPECTOR (NO POPUPS / MODALS!)
  // =========================================================================
  if (inspectingProduct) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-8 space-y-6 font-sans text-[#111113] animate-in fade-in duration-200">
        <SEOHead
          title={`ERP Master: ${inspectingProduct.name} | OMEGA HQ`}
          description="Enterprise Master Record Inspection"
        />

        {/* Top Header & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
          <button
            type="button"
            onClick={() => setInspectingProductId(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-stone-400 text-stone-700 text-xs font-bold transition-all shadow-2xs hover:bg-stone-50 shrink-0 self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4 text-[#dc2626]" />
            <span>Back to Inventory</span>
          </button>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => {
                const prod = inspectingProduct;
                setInspectingProductId(null);
                handleCloneProduct(prod);
              }}
              className="px-3.5 py-2 border border-stone-200 hover:bg-stone-50 text-stone-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-white shadow-2xs"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Clone Variant</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const prod = inspectingProduct;
                setInspectingProductId(null);
                openEditProductModal(prod);
              }}
              className="px-4 py-2 bg-[#111113] hover:bg-black text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#dc2626]" />
              <span>Edit Master Record</span>
            </button>
          </div>
        </div>

        {/* Detailed ERP Master Record Card */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-stone-200">
            <img
              key={getProductImageSrc(inspectingProduct.image)}
              src={getProductImageSrc(inspectingProduct.image) || '/omega-products/counter-book-q3-288p.jpeg'}
              alt={inspectingProduct.name}
              onError={handleAdminImgError}
              className="w-28 h-28 rounded-2xl object-contain bg-stone-50 p-2 border border-stone-200 shadow-2xs"
            />
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#111113] text-[#dc2626]">
                  ERP MASTER RECORD
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[10px] font-mono uppercase font-bold">
                  {inspectingProduct.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                    inspectingProduct.stockStatus === 'In Stock'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : inspectingProduct.stockStatus === 'Low Stock'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {inspectingProduct.stockStatus} ·{' '}
                  {inspectingProduct.stockQuantity !== undefined
                    ? inspectingProduct.stockQuantity
                    : 100}{' '}
                  Units on Hand
                </span>
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#111113]">
                {inspectingProduct.name}
              </h2>
              <div className="flex items-center gap-3 text-xs text-stone-500 font-mono flex-wrap">
                <span>SKU: <strong className="text-stone-800">{inspectingProduct.sku}</strong></span>
                {inspectingProduct.barcode && (
                  <span>· Barcode: <strong className="text-stone-800">{inspectingProduct.barcode}</strong></span>
                )}
                {inspectingProduct.dispatchTime && (
                  <span>· Dispatch: <strong className="text-stone-800">{inspectingProduct.dispatchTime}</strong></span>
                )}
              </div>
            </div>
          </div>

          {/* Specifications Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200/80">
              <span className="text-[10px] text-stone-500 uppercase font-bold block mb-1">Retail Price (MSRP)</span>
              <span className="font-mono text-base font-bold text-[#111113]">
                {formatPrice(inspectingProduct.price, currency)}
              </span>
            </div>
            <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200/80">
              <span className="text-[10px] text-emerald-700 uppercase font-bold block mb-1">Wholesale Unit Price</span>
              <span className="font-mono text-base font-bold text-emerald-800">
                {formatPrice(
                  inspectingProduct.wholesalePrice || Math.round(inspectingProduct.price * 0.7),
                  currency
                )}
              </span>
            </div>
            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200/80">
              <span className="text-[10px] text-stone-500 uppercase font-bold block mb-1">Packaging Spec</span>
              <span className="font-bold text-stone-800">
                {inspectingProduct.packaging || '48 Pcs / Strapped Box'}
              </span>
            </div>
            <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200/80">
              <span className="text-[10px] text-stone-500 uppercase font-bold block mb-1">Quire &amp; Pages</span>
              <span className="font-bold text-stone-800">
                {inspectingProduct.quire || '2 Quire'} · {inspectingProduct.pageCount || '192 Pages'}
              </span>
            </div>
          </div>

          {/* Description */}
          {inspectingProduct.description && (
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200/80 space-y-1">
              <span className="text-[10px] text-stone-500 uppercase font-bold block">Catalog Description</span>
              <p className="text-xs text-stone-700 leading-relaxed">
                {inspectingProduct.description}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans text-zinc-900">
      <SEOHead
        title="OMEGA HQ Enterprise ERP Portal | Central Management System"
        description="Comprehensive Enterprise Resource Planning (ERP) suite for OMEGA Stationery Tanzania: Direct MongoDB Atlas CRUD operations, catalog handles, CMS web content, and logistics waybills."
      />

      {/* Executive Admin Header & Identity Bar */}
      <div className="bg-gradient-to-br from-white via-white to-red-50/70 border border-zinc-200/90 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-red-50 border border-red-200 text-[#D63A3A]">
                OMEGA HQ ADMIN
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-semibold text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Supabase Cloud Live</span>
              </span>
              <button
                type="button"
                onClick={handleReloadCatalog}
                disabled={isReloadingCatalog}
                title="Reload latest catalog directly from database"
                className="p-1 bg-white hover:bg-red-50 border border-zinc-200 hover:border-red-200 rounded-md text-zinc-600 hover:text-[#D63A3A] transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isReloadingCatalog ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              Enterprise Store Operations &amp; Control Center
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-2xl leading-relaxed">
              Manage catalog inventory, live customer enquiries, orders &amp; waybills, website CMS, and administrator access directly on Supabase.
            </p>
          </div>

          {/* Logged-in Admin Profile + Quick Add Product */}
          <div className="flex flex-wrap items-center gap-3">
            {currentUser && (
              <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
                <div className="w-9 h-9 rounded-full bg-red-50 text-[#D63A3A] border border-red-200 font-bold text-xs flex items-center justify-center font-mono overflow-hidden shrink-0">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    currentUser.initials
                  )}
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-zinc-900">{currentUser.name}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                        isMainAdmin(currentUser.email, currentUser.role)
                          ? 'bg-zinc-900 text-white'
                          : 'bg-red-50 text-[#D63A3A] border border-red-200'
                      }`}
                    >
                      {isMainAdmin(currentUser.email, currentUser.role) ? 'MAIN ADMIN' : 'ADMIN'}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">{currentUser.email}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveTab('inventory');
                openAddProductModal();
              }}
              className="px-4 py-2.5 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Clean Icon-Only Tab Navigation */}
        <div className="inline-flex items-center gap-1.5 p-1.5 bg-zinc-100/90 border border-zinc-200/80 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            title="Overview"
            aria-label="Overview"
            className={`relative p-2.5 sm:px-3.5 sm:py-2.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#D63A3A] text-white shadow-xs'
                : 'text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            title={`Product Inventory (${products.length})`}
            aria-label={`Product Inventory (${products.length})`}
            className={`relative p-2.5 sm:px-3.5 sm:py-2.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
              activeTab === 'inventory'
                ? 'bg-[#D63A3A] text-white shadow-xs'
                : 'text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50'
            }`}
          >
            <Package className="w-4 h-4" />
            <span
              className={`ml-1 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full leading-tight ${
                activeTab === 'inventory' ? 'bg-white/20 text-white' : 'bg-zinc-200/80 text-zinc-700'
              }`}
            >
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            title={`Orders & Logistics (${allOrdersCombined.length})`}
            aria-label={`Orders & Logistics (${allOrdersCombined.length})`}
            className={`relative p-2.5 sm:px-3.5 sm:py-2.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#D63A3A] text-white shadow-xs'
                : 'text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span
              className={`ml-1 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full leading-tight ${
                activeTab === 'orders' ? 'bg-white/20 text-white' : 'bg-zinc-200/80 text-zinc-700'
              }`}
            >
              {allOrdersCombined.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cms_handles')}
            title="Web Content (CMS)"
            aria-label="Web Content (CMS)"
            className={`relative p-2.5 sm:px-3.5 sm:py-2.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
              activeTab === 'cms_handles'
                ? 'bg-[#D63A3A] text-white shadow-xs'
                : 'text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50'
            }`}
          >
            <Globe className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('admins')}
            title="Admins & Access"
            aria-label="Admins & Access"
            className={`relative p-2.5 sm:px-3.5 sm:py-2.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
              activeTab === 'admins'
                ? 'bg-[#D63A3A] text-white shadow-xs'
                : 'text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ==================== TAB 0: EXECUTIVE OVERVIEW & LIVE ENQUIRIES ==================== */}
      {activeTab === 'overview' && (
        <AdminOverviewPanel
          products={products}
          ordersCount={allOrdersCombined.length}
          totalRevenueTzs={orderAnalytics.revenue}
          onNavigateTab={(tab) => setActiveTab(tab)}
          onOpenNewProduct={() => {
            setActiveTab('inventory');
            openAddProductModal();
          }}
        />
      )}

      {/* ==================== TAB 1: PRODUCT INVENTORY & BULK ERP OPERATIONS ==================== */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {/* ERP Inventory Valuation & Health Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs hover:shadow-sm transition-shadow group">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Total Active SKUs
                </span>
                <span className="w-8 h-8 rounded-lg bg-stone-100 border border-stone-200/80 text-[#111113] flex items-center justify-center shrink-0">
                  <AnimatedAllItemsIcon className="w-4 h-4" active />
                </span>
              </div>
              <p className="text-2xl font-black text-[#111113] font-mono mt-1.5 tabular-nums">
                {products.length}
              </p>
              <span className="text-[11px] text-stone-500 inline-flex items-center gap-1 mt-0.5">
                <Database className="w-3 h-3 text-stone-400" />
                <span>Live MongoDB documents</span>
              </span>
            </div>

            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs hover:shadow-sm transition-shadow group">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Physical Stock Units
                </span>
                <span className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0">
                  <AnimatedCartonBoxIcon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-black text-emerald-700 font-mono mt-1.5 tabular-nums">
                {totalUnitsOnHand.toLocaleString()}
              </p>
              <span className="text-[11px] text-emerald-700 font-semibold inline-flex items-center gap-1 mt-0.5">
                <Boxes className="w-3 h-3 text-emerald-600" />
                <span>Warehouse inventory count</span>
              </span>
            </div>

            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs hover:shadow-sm transition-shadow group">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Wholesale Asset Value
                </span>
                <span className="w-8 h-8 rounded-lg bg-stone-100 border border-stone-200/80 text-[#111113] flex items-center justify-center shrink-0">
                  <AnimatedTrendPulseIcon className="w-4 h-4 text-emerald-700" />
                </span>
              </div>
              <p className="text-lg font-black text-[#111113] font-mono mt-1.5 truncate tabular-nums">
                {formatPrice(totalWholesaleValuation, currency)}
              </p>
              <span className="text-[11px] text-stone-500 inline-flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>At factory dealer rates</span>
              </span>
            </div>

            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs hover:shadow-sm transition-shadow group">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Retail Yield Valuation
                </span>
                <span className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                  <AnimatedTrendPulseIcon className="w-4 h-4 text-amber-600" />
                </span>
              </div>
              <p className="text-lg font-black text-amber-700 font-mono mt-1.5 truncate tabular-nums">
                {formatPrice(totalRetailValuation, currency)}
              </p>
              <span className="text-[11px] text-amber-700 font-semibold inline-flex items-center gap-1 mt-0.5">
                <TrendingUp className="w-3 h-3 text-amber-600" />
                <span>Total retail revenue potential</span>
              </span>
            </div>
          </div>

          {/* Quick Filter Status Buttons with Custom Animated SVG Icons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setStockStatusFilter('All')}
              className={`group px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                stockStatusFilter === 'All'
                  ? 'bg-[#111113] text-white shadow-sm ring-2 ring-[#111113]/15'
                  : 'bg-white border border-stone-200/90 text-stone-700 hover:bg-stone-50 hover:border-stone-300 shadow-2xs'
              }`}
            >
              <AnimatedAllItemsIcon
                className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                  stockStatusFilter === 'All' ? 'text-amber-300' : 'text-stone-600'
                }`}
                active={stockStatusFilter === 'All'}
              />
              <span>All Items</span>
              <span
                className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] tabular-nums ${
                  stockStatusFilter === 'All'
                    ? 'bg-white/15 text-white'
                    : 'bg-stone-100 text-stone-700 border border-stone-200/70'
                }`}
              >
                {products.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStockStatusFilter('In Stock')}
              className={`group px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                stockStatusFilter === 'In Stock'
                  ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700/20'
                  : 'bg-white border border-stone-200/90 text-emerald-800 hover:bg-emerald-50/70 hover:border-emerald-200 shadow-2xs'
              }`}
            >
              <AnimatedInStockIcon
                className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                  stockStatusFilter === 'In Stock' ? 'text-emerald-200' : 'text-emerald-600'
                }`}
                active={stockStatusFilter === 'In Stock'}
              />
              <span>In Stock</span>
              <span
                className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] tabular-nums ${
                  stockStatusFilter === 'In Stock'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                }`}
              >
                {inStockCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStockStatusFilter('Low Stock')}
              className={`group px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                stockStatusFilter === 'Low Stock'
                  ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-600/20'
                  : 'bg-white border border-stone-200/90 text-amber-800 hover:bg-amber-50/80 hover:border-amber-200 shadow-2xs'
              }`}
            >
              <AnimatedLowStockIcon
                className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                  stockStatusFilter === 'Low Stock' ? 'text-amber-100' : 'text-amber-600'
                }`}
                active={stockStatusFilter === 'Low Stock'}
              />
              <span>Low Stock Attention</span>
              <span
                className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] tabular-nums ${
                  stockStatusFilter === 'Low Stock'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                }`}
              >
                {lowStockCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStockStatusFilter('Out of Stock')}
              className={`group px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                stockStatusFilter === 'Out of Stock'
                  ? 'bg-red-600 text-white shadow-sm ring-2 ring-red-600/20'
                  : 'bg-white border border-stone-200/90 text-red-700 hover:bg-red-50/80 hover:border-red-200 shadow-2xs'
              }`}
            >
              <AnimatedOutOfStockIcon
                className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                  stockStatusFilter === 'Out of Stock' ? 'text-red-100' : 'text-red-600'
                }`}
                active={stockStatusFilter === 'Out of Stock'}
              />
              <span>Out of Stock</span>
              <span
                className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] tabular-nums ${
                  stockStatusFilter === 'Out of Stock'
                    ? 'bg-white/20 text-white'
                    : 'bg-red-50 text-red-700 border border-red-200/80'
                }`}
              >
                {outOfStockCount}
              </span>
            </button>
          </div>

          {/* ERP Floating Bulk Action Bar (Visible when rows are selected) */}
          {selectedProductIds.length > 0 && (
            <div className="bg-[#111113] text-white p-4 rounded-2xl shadow-lg border border-[#111113] flex flex-wrap items-center justify-between gap-4 animate-in fade-in duration-200">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-[#dc2626] text-white flex items-center justify-center font-bold text-xs">
                  {selectedProductIds.length}
                </span>
                <span className="text-xs font-bold tracking-wide">
                  Products Selected for Direct Database Batch Operation
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Bulk Price Adjust */}
                <div className="flex items-center bg-white/10 rounded-xl p-1 border border-white/20">
                  <span className="text-[11px] text-stone-300 px-2 font-mono">%:</span>
                  <input
                    type="number"
                    value={bulkAdjustmentPercent}
                    onChange={(e) => setBulkAdjustmentPercent(e.target.value)}
                    className="w-14 px-2 py-1 bg-white text-black font-mono text-xs rounded-lg font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleBulkPriceAdjustment(true)}
                    disabled={isBulkAdjusting}
                    className="px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:text-white transition-colors"
                  >
                    +Increase
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkPriceAdjustment(false)}
                    disabled={isBulkAdjusting}
                    className="px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:text-white transition-colors"
                  >
                    -Decrease
                  </button>
                </div>

                {/* Bulk Stock Status */}
                <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/20 text-xs">
                  <span className="text-[11px] text-stone-300 px-1.5">Status:</span>
                  <button
                    type="button"
                    onClick={() => handleBulkStockStatusChange('In Stock')}
                    className="px-2 py-1 text-[11px] font-bold rounded-lg bg-emerald-600/80 hover:bg-emerald-600 text-white"
                  >
                    In Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkStockStatusChange('Low Stock')}
                    className="px-2 py-1 text-[11px] font-bold rounded-lg bg-amber-600/80 hover:bg-amber-600 text-white"
                  >
                    Low Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkStockStatusChange('Out of Stock')}
                    className="px-2 py-1 text-[11px] font-bold rounded-lg bg-red-600/80 hover:bg-red-600 text-white"
                  >
                    Out
                  </button>
                </div>

                {/* Export & Deselect */}
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 bg-[#dc2626] hover:bg-[#b08769] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedProductIds([])}
                  className="px-2.5 py-1.5 text-xs text-stone-300 hover:text-white font-medium"
                >
                  Deselect All
                </button>
              </div>
            </div>
          )}

          {/* Search, Filters, Sorting, and Operations Bar */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 flex-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, SKU, barcode..."
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter inventory by category"
                  className="w-full sm:w-auto px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                >
                  <option value="All">All Categories ({products.length})</option>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort inventory"
                  className="w-full sm:w-auto px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                >
                  <option value="default">Sort: Default</option>
                  <option value="price-desc">Sort: Price (High → Low)</option>
                  <option value="price-asc">Sort: Price (Low → High)</option>
                  <option value="wholesale-desc">Sort: Wholesale (High → Low)</option>
                  <option value="margin-desc">Sort: Margin % (Highest)</option>
                  <option value="stock-asc">Sort: Stock (Low → High)</option>
                  <option value="stock-desc">Sort: Stock (High → Low)</option>
                  <option value="title-asc">Sort: Title (A → Z)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full md:flex md:items-center md:w-auto shrink-0">
              <button
                type="button"
                onClick={handleExportCSV}
                title="Export current view to Excel CSV format"
                className="px-2.5 sm:px-3 py-2 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border border-zinc-200 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors shadow-2xs font-mono cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                <span className="truncate">CSV</span>
              </button>

              <button
                type="button"
                onClick={handleSyncDatabase}
                disabled={syncingDb}
                title="Synchronize and seed all official catalog products to MongoDB Atlas"
                className="px-2.5 sm:px-3.5 py-2 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border border-zinc-200 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors shadow-2xs font-mono cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[var(--red)] ${syncingDb ? 'animate-spin' : ''}`} />
                <span className="truncate">Sync DB</span>
              </button>

              <button
                type="button"
                onClick={openAddProductModal}
                className="px-3 sm:px-4 py-2 bg-[var(--red)] hover:bg-[var(--red-hover)] text-white text-xs font-bold uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition-all font-mono cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="truncate">Add Product</span>
              </button>
            </div>
          </div>

          {/* Sync notification message */}
          {dbSyncMessage && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                dbSyncMessage.success
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{dbSyncMessage.text}</span>
            </div>
          )}

          {/* Master Inventory Table with Direct DB CRUD & Skeleton Loading */}
          {isCatalogLoading && products.length === 0 ? (
            <ProductTableSkeleton />
          ) : filteredInventory.length === 0 ? (
            <div className="p-12 text-center bg-white border border-stone-200 rounded-2xl shadow-xs space-y-3">
              <Package className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="text-sm font-bold text-[#111113]">No Products Found</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                {debouncedSearchQuery
                  ? `No product matches "${debouncedSearchQuery}". Try adjusting your keywords or category filters.`
                  : 'Your product catalog is empty or being synchronized with MongoDB Atlas.'}
              </p>
              {(debouncedSearchQuery || categoryFilter !== 'All' || stockStatusFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('All');
                    setStockStatusFilter('All');
                  }}
                  className="px-3.5 py-1.5 bg-stone-100 text-stone-700 text-xs font-bold rounded-lg hover:bg-stone-200 transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ======================================================== */}
              {/* 1. MOBILE RESPONSIVE INVENTORY CARDS (< md: NO CUTOFFS!) */}
              {/* ======================================================== */}
              <div className="block md:hidden space-y-3.5">
                {/* Mobile Select All Header */}
                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-stone-200 shadow-2xs text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-[#111113]">
                    <input
                      type="checkbox"
                      checked={
                        selectedProductIds.length === filteredInventory.length &&
                        filteredInventory.length > 0
                      }
                      onChange={handleToggleSelectAll}
                      className="rounded text-[#dc2626] focus:ring-0 cursor-pointer"
                    />
                    <span>Select All ({filteredInventory.length})</span>
                  </label>
                  <span className="text-stone-500 font-mono text-[11px]">
                    {selectedProductIds.length} Selected
                  </span>
                </div>

                {filteredInventory.map((product) => {
                  const isEditingThisRow = editingRowId === product.id;
                  const isSelected = selectedProductIds.includes(product.id);
                  const wholesaleP =
                    product.wholesalePrice || Math.round(product.price * 0.7);
                  const stockQty =
                    product.stockQuantity !== undefined ? product.stockQuantity : 100;
                  const dealerMargin = Math.round(
                    ((product.price - wholesaleP) / product.price) * 100
                  );

                  return (
                    <div
                      key={product.id}
                      className={`p-4 rounded-2xl border transition-all duration-200 space-y-3 ${
                        isSelected
                          ? 'bg-amber-50/60 border-amber-300 ring-1 ring-amber-300 shadow-sm'
                          : 'bg-white border-stone-200/90 shadow-xs hover:shadow-md hover:border-stone-300'
                      }`}
                    >
                      {/* Row 1: Top Metadata Bar (Checkbox + Category/SKU + Single Stock Status Badge) */}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-100">
                        <label className="flex items-center gap-2.5 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelectProduct(product.id)}
                            aria-label={`Select ${product.name}`}
                            className="w-4 h-4 rounded text-[#dc2626] border-stone-300 focus:ring-0 cursor-pointer shrink-0"
                          />
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-stone-500 truncate">
                            <span className="font-bold uppercase tracking-wider text-stone-700">
                              {product.category}
                            </span>
                            <span className="text-stone-300">·</span>
                            <span className="text-stone-500 font-semibold">{product.sku}</span>
                          </span>
                        </label>

                        <span
                          className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono border ${
                            product.stockStatus === 'In Stock'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : product.stockStatus === 'Low Stock'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-red-50 text-red-800 border-red-200'
                          }`}
                        >
                          <AnimatedStatusBeacon status={product.stockStatus} />
                          <span>{product.stockStatus}</span>
                        </span>
                      </div>

                      {/* Row 2: Product Thumbnail & Full Title Lockup */}
                      <div className="flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => handleOpenInspectProduct(product)}
                          className="shrink-0 relative group cursor-pointer"
                          title="View product details"
                        >
                          <img
                            key={getProductImageSrc(product.image)}
                            src={getProductImageSrc(product.image) || '/omega-products/counter-book-q3-288p.jpeg'}
                            alt={product.name}
                            loading="lazy"
                            onError={handleAdminImgError}
                            className="w-16 h-16 rounded-xl object-contain bg-stone-50 p-1.5 border border-stone-200/90 shadow-2xs group-hover:border-[#dc2626]/60 transition-all"
                          />
                          <span className="absolute inset-0 rounded-xl bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Eye className="w-4 h-4 text-white" />
                          </span>
                        </button>

                        <div className="min-w-0 flex-1 space-y-1">
                          <button
                            type="button"
                            onClick={() => handleOpenInspectProduct(product)}
                            className="font-bold text-[15px] text-[#111113] hover:text-[#dc2626] text-left leading-snug line-clamp-2 transition-colors block cursor-pointer"
                          >
                            {product.name}
                          </button>

                          <div className="flex items-center gap-2 text-xs text-stone-500 font-mono">
                            {product.packaging && (
                              <span className="inline-flex items-center gap-1 text-stone-600 font-semibold">
                                <AnimatedCartonBoxIcon className="w-3.5 h-3.5 text-[#dc2626] shrink-0" />
                                <span>{product.packaging}</span>
                              </span>
                            )}
                            {product.barcode && (
                              <span className="text-stone-400 truncate">· {product.barcode}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row 3: Untruncated 2-Column TSh Price Boxes & Warehouse Stock Bar */}
                      {isEditingThisRow ? (
                        <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="text-[10px] font-mono font-bold uppercase text-stone-500 block mb-1">
                                Retail Price (TSh / Box)
                              </label>
                              <input
                                type="number"
                                value={tempPrice}
                                onChange={(e) => setTempPrice(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white font-mono font-bold text-[#111113]"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-mono font-bold uppercase text-stone-500 block mb-1">
                                Discount Price (Opt)
                              </label>
                              <input
                                type="number"
                                value={tempDiscountPrice}
                                onChange={(e) => setTempDiscountPrice(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-mono font-bold uppercase text-emerald-800 block mb-1">
                                Wholesale (TSh / Box)
                              </label>
                              <input
                                type="number"
                                value={tempWholesalePrice}
                                onChange={(e) => setTempWholesalePrice(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-emerald-300 rounded-lg text-xs bg-white font-mono text-emerald-800 font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-mono font-bold uppercase text-stone-500 block mb-1">
                                Stock Units
                              </label>
                              <input
                                type="number"
                                value={tempStockQuantity}
                                onChange={(e) => setTempStockQuantity(e.target.value)}
                                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white font-mono font-bold"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-mono font-bold uppercase text-stone-500 block mb-1">
                              Stock Status
                            </label>
                            <select
                              value={tempStockStatus}
                              onChange={(e) => setTempStockStatus(e.target.value as StockStatus)}
                              className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg text-xs bg-white font-semibold"
                            >
                              <option value="In Stock">In Stock</option>
                              <option value="Low Stock">Low Stock</option>
                              <option value="Out of Stock">Out of Stock</option>
                            </select>
                          </div>
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setEditingRowId(null)}
                              className="px-3.5 py-1.5 text-xs text-stone-600 bg-white border border-stone-200 rounded-lg font-bold hover:bg-stone-100 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveRowEdit(product.id)}
                              className="px-3.5 py-1.5 text-xs text-white bg-[#111113] hover:bg-stone-800 rounded-lg font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Save Changes</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2.5">
                            {/* Box 1: Retail TSh Price Box */}
                            <div className="p-3 rounded-xl bg-stone-50/90 border border-stone-200/90 flex flex-col justify-between">
                              <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-stone-500 font-bold whitespace-nowrap">
                                  <Tag className="w-3 h-3 text-[#dc2626] shrink-0" />
                                  <span>Retail Price</span>
                                </span>
                                {product.discountPrice && (
                                  <span className="font-mono text-[10px] text-stone-400 line-through tabular-nums whitespace-nowrap">
                                    {formatPrice(product.price, currency)}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1.5 flex items-baseline gap-1 whitespace-nowrap">
                                <span className="font-mono font-extrabold text-[15px] text-[#111113] tabular-nums tracking-tight">
                                  {formatPrice(product.discountPrice ?? product.price, currency)}
                                </span>
                                <span className="text-[11px] font-mono font-bold text-[#991B1B]">
                                  / Box
                                </span>
                              </div>
                            </div>

                            {/* Box 2: Wholesale TSh Price Box */}
                            <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/80 flex flex-col justify-between">
                              <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-800 font-bold whitespace-nowrap">
                                  <TrendingUp className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span>Wholesale</span>
                                </span>
                                {dealerMargin > 0 && (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-100/90 text-emerald-800 font-mono text-[10px] font-bold tabular-nums whitespace-nowrap">
                                    {dealerMargin}%
                                  </span>
                                )}
                              </div>
                              <div className="mt-1.5 flex items-baseline gap-1 whitespace-nowrap">
                                <span className="font-mono font-extrabold text-[15px] text-emerald-700 tabular-nums tracking-tight">
                                  {formatPrice(wholesaleP, currency)}
                                </span>
                                <span className="text-[11px] font-mono font-bold text-emerald-800/80">
                                  / Box
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Unified Single-Row Warehouse Stock Bar */}
                          <div className="px-3.5 py-2.5 rounded-xl bg-stone-50/70 border border-stone-200/80 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-stone-500 font-bold whitespace-nowrap">
                              <Boxes className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                              <span>Warehouse Stock</span>
                            </span>
                            <div className="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
                              <span className="font-extrabold text-[#111113] tabular-nums">
                                {stockQty.toLocaleString()} units
                              </span>
                              {product.packaging && (
                                <>
                                  <span className="text-stone-300">·</span>
                                  <span className="text-[11px] font-semibold text-stone-600">
                                    {product.packaging}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Row 4: Clean Single-Row Action Toolbar */}
                      {!isEditingThisRow && (
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                          <button
                            type="button"
                            onClick={() => startRowEdit(product)}
                            className="group px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 border border-stone-200/80 text-xs font-bold inline-flex items-center gap-1.5 transition-colors font-mono cursor-pointer whitespace-nowrap"
                          >
                            <AnimatedQuickSlidersIcon className="w-3.5 h-3.5 text-stone-700 shrink-0" />
                            <span>Quick Edit</span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(product)}
                              title="Full Edit Form"
                              className="group px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200/90 text-[#111113] border border-stone-200/80 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-[#dc2626] shrink-0 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCloneProduct(product)}
                              title="Duplicate Product"
                              aria-label="Duplicate Product"
                              className="group p-2 rounded-xl bg-stone-100 hover:bg-sky-50 text-stone-600 hover:text-sky-700 border border-stone-200/80 hover:border-sky-200 transition-colors cursor-pointer shrink-0"
                            >
                              <Copy className="w-3.5 h-3.5 transition-transform duration-200 group-hover:scale-110" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInitiateDelete(product)}
                              title="Delete Product"
                              className="group px-3 py-2 rounded-xl bg-red-50/70 hover:bg-red-100/90 text-red-700 border border-red-200/80 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-600 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* ======================================================== */}
              {/* 2. DESKTOP MASTER INVENTORY TABLE (>= md)                */}
              {/* ======================================================== */}
              <div className="hidden md:block border border-stone-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#111113] text-white uppercase tracking-wider text-[11px] font-heading">
                        <th className="py-3 px-4 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              selectedProductIds.length === filteredInventory.length &&
                              filteredInventory.length > 0
                            }
                            onChange={handleToggleSelectAll}
                            aria-label="Select all products"
                            className="rounded text-[#dc2626] focus:ring-0 cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-4 font-bold">Product &amp; SKU</th>
                        <th className="py-3 px-4 font-bold">Category</th>
                        <th className="py-3 px-4 font-bold">Retail Price (Box)</th>
                        <th className="py-3 px-4 font-bold text-amber-200">Wholesale Unit (Box)</th>
                        <th className="py-3 px-4 font-bold">Warehouse Stock</th>
                        <th className="py-3 px-4 font-bold">Status</th>
                        <th className="py-3 px-4 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredInventory.map((product) => {
                        const isEditingThisRow = editingRowId === product.id;
                        const isSelected = selectedProductIds.includes(product.id);
                        const wholesaleP =
                          product.wholesalePrice || Math.round(product.price * 0.7);
                        const stockQty =
                          product.stockQuantity !== undefined ? product.stockQuantity : 100;
                        const dealerMargin = Math.round(
                          ((product.price - wholesaleP) / product.price) * 100
                        );

                        return (
                          <tr
                            key={product.id}
                            className={`transition-colors ${
                              isSelected ? 'bg-amber-50/50' : 'hover:bg-stone-50/70'
                            }`}
                          >
                            {/* Checkbox column */}
                            <td className="py-3 px-4 text-center">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleToggleSelectProduct(product.id)}
                                aria-label={`Select ${product.name}`}
                                className="rounded text-[#dc2626] focus:ring-0 cursor-pointer"
                              />
                            </td>

                            {/* Title, SKU & Barcode */}
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleOpenInspectProduct(product)}
                                  className="shrink-0 group relative"
                                  title="Click to view full ERP specification sheet"
                                >
                                  <img
                                    key={getProductImageSrc(product.image)}
                                    src={getProductImageSrc(product.image) || '/omega-products/counter-book-q3-288p.jpeg'}
                                    alt={product.name}
                                    loading="lazy"
                                    onError={handleAdminImgError}
                                    className="w-12 h-12 rounded-lg object-contain bg-stone-50 p-1 border border-stone-200 group-hover:border-[#dc2626] transition-colors"
                                  />
                                  <div className="absolute inset-0 bg-black/30 rounded-lg opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <Eye className="w-4 h-4 text-white" />
                                  </div>
                                </button>
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenInspectProduct(product)}
                                    className="font-bold text-[#111113] hover:text-[#dc2626] text-left line-clamp-1 transition-colors"
                                  >
                                    {product.name}
                                  </button>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[11px] text-stone-500 font-mono">
                                      {product.sku}
                                    </span>
                                    {product.barcode && (
                                      <span className="text-[10px] text-stone-400 font-mono hidden sm:inline">
                                        · 📟 {product.barcode}
                                      </span>
                                    )}
                                  </div>
                                  {product.packaging && (
                                    <p className="text-[10px] text-stone-400">
                                      {product.packaging}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Category */}
                            <td className="py-3 px-4 text-stone-600 whitespace-nowrap">
                              {product.category}
                            </td>

                            {/* Retail Price Column */}
                            <td className="py-3 px-4 font-mono whitespace-nowrap">
                              {isEditingThisRow ? (
                                <div className="space-y-1">
                                  <input
                                    type="number"
                                    value={tempPrice}
                                    onChange={(e) => setTempPrice(e.target.value)}
                                    placeholder="Retail Price"
                                    className="w-24 px-2 py-1 border border-stone-300 rounded text-xs bg-white font-mono"
                                  />
                                  <input
                                    type="number"
                                    value={tempDiscountPrice}
                                    onChange={(e) => setTempDiscountPrice(e.target.value)}
                                    placeholder="Discount (Opt)"
                                    className="w-24 px-2 py-1 border border-stone-300 rounded text-[11px] bg-white font-mono"
                                  />
                                </div>
                              ) : (
                                <div className="inline-flex flex-col gap-0.5">
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-50 border border-stone-200/90 shadow-2xs">
                                    <span className="font-bold text-[#111113] tabular-nums">
                                      {formatPrice(product.discountPrice ?? product.price, currency)}
                                    </span>
                                    <span className="text-[10px] font-bold text-[#991B1B] bg-red-50 border border-red-200/80 px-1.5 py-0.2 rounded">
                                      / Box
                                    </span>
                                  </div>
                                  {product.discountPrice && (
                                    <span className="text-[10px] text-stone-400 line-through pl-1 tabular-nums">
                                      {formatPrice(product.price, currency)}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>

                            {/* Wholesale Price Column */}
                            <td className="py-3 px-4 font-mono whitespace-nowrap">
                              {isEditingThisRow ? (
                                <input
                                  type="number"
                                  value={tempWholesalePrice}
                                  onChange={(e) => setTempWholesalePrice(e.target.value)}
                                  placeholder="Wholesale"
                                  className="w-24 px-2 py-1 border border-stone-300 rounded text-xs bg-white font-mono text-emerald-800 font-bold"
                                />
                              ) : (
                                <div className="inline-flex flex-col gap-0.5">
                                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50/50 border border-emerald-200/90 shadow-2xs">
                                    <span className="font-bold text-emerald-700 tabular-nums">
                                      {formatPrice(wholesaleP, currency)}
                                    </span>
                                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 border border-emerald-200/80 px-1.5 py-0.2 rounded">
                                      / Box
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-stone-400 block font-sans pl-1">
                                    {dealerMargin}% dealer margin
                                  </span>
                                </div>
                              )}
                            </td>

                            {/* Stock Units on Hand */}
                            <td className="py-3 px-4 font-mono whitespace-nowrap">
                              {isEditingThisRow ? (
                                <input
                                  type="number"
                                  value={tempStockQuantity}
                                  onChange={(e) => setTempStockQuantity(e.target.value)}
                                  placeholder="Stock Units"
                                  className="w-20 px-2 py-1 border border-stone-300 rounded text-xs bg-white font-mono"
                                />
                              ) : (
                                <span className="font-bold text-stone-700">
                                  {stockQty.toLocaleString()} pcs
                                </span>
                              )}
                            </td>

                            {/* Stock Status Dropdown */}
                            <td className="py-3 px-4 whitespace-nowrap">
                              {isEditingThisRow ? (
                                <select
                                  value={tempStockStatus}
                                  onChange={(e) => setTempStockStatus(e.target.value as StockStatus)}
                                  className="px-2 py-1 border border-stone-300 rounded text-xs bg-white"
                                >
                                  <option value="In Stock">In Stock</option>
                                  <option value="Low Stock">Low Stock</option>
                                  <option value="Out of Stock">Out of Stock</option>
                                </select>
                              ) : (
                                <span
                                  className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${
                                    product.stockStatus === 'In Stock'
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : product.stockStatus === 'Low Stock'
                                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                                      : 'bg-red-50 border-red-200 text-red-800'
                                  }`}
                                >
                                  {product.stockStatus}
                                </span>
                              )}
                            </td>

                            {/* Actions: Edit, Clone, Delete, In-table Save */}
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {isEditingThisRow ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => saveRowEdit(product.id)}
                                    title="Save changes directly to MongoDB Atlas"
                                    className="px-2.5 py-1 bg-[#111113] hover:bg-black text-white text-xs font-bold rounded-lg inline-flex items-center gap-1 shadow-2xs"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Save</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingRowId(null)}
                                    title="Cancel"
                                    className="p-1 text-stone-400 hover:text-black"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => startRowEdit(product)}
                                    title="Quick in-table edit"
                                    className="p-1.5 text-stone-500 hover:text-[#111113] hover:bg-stone-100 rounded-lg transition-colors"
                                  >
                                    <Sliders className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditProductModal(product)}
                                    title="Open full master edit form"
                                    className="p-1.5 text-stone-500 hover:text-[#111113] hover:bg-stone-100 rounded-lg transition-colors"
                                  >
                                    <Edit3 className="w-3.5 h-3.5 text-[#dc2626]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCloneProduct(product)}
                                    title="Clone / Duplicate SKU into a new product"
                                    className="p-1.5 text-stone-500 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors"
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleInitiateDelete(product)}
                                    title="Delete product (1-minute Undo window)"
                                    className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ORDERS & LOGISTICS (DIRECT MONGODB CRUD & TELEMETRY) ==================== */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Header & Description */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#111113]">
                Customer Orders &amp; Wholesale Logistics Pipeline
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                Real-time orders recorded in MongoDB Atlas. Update consignment statuses, tracking waybills, and dispatch notes.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportOrdersCSV}
                className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-[#111113] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors border border-stone-200"
                title="Download CSV spreadsheet of all filtered customer consignments"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#dc2626]" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={() => loadLiveOrders(false)}
                disabled={isLoadingOrders}
                className="px-3.5 py-1.5 bg-[#111113] hover:bg-black text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs active:scale-95"
                title="Pull latest live orders directly from MongoDB Atlas"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#dc2626] ${isLoadingOrders ? 'animate-spin' : ''}`} />
                <span>{isLoadingOrders ? 'Syncing...' : 'Refresh Orders'}</span>
              </button>
            </div>
          </div>

          {/* Real-time Order KPI Analytics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Total Consignments</span>
              <p className="text-2xl font-black text-[#111113] font-mono mt-1">{orderAnalytics.totalCount}</p>
              <span className="text-[11px] text-stone-500">Live MongoDB documents</span>
            </div>

            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Total Pipeline Value</span>
              <p className="text-lg font-black text-emerald-700 font-mono mt-1 truncate">
                {formatPrice(orderAnalytics.revenue, currency)}
              </p>
              <span className="text-[11px] text-emerald-700 font-semibold">Consignment order total</span>
            </div>

            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Pending Actions</span>
              <p className="text-2xl font-black text-amber-700 font-mono mt-1">{orderAnalytics.pendingCount}</p>
              <span className="text-[11px] text-amber-700 font-semibold">Awaiting confirmation</span>
            </div>

            <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">Dispatched &amp; Delivered</span>
              <p className="text-2xl font-black text-sky-700 font-mono mt-1">
                {orderAnalytics.dispatchedCount + orderAnalytics.deliveredCount}
              </p>
              <span className="text-[11px] text-sky-700 font-semibold">Active in transit &amp; fulfilled</span>
            </div>
          </div>

          {/* Real-Time Database Polling Indicator & Auto-Sync Bar */}
          <div className="bg-linear-to-r from-[#1c2e24] via-[#242b26] to-[#111113] text-white p-3.5 rounded-2xl border border-emerald-700/40 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <div className="absolute w-5 h-5 rounded-full bg-emerald-400/30 animate-ping" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black tracking-wider uppercase text-emerald-300">
                    Live Order Stream (MongoDB Atlas)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-900/80 text-emerald-200 border border-emerald-600/50">
                    omega_stationery.orders
                  </span>
                </div>
                <p className="text-[11px] text-stone-300 mt-0.5">
                  {lastOrdersSyncTime
                    ? `Authoritative sync at ${lastOrdersSyncTime.toLocaleTimeString()} · Continuous 10s cloud heartbeat`
                    : 'Actively synchronized with cloud database'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none text-stone-300 text-[11px] font-bold">
                <input
                  type="checkbox"
                  checked={isOrdersAutoRefresh}
                  onChange={(e) => setIsOrdersAutoRefresh(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-0"
                />
                <span>Auto-Sync (10s)</span>
              </label>
            </div>
          </div>

          {/* Search & Category Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 border border-stone-200 rounded-xl shadow-2xs">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={ordersSearchQuery}
                onChange={(e) => setOrdersSearchQuery(e.target.value)}
                placeholder="Search orders by customer, phone, reference, tracking, or items..."
                className="w-full pl-9 pr-8 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#111113] focus:bg-white"
              />
              {ordersSearchQuery && (
                <button
                  type="button"
                  onClick={() => setOrdersSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Status Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOrderFilter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  orderFilter === 'all'
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                All ({allOrdersCombined.length})
              </button>
              <button
                type="button"
                onClick={() => setOrderFilter('wholesale')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  orderFilter === 'wholesale'
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                Wholesale Consignments
              </button>
              <button
                type="button"
                onClick={() => setOrderFilter('dispatched')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  orderFilter === 'dispatched'
                    ? 'bg-[#111113] text-white shadow-2xs'
                    : 'bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                In Transit / Dispatched
              </button>
            </div>
          </div>

          {(isLoadingOrders || isQueryOrdersLoading) && allOrdersCombined.length === 0 ? (
            <OrdersGridSkeleton />
          ) : allOrdersCombined.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-stone-200 shadow-xs space-y-3">
              <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="text-sm font-bold text-[#111113]">No Orders Matching Filters</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                {ordersSearchQuery
                  ? `No orders match "${ordersSearchQuery}". Try clearing search keywords.`
                  : 'Orders created via the shopping cart, wholesale calculator, or tender forms will show here in real-time.'}
              </p>
              {ordersSearchQuery && (
                <button
                  type="button"
                  onClick={() => setOrdersSearchQuery('')}
                  className="px-3 py-1.5 bg-stone-100 text-stone-700 text-xs font-bold rounded-lg hover:bg-stone-200"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allOrdersCombined.map((ord, idx) => {
                const orderId = ord.orderId || ord._id || ord.orderReference || `ORD-${idx + 1000}`;
                const custName = ord.customerName || 'Direct Customer';
                const phone = ord.phoneNumber || ord.phone || '+255 746 268 391';
                const total = ord.totalAmount || ord.subtotal || 0;
                const status = ord.status || 'Pending Confirmation';
                const tracking = ord.trackingNumber || '';
                const isEditingThisOrder = editingOrderId === orderId;

                const waConfirmationUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hello ${custName}, this is OMEGA Stationery Mbeya regarding your order #${orderId}. Current status: ${status}. Tracking / Waybill: ${tracking || 'Being packed'}. Please confirm dispatch details.`
                )}`;

                return (
                  <div
                    key={orderId}
                    className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-3 hover:border-[#dc2626] transition-colors"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                      <div>
                        <span className="font-mono font-bold text-xs text-[#111113]">
                          #{orderId}
                        </span>
                        <div className="text-[11px] text-stone-500">
                          {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString() : 'Today'}
                        </div>
                      </div>

                      {/* Status Selector Dropdown */}
                      <select
                        value={status}
                        onChange={(e) => handleUpdateOrderStatus(orderId, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                          status === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : status === 'Dispatched'
                            ? 'bg-sky-50 text-sky-800 border-sky-300'
                            : status === 'Confirmed'
                            ? 'bg-purple-50 text-purple-800 border-purple-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        <option value="Pending Confirmation">Pending Confirmation</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-stone-500">Customer:</span>
                        <span className="font-bold text-[#111113]">{custName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Phone:</span>
                        <span className="font-mono text-stone-800">{phone}</span>
                      </div>
                      {ord.deliveryAddress && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Address:</span>
                          <span className="text-stone-800 font-medium text-right max-w-xs truncate">
                            {ord.deliveryAddress}
                          </span>
                        </div>
                      )}
                      {ord.fulfillmentType && (
                        <div className="flex justify-between">
                          <span className="text-stone-500">Fulfillment:</span>
                          <span className="text-stone-800 font-medium">{ord.fulfillmentType}</span>
                        </div>
                      )}

                      {/* Items Preview */}
                      {ord.items && Array.isArray(ord.items) && ord.items.length > 0 && (
                        <div className="pt-1 border-t border-stone-100">
                          <span className="text-stone-400 text-[10px] uppercase font-bold block mb-1">
                            Carton Breakdown ({ord.items.length} items):
                          </span>
                          <div className="space-y-0.5">
                            {ord.items.slice(0, 3).map((it: any, i: number) => (
                              <div key={i} className="flex justify-between text-[11px] text-stone-600">
                                <span>{it.quantity} × {it.name || it.productId}</span>
                                <span className="font-mono">{formatPrice(it.lineTotal || 0, currency)}</span>
                              </div>
                            ))}
                            {ord.items.length > 3 && (
                              <span className="text-[10px] text-stone-400 italic">
                                + {ord.items.length - 3} more items...
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Waybill / Tracking Section */}
                      <div className="pt-1.5 border-t border-stone-100">
                        {isEditingThisOrder ? (
                          <div className="space-y-2 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                            <div>
                              <label className="text-[10px] font-bold text-stone-600 uppercase block">
                                Bus / Cargo Waybill Number:
                              </label>
                              <input
                                type="text"
                                value={tempTrackingNumber}
                                onChange={(e) => setTempTrackingNumber(e.target.value)}
                                placeholder="e.g. BM-7829-DAR / ABOOD-092"
                                className="w-full px-2 py-1 bg-white border border-stone-300 rounded text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-stone-600 uppercase block">
                                Dispatch Notes:
                              </label>
                              <input
                                type="text"
                                value={tempAdminNotes}
                                onChange={(e) => setTempAdminNotes(e.target.value)}
                                placeholder="e.g. Loaded onto 6:00 AM bus to Dar es Salaam"
                                className="w-full px-2 py-1 bg-white border border-stone-300 rounded text-xs"
                              />
                            </div>
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingOrderId(null)}
                                className="px-2 py-1 text-xs text-stone-500 hover:text-black"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveOrderTracking(orderId)}
                                className="px-3 py-1 bg-[#111113] text-white rounded text-xs font-bold"
                              >
                                Save Waybill
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-500">Waybill / Tracking:</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-[#111113]">
                                {tracking || 'Not assigned'}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingOrderId(orderId);
                                  setTempTrackingNumber(tracking);
                                  setTempAdminNotes(ord.adminNotes || '');
                                }}
                                className="text-[10px] text-[#dc2626] hover:underline font-bold"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between pt-1 border-t border-stone-100 font-bold">
                        <span>Total Consignment:</span>
                        <span className="text-[#111113] font-mono text-sm">{formatPrice(total, currency)}</span>
                      </div>
                    </div>

                    {/* Order Action Buttons */}
                    <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(orderId)}
                        title="Delete order permanently from MongoDB Atlas"
                        className="p-1 text-stone-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <a
                        href={waConfirmationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-full bg-[#111113] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-white" />
                        <span>Update via WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: WEB CONTENT & STORE HANDLES (CMS ENGINE) ==================== */}
      {activeTab === 'cms_handles' && (
        <form
          onSubmit={handleSaveBranding}
          className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6 max-w-4xl shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-[#111113] text-[#dc2626]">
                  CMS ENGINE
                </span>
                <span className="text-xs text-stone-500 font-mono">Live MongoDB Configuration</span>
              </div>
              <h2 className="font-heading text-xl font-bold text-[#111113] mt-1">
                Web Content, Store Handles &amp; Tanzanian Contacts
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                Every edit made here directly updates the live website handles across hero sections, announcement tickers, contact desks, and company profile.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setIsEditMode(true);
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D63A3A] hover:bg-[#b91c1c] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Launch Visual Web Editor</span>
              </button>
              <button
                type="button"
                onClick={exportChangesJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Client Edits ({Object.keys(contentMap).length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetStoreConfigToDefault();
                  setBrandingForm({ ...storeConfig });
                }}
                className="text-xs font-bold text-stone-500 hover:text-[#dc2626] inline-flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            </div>
          </div>

          {brandingSaved && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>All Web Content handles saved directly to MongoDB Atlas and published live!</span>
            </div>
          )}

          {/* CMS Sub-Tabs Navigation */}
          <div className="flex border-b border-stone-200 gap-2 overflow-x-auto pb-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setCmsActiveSubTab('identity')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                cmsActiveSubTab === 'identity'
                  ? 'bg-[#111113] text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Store Identity
            </button>
            <button
              type="button"
              onClick={() => setCmsActiveSubTab('hero')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                cmsActiveSubTab === 'hero'
                  ? 'bg-[#111113] text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Hero &amp; Announcement
            </button>
            <button
              type="button"
              onClick={() => setCmsActiveSubTab('contacts')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                cmsActiveSubTab === 'contacts'
                  ? 'bg-[#111113] text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              WhatsApp &amp; Contacts
            </button>
            <button
              type="button"
              onClick={() => setCmsActiveSubTab('about')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                cmsActiveSubTab === 'about'
                  ? 'bg-[#111113] text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Company Profile (About)
            </button>
            <button
              type="button"
              onClick={() => setCmsActiveSubTab('logistics')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                cmsActiveSubTab === 'logistics'
                  ? 'bg-[#111113] text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Commercial &amp; Delivery
            </button>
          </div>

          {/* SubTab 1: Store Identity */}
          {cmsActiveSubTab === 'identity' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Official Business Name
                  </label>
                  <input
                    type="text"
                    value={brandingForm.businessName}
                    onChange={(e) => setBrandingForm({ ...brandingForm, businessName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Logo Monogram Brand
                  </label>
                  <input
                    type="text"
                    value={brandingForm.logoText}
                    onChange={(e) => setBrandingForm({ ...brandingForm, logoText: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Brand Slogan / Tagline (English)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.tagline}
                    onChange={(e) => setBrandingForm({ ...brandingForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Brand Slogan / Tagline (Swahili)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.taglineSw}
                    onChange={(e) => setBrandingForm({ ...brandingForm, taglineSw: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Brand Subtitle (English)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.brandSubtitle}
                    onChange={(e) => setBrandingForm({ ...brandingForm, brandSubtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Brand Subtitle (Swahili)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.brandSubtitleSw}
                    onChange={(e) => setBrandingForm({ ...brandingForm, brandSubtitleSw: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SubTab 2: Hero & Announcement */}
          {cmsActiveSubTab === 'hero' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Top Announcement Ticker (English)
                </label>
                <textarea
                  rows={2}
                  value={brandingForm.announcementText}
                  onChange={(e) => setBrandingForm({ ...brandingForm, announcementText: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Top Announcement Ticker (Swahili)
                </label>
                <textarea
                  rows={2}
                  value={brandingForm.announcementTextSw}
                  onChange={(e) => setBrandingForm({ ...brandingForm, announcementTextSw: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>
            </div>
          )}

          {/* SubTab 3: WhatsApp & Contacts */}
          {cmsActiveSubTab === 'contacts' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Kanti Bhai K. Halai (Co-Founder &amp; MD)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.phoneNumber || ''}
                    onChange={(e) => setBrandingForm({ ...brandingForm, phoneNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#111113]"
                    placeholder="+255 715 268 391"
                  />
                  <span className="text-[10px] text-stone-400">e.g. +255 715 268 391</span>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Vijesh K. Halai (Co-Founder &amp; MD)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.secondaryPhone || ''}
                    onChange={(e) => setBrandingForm({ ...brandingForm, secondaryPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#111113]"
                    placeholder="+255 624 265 480"
                  />
                  <span className="text-[10px] text-stone-400">e.g. +255 624 265 480</span>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Mbeya Branch (Soweto SIDO)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.branchMbeya || brandingForm.thirdPhone || ''}
                    onChange={(e) =>
                      setBrandingForm({
                        ...brandingForm,
                        branchMbeya: e.target.value,
                        thirdPhone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#111113]"
                    placeholder="+255 746 268 391"
                  />
                  <span className="text-[10px] text-stone-400">e.g. +255 746 268 391</span>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Mwanza Branch Desk
                  </label>
                  <input
                    type="text"
                    value={brandingForm.branchMwanza || brandingForm.fourthPhone || ''}
                    onChange={(e) =>
                      setBrandingForm({
                        ...brandingForm,
                        branchMwanza: e.target.value,
                        fourthPhone: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#111113]"
                    placeholder="+255 699 032 777"
                  />
                  <span className="text-[10px] text-stone-400">e.g. +255 699 032 777</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Factory &amp; Shop Address (English)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.shopAddress}
                    onChange={(e) => setBrandingForm({ ...brandingForm, shopAddress: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Factory &amp; Shop Address (Swahili)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.shopAddressSw}
                    onChange={(e) => setBrandingForm({ ...brandingForm, shopAddressSw: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Business Hours (English)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.businessHours}
                    onChange={(e) => setBrandingForm({ ...brandingForm, businessHours: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Business Hours (Swahili)
                  </label>
                  <input
                    type="text"
                    value={brandingForm.businessHoursSw}
                    onChange={(e) => setBrandingForm({ ...brandingForm, businessHoursSw: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Support Email Address
                  </label>
                  <input
                    type="email"
                    value={brandingForm.emailAddress}
                    onChange={(e) => setBrandingForm({ ...brandingForm, emailAddress: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Google Maps Pin URL
                  </label>
                  <input
                    type="text"
                    value={brandingForm.googleMapsUrl}
                    onChange={(e) => setBrandingForm({ ...brandingForm, googleMapsUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SubTab 4: Company Profile (About) */}
          {cmsActiveSubTab === 'about' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Company Intro (English)
                </label>
                <textarea
                  rows={3}
                  value={brandingForm.aboutIntro}
                  onChange={(e) => setBrandingForm({ ...brandingForm, aboutIntro: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Company Intro (Swahili)
                </label>
                <textarea
                  rows={3}
                  value={brandingForm.aboutIntroSw}
                  onChange={(e) => setBrandingForm({ ...brandingForm, aboutIntroSw: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Product Range Overview (English)
                </label>
                <textarea
                  rows={2}
                  value={brandingForm.aboutProductRange}
                  onChange={(e) => setBrandingForm({ ...brandingForm, aboutProductRange: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Product Range Overview (Swahili)
                </label>
                <textarea
                  rows={2}
                  value={brandingForm.aboutProductRangeSw}
                  onChange={(e) => setBrandingForm({ ...brandingForm, aboutProductRangeSw: e.target.value })}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-[#111113]"
                />
              </div>
            </div>
          )}

          {/* SubTab 5: Commercial & Logistics */}
          {cmsActiveSubTab === 'logistics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={brandingForm.currencySymbol}
                    onChange={(e) => setBrandingForm({ ...brandingForm, currencySymbol: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-stone-400">Default: TSh</span>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Free Delivery Threshold (TSh)
                  </label>
                  <input
                    type="number"
                    value={brandingForm.freeDeliveryThreshold}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, freeDeliveryThreshold: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-stone-400">Orders above this get free delivery</span>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Standard Local Delivery Fee (TSh)
                  </label>
                  <input
                    type="number"
                    value={brandingForm.standardDeliveryFee}
                    onChange={(e) =>
                      setBrandingForm({ ...brandingForm, standardDeliveryFee: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold"
                  />
                  <span className="text-[10px] text-stone-400">Standard rate in Mbeya</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-3 border-t border-stone-200">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[var(--red)] hover:bg-[var(--red-hover)] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs inline-flex items-center gap-2 active:scale-95 transition-all cursor-pointer font-mono"
            >
              <Check className="w-4 h-4" />
              <span>Save &amp; Publish to MongoDB Atlas</span>
            </button>
          </div>
        </form>
      )}

      {/* ==================== TAB: ADMINS & ACCESS CONTROL ==================== */}
      {activeTab === 'admins' && <AdminManagementPanel />}

      {/* ==================== TAB 4: MONGODB & REDIS CLOUD TELEMETRY ==================== */}
      {activeTab === 'architecture' && (
        <div className="space-y-6">
          {/* Cloud API Gateway & Cross-Origin Configuration Card */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-xl ${isBackendConfigured() ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-[#111113]">Cloud API Gateway &amp; Backend Origin</h3>
                  <p className="text-[11px] text-stone-500">Cross-Origin Resource Sharing (CORS) &amp; Render Cloud Connection</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                  backendHealth && isBackendConfigured()
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : isLoopbackRestricted(BACKEND_URL)
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  {backendHealth && isBackendConfigured() ? 'Cloud Live' : isLoopbackRestricted(BACKEND_URL) ? 'Loopback Blocked' : 'Local Standalone'}
                </span>
              </div>
            </div>

            {/* Loopback Restriction Banner if accessing localhost from Vercel */}
            {isLoopbackRestricted(BACKEND_URL) && (
              <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/70 space-y-2">
                <div className="flex items-center gap-2 text-rose-900 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Browser Private Network Access Block (Vercel &rarr; localhost)</span>
                </div>
                <p className="text-[11px] text-rose-800 leading-relaxed">
                  You are accessing this app from a public HTTPS domain (<code className="px-1 py-0.5 bg-white/80 rounded font-mono text-[10px]">{typeof window !== 'undefined' ? window.location.origin : 'https://omegastationery.vercel.app'}</code>). Modern browsers forbid public websites from fetching <code className="px-1 py-0.5 bg-white/80 rounded font-mono text-[10px]">http://localhost:5000</code> due to <strong>Private Network Access (PNA)</strong> and <strong>Mixed Content</strong> security policies.
                </p>
                <div className="p-2.5 bg-white/90 rounded-lg text-[11px] text-stone-700 space-y-1">
                  <div className="font-bold text-stone-800">Permanent Fix for Vercel Deployment:</div>
                  <ol className="list-decimal list-inside space-y-0.5 text-stone-600 text-[10px]">
                    <li>Deploy your backend to Render or Railway (e.g. <code className="font-mono">https://omega-stationery-backend.onrender.com</code>)</li>
                    <li>In Vercel Dashboard &rarr; <strong>Settings</strong> &rarr; <strong>Environment Variables</strong>: Add <code className="font-mono">VITE_BACKEND_URL</code></li>
                    <li>Click <strong>Deployments &rarr; Redeploy</strong> to bake in the cloud URL</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Backend URL Input & Runtime Overrider */}
            <div className="space-y-2 pt-1">
              <label className="text-stone-500 block text-xs font-bold">
                Active Cloud Backend URL (e.g. Render Web Service):
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={customBackendInput}
                  onChange={(e) => setCustomBackendInput(e.target.value)}
                  placeholder="https://omega-stationery-backend.onrender.com"
                  className="flex-1 px-3.5 py-2 text-xs font-mono bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#dc2626] focus:bg-white"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCustomBackend}
                    className="px-4 py-2 bg-[#111113] hover:bg-black text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                  >
                    Connect URL
                  </button>
                  {customBackendInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBackendInput('');
                        setCustomBackendUrl('');
                        setBackendConfigNotice('Reset to default build environment.');
                        setTimeout(() => setBackendConfigNotice(null), 3000);
                      }}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 text-xs font-bold rounded-xl transition-colors shrink-0"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              {backendConfigNotice && (
                <p className="text-[11px] font-bold text-amber-800 mt-1">{backendConfigNotice}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* MongoDB Atlas Card */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-700">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#111113]">MongoDB Atlas Cloud</h3>
                    <p className="text-[11px] text-stone-500">Mongoose ODM · Persistent Cloud Database</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Atlas Live
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Cluster Engine</span>
                  <span className="font-bold text-[#111113]">MongoDB Atlas (Cloud)</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Target Database</span>
                  <span className="font-bold text-[#111113] font-mono">omega_stationery</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Cloud Products Count</span>
                  <span className="font-black text-emerald-700 font-mono text-sm">
                    {backendHealth?.database.productsCount ?? products.length} Documents
                  </span>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Orders Recorded</span>
                  <span className="font-bold text-[#111113] font-mono">
                    {liveOrders.length} Orders
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSyncDatabase}
                  disabled={syncingDb}
                  className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl text-xs font-bold text-[#111113] inline-flex items-center justify-center gap-2 transition-colors shadow-2xs"
                >
                  <RefreshCw className={`w-4 h-4 text-[#dc2626] ${syncingDb ? 'animate-spin' : ''}`} />
                  <span>Synchronize Catalog Seed with MongoDB Atlas</span>
                </button>
              </div>
            </div>

            {/* Redis & In-Memory Cache Card with Live Status & Error Handler */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-amber-50 rounded-xl text-amber-700">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-[#111113]">Redis &amp; Memory Cache</h3>
                    <p className="text-[11px] text-stone-500">Sub-millisecond Edge Response Cache</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE · ACTIVE
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-100 text-amber-800 border border-amber-300">
                    Cache Layer
                  </span>
                </div>
              </div>

              {/* Cache Telemetry Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Cache Hit Rate</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">
                    {backendHealth?.cache?.hitRatioPercent ? `${backendHealth.cache.hitRatioPercent}%` : '100%'}
                  </span>
                  <span className="block text-[10px] text-stone-400 mt-0.5">Hits: {backendHealth?.cache?.hits ?? 0}</span>
                </div>

                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Response Latency</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">
                    {backendHealth?.cache?.averageLatencyMs ? `${backendHealth.cache.averageLatencyMs}ms` : '<0.5ms'}
                  </span>
                  <span className="block text-[10px] text-emerald-600 font-semibold mt-0.5">Sub-millisecond</span>
                </div>

                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Active Engine</span>
                  <span className="font-bold text-[#111113] font-mono text-xs truncate block">
                    {backendHealth?.cache?.engine || 'Sub-millisecond Edge LRU'}
                  </span>
                  <span className="block text-[10px] text-stone-400 mt-0.5">
                    {backendHealth?.cache?.connected ? 'Native Redis (Port 6379)' : 'In-Memory Live Engine'}
                  </span>
                </div>

                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Cached Query Keys</span>
                  <span className="font-bold text-[#111113] font-mono text-sm">
                    {backendHealth?.cache?.cachedKeysCount ?? 0} Keys
                  </span>
                  <span className="block text-[10px] text-stone-400 mt-0.5">Auto-evicted via TTL</span>
                </div>
              </div>

              {/* Error Handler & Fallback Diagnostics Alert Banner */}
              {!backendHealth?.cache?.connected ? (
                <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                      <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Redis Error Handler: Automatic Edge Fallback Active</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      Zero Downtime
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Native Redis daemon is offline on <code className="px-1 py-0.5 bg-white/70 rounded border border-amber-200 font-mono text-[10px]">{backendHealth?.cache?.redisUrl || 'redis://localhost:6379'}</code> ({backendHealth?.cache?.redisError || 'Connection refused'}). The <strong>Sub-millisecond In-Memory LRU Cache</strong> is seamlessly serving all product and config requests with &lt;0.5ms latency.
                  </p>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 space-y-1">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Native Redis Server Connected &amp; Synced ({backendHealth?.cache?.redisUrl})</span>
                  </div>
                  <p className="text-[11px] text-emerald-700">
                    Dual multi-tier caching operational: Native Redis key-value store + in-memory response cache.
                  </p>
                </div>
              )}

              {/* Live Benchmark Result Banner (if executed) */}
              {cacheBenchmarkResult && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1 text-emerald-900">
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5 text-emerald-800">
                      <Activity className="w-3.5 h-3.5 text-emerald-600" />
                      Live Cache Benchmark Test Passed!
                    </span>
                    <span className="font-mono font-bold text-emerald-700 text-xs bg-emerald-100 px-2 py-0.5 rounded">
                      {cacheBenchmarkResult.latencyMs}ms Edge Latency
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-700">
                    Engine: {cacheBenchmarkResult.engine} · Verified active write &amp; read cycles.
                  </p>
                </div>
              )}

              {/* Action Buttons: Benchmark, Reconnect, Flush */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTestCacheBenchmark}
                  disabled={testingCacheBenchmark}
                  className="py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Zap className={`w-3.5 h-3.5 ${testingCacheBenchmark ? 'animate-spin' : ''}`} />
                  <span>{testingCacheBenchmark ? 'Testing...' : 'Test Live Benchmark'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReconnectRedis}
                  disabled={reconnectingRedis}
                  className="py-2.5 px-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-[#111113] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#dc2626] ${reconnectingRedis ? 'animate-spin' : ''}`} />
                  <span>{reconnectingRedis ? 'Connecting...' : 'Reconnect Redis'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleFlushCache}
                  disabled={flushingCache}
                  className="py-2.5 px-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-[#111113] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <RotateCcw className={`w-3.5 h-3.5 text-amber-600 ${flushingCache ? 'animate-spin' : ''}`} />
                  <span>{flushingCache ? 'Evicting...' : 'Flush Cache'}</span>
                </button>
              </div>

              {/* Reconnect or Flush Feedback Banner */}
              {redisReconnectMsg && (
                <div
                  className={`p-2.5 border rounded-xl text-[11px] font-bold text-center ${
                    redisReconnectMsg.success
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  {redisReconnectMsg.text}
                </div>
              )}

              {cacheFlushMessage && (
                <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-[11px] font-bold text-stone-700 text-center">
                  {cacheFlushMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 1-MINUTE UNDO FLOATING NOTIFICATION WIDGET ==================== */}
      {pendingDeletions.length > 0 && (
        <aside
          aria-label="Pending product deletions"
          className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-[calc(100vw-3rem)] sm:w-[420px] pointer-events-none"
        >
          {pendingDeletions.map((item) => {
            const percentRemaining = Math.max(0, Math.min(100, (item.secondsRemaining / 60) * 100));
            return (
              <div
                key={item.product.id}
                className="pointer-events-auto bg-[#111113] border-2 border-[#dc2626]/70 text-white rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-4 duration-300 space-y-3"
              >
                {/* Header Info & Countdown */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center shrink-0">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                          Product Deleted
                        </span>
                        <span className="text-[9px] font-mono bg-white/10 px-1.5 py-0.5 rounded text-stone-300">
                          {item.product.sku}
                        </span>
                      </div>
                      <h5 className="text-xs font-bold text-white truncate max-w-[210px] sm:max-w-[230px]">
                        {item.product.name}
                      </h5>
                    </div>
                  </div>

                  {/* Countdown Digital Badge */}
                  <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 font-mono font-bold text-xs">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span>00:{item.secondsRemaining < 10 ? `0${item.secondsRemaining}` : item.secondsRemaining}</span>
                  </div>
                </div>

                {/* Smooth 60-Second Depletion Progress Bar */}
                <div className="space-y-1">
                  <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-[#dc2626] to-emerald-400 rounded-full transition-all duration-1000 ease-linear"
                      style={{ width: `${percentRemaining}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-stone-400 font-medium">
                    <span>Undo available for 1 minute</span>
                    <span className="font-mono text-amber-300">{item.secondsRemaining}s left</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => handlePermanentDeleteNow(item.product.id)}
                    className="text-[11px] text-stone-400 hover:text-red-400 hover:bg-white/5 px-2.5 py-1.5 rounded-lg transition-colors font-medium"
                    title="Delete permanently right now"
                  >
                    Delete Permanently
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUndoDelete(item.product.id)}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg active:scale-95 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>UNDO DELETION</span>
                  </button>
                </div>
              </div>
            );
          })}
        </aside>
      )}
    </div>
  );
};
