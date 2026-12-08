export type AuthUser = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  roles: string[];
  vendorStoreId?: string;
  provider?: 'local' | 'google';
  isEmailVerified?: boolean;
  lastLoginAt?: string;
  savedAddresses?: Array<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address1: string;
    city: string;
    state: string;
    isDefault: boolean;
  }>;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
};

export type UpdateProfileRequest = {
  name: string;
  phone?: string;
};

export type UpdatePasswordRequest = {
  currentPassword: string;
  newPassword: string;
};

export type AuthResponse = {
  user: AuthUser;
};

export type RefreshResponse = {
  ok: boolean;
};

export type LogoutResponse = {
  ok: boolean;
};

export type ApiErrorResponse = {
  message?: string;
  errors?: unknown;
};

export type AdminCollectionParent = {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  parentId?: string | null;
};

export type AdminCollection = {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  parentId?:
    | string
    | {
        _id?: string;
        id?: string;
        name?: string;
        slug?: string;
      }
    | null;
  parentName?: string | null;
  imageUrl?: string;
  isActive?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminCollectionsResponse = {
  ok: boolean;
  collections: AdminCollection[];
};

export type AdminCollectionParentsResponse = {
  ok: boolean;
  parents: AdminCollectionParent[];
};

export type CreateCollectionRequest = {
  name: string;
  slug?: string;
  description?: string;
  parentId?: string;
  imageFile?: File;
};

export type CreateCollectionResponse = {
  ok: boolean;
  message?: string;
  collection: AdminCollection;
};

export type UpdateCollectionRequest = {
  name?: string;
  slug?: string;
  description?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
  removeImage?: boolean;
  imageFile?: File;
};

export type UpdateCollectionResponse = {
  ok: boolean;
  message?: string;
  collection: AdminCollection;
};

export type DeleteCollectionResponse = {
  ok: boolean;
  message?: string;
};

export type ExploreCollection = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  parentId?: string | null;
};

export type ExploreCollectionsResponse = {
  ok: boolean;
  collections: ExploreCollection[];
  hierarchy?: CollectionHierarchy[];
};

export type CollectionHierarchy = {
  id: string;
  name: string;
  slug: string;
  productCount?: number;
  subcategories: CollectionHierarchyNode[];
};

export type CollectionHierarchyNode = {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  children?: CollectionHierarchyNode[];
};

/** Flat collection item returned by /api/collections/tree */
export type CollectionTreeItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  sortOrder: number;
  productCount: number;
  hasChildren: boolean;
  seo?: {
    pageTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    canonicalUrl?: string;
  } | null;
};

export type CollectionTreeResponse = {
  ok: boolean;
  collections: CollectionTreeItem[];
};

/** Child collection item returned by /api/collections/details/:slug */
export type CollectionChildItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productCount: number;
};

export type CollectionDetailItem = CollectionTreeItem & {
  hasChildren: boolean;
  children: CollectionChildItem[];
};

export type CollectionDetailResponse = {
  ok: boolean;
  collection: CollectionDetailItem;
};

export type ProductCollectionOption = {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
};

export type ProductVariant = {
  clientKey?: string;
  parentValueId?: string;
  size: string;
  color: string;
  gender?: string;
  optionSummary?: string;
  options?: Array<{
    key: string;
    name: string;
    value: string;
    colorHex?: string;
  }>;
  price: number;
  sku: string;
  stock: number;
  imageUrl?: string;
  imagePublicId?: string;
  isActive?: boolean;
};

export type ProductVideoReview = {
  clientKey?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  thumbnailPublicId?: string;
};

export type ProductFaq = {
  question: string;
  answer: string;
};

export type ProductUpsellOption = {
  id: string;
  name: string;
  slug: string;
  status?: 'active' | 'draft' | 'archived';
  mainImageUrl?: string;
  regularPrice?: number;
  salePrice?: number;
  basePrice?: number;
  bundlePrice?: number;
  variants?: ProductVariant[];
  inventory?: {
    trackQuantity: boolean;
    allowBackorder: boolean;
    globalStock: number;
  };
};

