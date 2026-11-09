export type StoreStatus = 'DRAFT' | 'PUBLISHED' | 'SUSPENDED';
export type StoreRole = 'OWNER' | 'ADMIN' | 'EDITOR' | 'FULFILLMENT';

export interface Store {
  id: string;
  name: string;
  slug: string;
  status: StoreStatus;
  currency: string;
  locale: string;
  templateId?: string;
  customDomain?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoreMembership {
  id: string;
  userId: string;
  storeId: string;
  role: StoreRole;
}

export interface CreateStoreInput {
  name: string;
  slug: string;
  templateId?: string;
  currency?: string;
  locale?: string;
}

export interface UpdateStoreInput {
  name?: string;
  slug?: string;
  currency?: string;
  locale?: string;
  templateId?: string;
  customDomain?: string;
}

