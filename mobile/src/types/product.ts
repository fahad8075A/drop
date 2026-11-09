export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export interface ProfitEstimate {
  sellingPrice: number;
  supplierCost: number;
  estimatedPaymentFee: number;
  estimatedShippingCost: number;
  estimatedNetProfit: number;
  estimatedGrossMarginPct: number;
  estimatedNetMarginPct: number;
  isEstimateOnly?: boolean;
  disclaimer?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  title: string;
  sku?: string;
  price: number;
  inventoryCount: number;
}

export interface Product {
  id: string;
  storeId: string;
  title: string;
  slug: string;
  description?: string;
  price: number;
  compareAtPrice?: number | null;
  supplierCost?: number | null;
  sku?: string;
  inventoryCount: number;
  status: ProductStatus;
  images: string[];
  variants?: ProductVariant[];
  profitEstimate?: ProfitEstimate;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProductInput {
  title: string;
  slug: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  supplierCost?: number;
  sku?: string;
  inventoryCount?: number;
  status?: ProductStatus;
  images?: string[];
}