export type ProductReview = {
  id: string;
  productId: string;
  source: 'admin' | 'customer';
  isPublished: boolean;
  rating: number;
  fullName: string;
  email: string;
  reviewText: string;
  photos: ProductImageAsset[];
  userAvatar?: ProductImageAsset;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductImageAsset = {
  url: string;
  publicId: string;
  alt?: string;
};

export type ProductUpsellOffer = {
  productId: string;
  bundlePrice?: number;
};

export type MockupZone = {
  zoneId: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
};

export type ProductMockup = {
  viewName: string;
  color?: string;
  baseImageUrl: string;
  baseImagePublicId: string;
  printZones: MockupZone[];
  renderedImageUrl?: string;
  renderedImagePublicId?: string;
};

export type AdminProduct = {
  id: string;
  isMasterProduct?: boolean;
  parentProductId?: string;
  vendorStoreId?: string;
  mockups?: ProductMockup[];
  is3dModal?: boolean;
  Is3dModal?: boolean;
  modalId?: string | null;
  name: string;
  slug: string;
  description?: string;
  benefits?: string;
  faqs?: ProductFaq[];
  upsellProductIds?: string[];
  upsellProducts?: ProductUpsellOption[];
  upsellOffers?: ProductUpsellOffer[];
  orderType: 'direct' | 'request';
  status: 'active' | 'draft' | 'archived';
  collectionIds: string[];
  collections?: ProductCollectionOption[];
  basePrice: number;
  regularPrice?: number;
  salePrice?: number;
  badgeName?: string;
  useBasePriceForVariants: boolean;
  variantConfig?: {
    mode: 'global' | 'dependent';
    parentOptionKey?: string;
    childOptionKey?: string;
  };
  mainImageUrl: string;
  mainImagePublicId?: string;
  mainVideo?: {
    videoUrl: string;
    thumbnailUrl?: string;
    thumbnailPublicId?: string;
  };
  galleryImages?: ProductImageAsset[];
  variants: ProductVariant[];
  videoReviews?: ProductVideoReview[];
  reviews?: ProductReview[];
  tags?: string[];
  inventory?: {
    trackQuantity: boolean;
    allowBackorder: boolean;
    globalStock: number;
  };
  shipping?: {
    isPhysical: boolean;
    weightKg?: number;
    hsCode?: string;
  };
  brand?: string;
  gtin?: string;
  mpn?: string;
  mainImageAlt?: string;
  seo?: {
    pageTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    urlHandle?: string;
    canonicalUrl?: string;
  };
  pendingReviewsCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductListResponse = {
  ok: boolean;
  items: AdminProduct[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    resultCount: number;
  };
};

export type ProductCollectionsResponse = {
  ok: boolean;
  items: ProductCollectionOption[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type PublicProduct = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  benefits?: string;
  faqs?: ProductFaq[];
  upsellProductIds?: string[];
  upsellProducts?: ProductUpsellOption[];
  status: 'active' | 'draft' | 'archived';
  regularPrice?: number;
  salePrice?: number;
  basePrice: number;
  badgeName?: string;
  mainImageUrl: string;
  mainVideo?: {
    videoUrl: string;
    thumbnailUrl?: string;
    thumbnailPublicId?: string;
  };
  galleryImages?: ProductImageAsset[];
  reviews?: ProductReview[];
  upsellOffers?: ProductUpsellOffer[];
  variants: ProductVariant[];
  inventory?: {
    trackQuantity: boolean;
    allowBackorder: boolean;
    globalStock: number;
  };
  tags?: string[];
  brand?: string;
  gtin?: string;
  mpn?: string;
  mainImageAlt?: string;
  collections: ProductCollectionOption[];
  rating: number;
  reviewCount: number;
  orderType?: 'direct' | 'request';
  seo?: {
    pageTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    urlHandle?: string;
    canonicalUrl?: string;
  };
  createdAt?: string;
  updatedAt?: string;
};

export type PublicProductsResponse = {
  ok: boolean;
  items: PublicProduct[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    resultCount: number;
  };
};

export type PublicProductResponse = {
  ok: boolean;
  product: PublicProduct;
};

export type UpsertProductVariantRequest = {
  clientKey: string;
  parentValueId?: string;
  size: string;
  color: string;
  gender?: string;
  optionSummary?: string;
  options?: Array<{
    key: string;
    name: string;
    value: string;
    colorHex?: string;
  }>;
  price?: number;
  sku?: string;
  stock: number;
  isActive: boolean;
  imageUrl?: string;
  imagePublicId?: string;
  imageFile?: File;
};

export type UpsertProductVideoReviewRequest = {
  clientKey: string;
  videoUrl: string;
  thumbnailUrl?: string;
  thumbnailPublicId?: string;
  thumbnailFile?: File;
};

export type UpsertProductReviewRequest = {
  clientKey: string;
  source?: 'admin' | 'customer';
  isPublished?: boolean;
  rating: number;
  fullName: string;
  email: string;
  reviewText: string;
  photos?: ProductMediaAsset[];
  photoFiles?: File[];
  userAvatar?: ProductMediaAsset;
  userAvatarFile?: File;
};

export type ProductMediaAsset = {
  url: string;
  publicId: string;
};

export type UpsertProductRequest = {
  name: string;
  slug?: string;
  description?: string;
  benefits?: string;
  faqs?: ProductFaq[];
  upsellProductIds?: string[];
  upsellOffers?: ProductUpsellOffer[];
  orderType: 'direct' | 'request';
  collectionIds: string[];
  status: 'active' | 'draft' | 'archived';
  basePrice: number;
  regularPrice?: number;
  salePrice?: number;
  badgeName?: string;
  useBasePriceForVariants: boolean;
  variantConfig?: {
    mode: 'global' | 'dependent';
    parentOptionKey?: string;
    childOptionKey?: string;
  };
  tags?: string[];
  inventory?: {
    trackQuantity: boolean;
    allowBackorder: boolean;
    globalStock: number;
  };
  shipping?: {
    isPhysical: boolean;
    weightKg?: number;
    hsCode?: string;
  };
  brand?: string;
  gtin?: string;
  mpn?: string;
  mainImageAlt?: string;
  seo?: {
    pageTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    urlHandle?: string;
    canonicalUrl?: string;
  };
  variants: UpsertProductVariantRequest[];
  videoReviews: UpsertProductVideoReviewRequest[];
  reviews?: UpsertProductReviewRequest[];
  mainVideo?: {
    videoUrl: string;
    thumbnailUrl?: string;
    thumbnailPublicId?: string;
  };
  mainImageUrl?: string;
  mainImagePublicId?: string;
  galleryImages?: ProductMediaAsset[];
  mainImageFile?: File;
  mainVideoThumbnailFile?: File;
  galleryImageFiles?: File[];
  isMasterProduct?: boolean;
  parentProductId?: string;
  vendorStoreId?: string;
  mockups?: ProductMockup[];
  is3dModal?: boolean;
  Is3dModal?: boolean;
  modalId?: string | null;
};

export type CreateProductRequest = UpsertProductRequest;

export type UpdateProductRequest = Partial<UpsertProductRequest> & {
  removeMainImage?: boolean;
};

export type ProductResponse = {
  ok: boolean;
  message?: string;
  product: AdminProduct;
};

export type ProductOptionsResponse = {
  ok: boolean;
  items: ProductUpsellOption[];
};

export type DeleteProductResponse = {
  ok: boolean;
  message?: string;
};

export type ApiCartItem = {
  productId: string;
  variantSku: string;
  slug?: string;
  name: string;
  imageUrl?: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  color?: string;
  size?: string;
  addedAt?: string;
  bundleId?: string;
  bundleName?: string;
  isReward?: boolean;
};

export type ApiCart = {
  id?: string;
  userId: string;
  items: ApiCartItem[];
};

export type CartResponse = {
  ok: boolean;
  message?: string;
  cart: ApiCart;
};

export type AddToCartRequest = {
  productId: string;
  variantSku: string;
  slug?: string;
  name: string;
  imageUrl?: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  color?: string;
  size?: string;
  bundleId?: string;
  bundleName?: string;
  isReward?: boolean;
};

export type UpdateCartQuantityRequest = {
  variantSku: string;
  quantity: number;
};

export type SyncCartRequest = {
  guestItems: ApiCartItem[];
};

export type ApiWishlistItem = {
  productId: string;
  slug?: string;
  orderType?: 'direct' | 'request';
  name: string;
  imageUrl?: string;
  price: number;
  addedAt?: string;
};

export type ApiWishlist = {
  userId: string;
  items: ApiWishlistItem[];
};

export type WishlistResponse = {
  ok: boolean;
  message?: string;
  wishlist: ApiWishlist;
};

export type ToggleWishlistItemRequest = {
  productId: string;
  slug?: string;
  name: string;
  imageUrl?: string;
  price: number;
};

export type SyncWishlistRequest = {
  guestItems: ApiWishlistItem[];
};

// ─── Nav Menu Types (Strict 4 Levels) ───────────────────────────────────────────

export type NavItem = {
  _id?: string;
  label: string;
  href?: string;
  categoryId?: string;
  isActive: boolean;
  sortOrder: number;
  children?: NavItem[];
  subItems?: NavItem[];
};

export type NavSubItem = NavItem;
export type NavMenuItem = NavItem;

export type NavMenu = {
  _id?: string;
  id?: string;
  key: string;
  label: string;
  items: NavItem[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type NavMenuResponse = {
  ok: boolean;
  menu: NavMenu;
};

export type NavMenusResponse = {
  ok: boolean;
  menus: NavMenu[];
};

export type CreateNavMenuRequest = {
  key: string;
  label: string;
  items?: NavItem[];
  isActive?: boolean;
};

export type UpdateNavMenuRequest = {
  label?: string;
  items?: NavItem[];
  isActive?: boolean;
};
