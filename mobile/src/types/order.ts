export type OrderStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FULFILLED' | 'CANCELLED' | 'REFUNDED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type FulfillmentStatus = 'UNFULFILLED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'FAILED';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string;
  title: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Fulfillment {
  id: string;
  orderId: string;
  supplierId?: string;
  trackingNumber?: string;
  trackingCompany?: string;
  status: FulfillmentStatus;
  externalOrderId?: string;
}

export interface Order {
  id: string;
  orderNumber?: string;
  storeId: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: any;
  billingAddress?: any;
  currency: string;
  subtotal: number;
  shippingFee: number;
  taxFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: string;
  items?: OrderItem[];
  fulfillment?: Fulfillment | null;
  createdAt: string;
  updatedAt?: string;
}

