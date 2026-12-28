export type ProductCategory =
  | 'Counter Books'
  | 'Exercise Books'
  | 'Registers'
  | 'Bahasha & Envelopes'
  | 'Ruled Paper'
  | 'Manila & Folders'
  | 'Flipcharts'
  | 'School Stationery'
  | 'Office Supplies'
  | 'Packaging & Cartons'
  | 'Files & Folders'
  | 'Bulk & Wholesale Paper';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Counter Books',
  'Exercise Books',
  'Registers',
  'Bahasha & Envelopes',
  'Ruled Paper',
  'Manila & Folders',
  'Flipcharts',
  'School Stationery',
  'Office Supplies',
  'Packaging & Cartons',
  'Files & Folders',
  'Bulk & Wholesale Paper',
];

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';
export type Language = 'en' | 'sw';

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductColorOption {
  name: string;
  hex: string;
  image?: string;
  images?: string[];
  imageIndex?: number;
}

export interface ProductImageMeta {
  src: string;
  src400?: string;
  src800?: string;
  src1200?: string;
  width: number;
  height: number;
  bg: 'white' | 'transparent';
  alt: string;
}

export interface ProductVariantOption {
  id: string;
  label: string;
  quire?: string;
  pageCount?: string;
  size?: string;
  price: number;
  discountPrice?: number;
  wholesalePrice: number;
  packaging?: string;
  sku?: string;
  image?: string;
  description?: string;
  stockStatus?: StockStatus;
}

export interface Product {
  id: string;
  name: string;
  nameSw?: string;
  category: ProductCategory;
  variantGroup?: string; // Shared family/group ID so sibling products (e.g. Q2, Q3, Q4) appear under one product view
  variants?: ProductVariantOption[]; // Optional multi-variant pricing & details defined at upload time
  image: string | ProductImageMeta;
  gallery?: string[];
  description: string;
  descriptionSw?: string;
  specifications: ProductSpecification[];
  price: number; // Retail price in TSh
  discountPrice?: number; // Optional discounted price in TSh
  wholesalePrice?: number; // Wholesale price per carton/bundle in TSh
  wholesaleMinQty?: number; // Minimum wholesale quantity (e.g. 10 or 20)
  quire?: '2 Quire' | '3 Quire' | '4 Quire' | string;
  pageCount?: '32 Pages' | '80 Pages' | '100 Pages' | '192 Pages' | '200 Pages' | '288 Pages' | '384 Pages' | string;
  size?: 'A4' | 'A5' | 'A6' | 'Folio' | string;
  paperType?: string;
  binding?: string;
  stockStatus: StockStatus;
  stockQuantity?: number; // Warehouse stock level in units
  sku: string;
  barcode?: string; // EAN-13 / UPC Barcode string
  featured?: boolean;
  bestSeller?: boolean;
  isDemoData: boolean;
  rating?: number;
  reviewCount?: number;
  subtitle?: string;
  subtitleSw?: string;
  badge?: string;
  packaging?: string; // Box/bundle packaging specification e.g. "48 Pcs / Box"
  freeDelivery?: boolean; // Eligible for free delivery / dispatch
  dispatchTime?: string; // Dispatch time estimate e.g. "Same-day dispatch"
  colorOptions?: ProductColorOption[];
  imageFit?: 'cover' | 'contain'; // 'cover' for full photo background, 'contain' for transparent cutouts/isolated items
  imageBackground?: string; // Optional background color or styling
}

export const formatPrice = (amount: number, currency = 'TZS'): string => {
  return `${currency} ${amount.toLocaleString('en-US')}`;
};

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface StoreConfig {
  businessName: string;
  logoText: string;
  tagline: string;
  taglineSw: string;
  brandSubtitle: string;
  brandSubtitleSw: string;
  announcementText: string;
  announcementTextSw: string;
  phoneNumber: string; // Kanti Bhai K. Halai (Co-Founder & MD): +255 715 268 391
  secondaryPhone: string; // Vijesh K. Halai (Co-Founder & MD): +255 624 265 480
  branchMbeya: string; // Mbeya Branch: +255 746 268 391
  branchMwanza: string; // Mwanza Branch: +255 699 032 777
  thirdPhone: string; // +255 746 268 391 (Mbeya Branch)
  fourthPhone?: string; // +255 699 032 777 (Mwanza Branch)
  phoneNumbers: string[];
  whatsappNumber: string; // Primary WhatsApp: 255715268391
  whatsappNumbers: { label: string; number: string; digits: string; role?: string }[];
  shopAddress: string;
  shopAddressSw: string;
  businessHours: string;
  businessHoursSw: string;
  googleMapsUrl: string;
  emailAddress: string;
  currencySymbol: string;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  aboutIntro: string;
  aboutIntroSw: string;
  aboutProductRange: string;
  aboutProductRangeSw: string;
  aboutCustomerService: string;
  aboutCustomerServiceSw: string;
  aboutValues: string[];
  aboutValuesSw: string[];
  isPlaceholderConfig: boolean;
  visualCmsContent?: Record<string, any>;
}

export interface CustomerOrderInput {
  customerName: string;
  phoneNumber: string;
  deliveryAddress: string;
  selectedWhatsAppIndex?: number;
  fulfillmentType: 'Home Delivery' | 'In-Store Pickup' | 'Upcountry Bus Parcel (Mikoani)';
  paymentPreference: 'Cash on Delivery (COD)' | 'Mobile Money (M-Pesa / Tigo / Airtel)' | 'Bank Transfer (CRDB/NMB)' | 'Pay at Store Counter';
  orderNotes: string;
}

export interface DemoOrderRecord extends CustomerOrderInput {
  orderReference: string;
  createdAt: string;
  items: {
    productId: string;
    name: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  accountType?: 'individual' | 'wholesale' | 'school';
  role?: string;
  initials: string;
  avatar?: string;
  createdAt?: string;
}

