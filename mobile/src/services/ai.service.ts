import apiClient from './api';

export interface GeneratedStoreBrand {
  name: string;
  tagline: string;
  category: string;
  slug: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface GeneratedStoreTheme {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  cardBackgroundColor?: string;
  textColor?: string;
  headingFont?: string;
  bodyFont?: string;
}

export interface GeneratedStoreHeader {
  showAnnouncement: boolean;
  announcementText: string;
  logoText: string;
  navLinks: Array<{ label: string; href: string }>;
}

export interface StoreSection {
  id: string;
  type:
    | 'hero'
    | 'categories'
    | 'products'
    | 'promo_banner'
    | 'reviews'
    | 'about'
    | 'contact'
    | 'newsletter'
    | 'footer';
  enabled: boolean;
  data: any;
}

export interface StoreProduct {
  id?: string;
  title: string;
  description?: string;
  price: number;
  compareAtPrice?: number | null;
  cost?: number;
  category?: string;
  sku?: string;
  images?: string[];
  badge?: string;
}

export interface GeneratedStoreConfig {
  brand: GeneratedStoreBrand;
  theme: GeneratedStoreTheme;
  header: GeneratedStoreHeader;
  sections: StoreSection[];
  sampleProducts: StoreProduct[];
}

export interface GenerateStoreParams {
  prompt: string;
  storeName?: string;
  category?: string;
  brandColors?: {
    primary?: string;
    accent?: string;
    background?: string;
  };
  typography?: {
    headingFont?: string;
    bodyFont?: string;
  };
}

export interface ModifyStoreParams {
  prompt: string;
  currentConfig: any;
  storeId?: string;
}

export interface SaveStoreParams {
  storeId?: string;
  name: string;
  slug: string;
  config: any;
  products?: StoreProduct[];
  publishNow: boolean;
}

export interface SaveStoreResult {
  storeId: string;
  name: string;
  slug: string;
  isPublished: boolean;
  publicUrl?: string;
  storeUrl?: string;
}

export const aiService = {
  /**
   * Generates a complete ecommerce store configuration using AI from natural language prompt
   */
  async generateStore(params: GenerateStoreParams): Promise<GeneratedStoreConfig> {
    const res = await apiClient.post<{ success: boolean; data: GeneratedStoreConfig; message: string }>(
      '/ai/generate',
      params
    );
    return res.data.data;
  },

  /**
   * Modifies an existing store configuration conversationally (e.g. "change color to emerald", "add 20% discount banner")
   */
  async modifyStore(
    params: ModifyStoreParams
  ): Promise<{ updatedConfig: GeneratedStoreConfig; changesSummary: string }> {
    const res = await apiClient.post<{
      success: boolean;
      data: { updatedConfig: GeneratedStoreConfig; changesSummary: string };
      message: string;
    }>('/ai/modify', params);
    return res.data.data;
  },

  /**
   * Saves store configuration as a draft or publishes live to public internet
   */
  async saveOrPublishStore(params: SaveStoreParams): Promise<SaveStoreResult> {
    const res = await apiClient.post<{ success: boolean; data: SaveStoreResult; message: string }>(
      '/ai/save',
      params
    );
    return res.data.data;
  },

  /**
   * Retrieves current active theme/configuration for a store if previously generated
   */
  async getStoreTheme(storeId: string): Promise<GeneratedStoreConfig | null> {
    try {
      const res = await apiClient.get<{ success: boolean; data: any }>(`/templates/stores/${storeId}`);
      if (res.data?.data?.draft || res.data?.data?.published) {
        return res.data.data.draft || res.data.data.published;
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * Retrieves AI monthly quota and usage metrics
   */
  async getUsage(): Promise<{
    used: number;
    limit: number;
    remaining: number;
    planName: string;
    model: string;
    isOpenAiConnected: boolean;
  }> {
    const res = await apiClient.get<{ success: boolean; data: any }>('/ai/usage');
    return res.data.data;
  },

  /**
   * Retrieves AI conversation and modification logs
   */
  async getConversations(storeId?: string): Promise<any[]> {
    const res = await apiClient.get<{ success: boolean; data: any[] }>('/ai/conversations', {
      params: { storeId },
    });
    return res.data.data;
  },
};

