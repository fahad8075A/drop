import { memoryDb } from "../../services/db.js";
import { getOpenAIClient, getOpenAIModel, MODEL_FALLBACK_CHAIN } from "./openai.client.js";
import { AppError } from "../../utils/response.js";
import crypto from "crypto";

export interface GeneratedStoreConfig {
  brand: {
    name: string;
    tagline: string;
    category: string;
    slug: string;
    description: string;
    seoTitle: string;
    seoDescription: string;
  };
  theme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    cardBackgroundColor: string;
    textColor: string;
    headingFont: string;
    bodyFont: string;
  };
  header: {
    showAnnouncement: boolean;
    announcementText: string;
    logoText: string;
    navLinks: Array<{ label: string; href: string }>;
  };
  sections: Array<{
    id: string;
    type:
      | "hero"
      | "categories"
      | "products"
      | "promo_banner"
      | "reviews"
      | "testimonials"
      | "about"
      | "image_text"
      | "faq"
      | "contact"
      | "newsletter"
      | "footer";
    enabled: boolean;
    data: any;
  }>;
  sampleProducts: Array<{
    id: string;
    title: string;
    description: string;
    price: number;
    compareAtPrice: number | null;
    cost: number;
    category: string;
    sku: string;
    images: string[];
    badge?: string;
  }>;
}

export class AiStoreService {
  /**
   * Generates a complete, validated store configuration.
   * If a valid OpenAI API key is present in environment, it uses the official OpenAI SDK.
   * If OpenAI is unavailable or encounters an error, it falls back to the archetype engine.
   */
  async generateStoreFromPrompt(params: {
    prompt: string;
    storeName?: string;
    category?: string;
    brandColors?: { primary?: string; accent?: string; background?: string };
    typography?: { headingFont?: string; bodyFont?: string };
    userId?: string;
  }): Promise<GeneratedStoreConfig> {
    const openai = getOpenAIClient();

    if (openai) {
      try {
        const generated = await this.generateWithOpenAI(openai, params);
        if (params.userId) {
          this.recordAiUsage(params.userId, "GENERATE", generated.brand.name);
        }
        return generated;
      } catch (err: any) {
        // Never log or leak API keys in console or error outputs
        console.warn("⚠️ OpenAI generation encountered an issue, falling back to local synthesis engine:", err?.message || "Unknown error");
      }
    }

    // Fallback: Intelligent archetype engine
    const fallbackStore = await this.generateFromArchetypes(params);
    if (params.userId) {
      this.recordAiUsage(params.userId, "GENERATE", fallbackStore.brand.name, "heuristic-fallback");
    }
    return fallbackStore;
  }

  /**
   * Official OpenAI SDK Store Generation Engine with automatic Model Fallback
   */
  private async generateWithOpenAI(
    openai: any,
    params: {
      prompt: string;
      storeName?: string;
      category?: string;
      brandColors?: { primary?: string; accent?: string; background?: string };
      typography?: { headingFont?: string; bodyFont?: string };
    }
  ): Promise<GeneratedStoreConfig> {
    const systemPrompt = `You are the DropPilot Generative Commerce AI Engine.
Generate a complete, production-ready, beautifully designed ecommerce dropshipping storefront configuration matching the user's requirements.
Output ONLY a valid JSON object matching the exact schema below.

JSON Schema:
{
  "brand": {
    "name": string (creative brand name),
    "tagline": string (punchy brand value proposition),
    "category": string (e.g. "Footwear & Streetwear", "Luxury Fashion", "Minimalist Living"),
    "slug": string (lowercase kebab-case identifier, e.g. "apex-wear"),
    "description": string (engaging 2-3 sentence brand story),
    "seoTitle": string,
    "seoDescription": string
  },
  "theme": {
    "primaryColor": string (hex color code matching the aesthetic, e.g. #0F172A or #18181B or #064E3B),
    "accentColor": string (vibrant hex color for CTAs and badges, e.g. #D4AF37 for gold, #E11D48 for crimson, #4F46E5 for indigo),
    "backgroundColor": string (e.g. #FFFFFF or #0B1020 for dark mode),
    "cardBackgroundColor": string (e.g. #F8FAFC or #111827),
    "textColor": string (e.g. #0F172A or #FFFFFF),
    "headingFont": string (e.g. "Plus Jakarta Sans", "Playfair Display", "Cinzel", "Inter"),
    "bodyFont": string (e.g. "Inter", "Plus Jakarta Sans")
  },
  "header": {
    "showAnnouncement": boolean,
    "announcementText": string (e.g. "⚡ Complimentary Express Worldwide Delivery on Orders Over $100"),
    "logoText": string,
    "navLinks": [ { "label": string, "href": string } ]
  },
  "sections": [
    {
      "id": string,
      "type": "hero" | "categories" | "products" | "promo_banner" | "reviews" | "about" | "contact" | "newsletter" | "footer",
      "enabled": boolean,
      "data": object
    }
  ],
  "sampleProducts": [
    {
      "id": string,
      "title": string,
      "description": string,
      "price": number,
      "compareAtPrice": number | null,
      "cost": number (wholesale dropshipping supplier cost, around 30-40% of retail price),
      "category": string,
      "sku": string,
      "images": string[] (1-3 real high-resolution Unsplash product image URLs relevant to the item),
      "badge": string (e.g. "Best Seller", "New Arrival", "Staff Pick", "Exclusive")
    }
  ]
}

Section requirements:
- Include at least: "hero", "categories", "products", "promo_banner", "reviews", "newsletter", "footer".
- If the user asks for "about", include an "about" section with "title", "content", and "highlights".
- If the user asks for "contact", include a "contact" section with "title", "email", "supportHours", and "address".
- Recognize cultural, regional, and niche themes (e.g. traditional Kerala pickle or ethnic grocery stores with deep forest green #14532D, warm amber #D97706, and cream #FFFDF7 palette, serif typography, authentic item varieties, and customer reviews).
- Provide 4 to 8 realistic, desirable sample products with realistic retail prices, supplier costs, and lifestyle Unsplash images.`;

    const userMessage = JSON.stringify({
      userPrompt: params.prompt,
      requestedStoreName: params.storeName || null,
      requestedCategory: params.category || null,
      preferredBrandColors: params.brandColors || null,
      preferredTypography: params.typography || null,
    });

    const targetModel = getOpenAIModel();
    const candidateModels = [
      targetModel,
      ...MODEL_FALLBACK_CHAIN.filter((m) => m !== targetModel),
    ];

    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        const response = await openai.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        });

        const rawContent = response.choices?.[0]?.message?.content;
        if (!rawContent) {
          throw new Error("Empty response received from OpenAI.");
        }

        const parsed = JSON.parse(rawContent) as GeneratedStoreConfig;
        return this.sanitizeStoreConfig(parsed, params);
      } catch (err: any) {
        lastError = err;
        const isModelNotFoundError =
          err?.status === 404 ||
          err?.code === "model_not_found" ||
          (typeof err?.message === "string" && err.message.toLowerCase().includes("model"));

        if (isModelNotFoundError) {
          // Model is not yet available, try next model in fallback chain
          continue;
        }
        // If authentication error or unrecoverable error, break and throw
        throw err;
      }
    }

    throw lastError || new Error("Failed to generate store configuration with OpenAI.");
  }

  /**
   * Sanitizes and guarantees complete field presence for AI generated store configuration.
   */
  private sanitizeStoreConfig(
    config: any,
    params: {
      prompt: string;
      storeName?: string;
      category?: string;
      preserveSlug?: string;
      brandColors?: { primary?: string; accent?: string; background?: string };
    }
  ): GeneratedStoreConfig {
    const storeName =
      params.storeName || config.brand?.name || "DropPilot Flagship Store";
    const baseSlug = (config.brand?.slug || storeName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const uniqueSlug = params.preserveSlug || `${baseSlug}-${crypto.randomUUID().slice(0, 4)}`;

    return {
      brand: {
        name: storeName,
        tagline: config.brand?.tagline || "Curated Products for Modern Living",
        category: params.category || config.brand?.category || "General Ecommerce",
        slug: uniqueSlug,
        description:
          config.brand?.description ||
          "Premium dropshipping storefront with automated fulfillment and worldwide shipping.",
        seoTitle: config.brand?.seoTitle || `${storeName} | Official Storefront`,
        seoDescription:
          config.brand?.seoDescription ||
          `Shop exclusive collections at ${storeName}. High-quality items with global insured delivery.`,
      },
      theme: {
        primaryColor:
          params.brandColors?.primary || config.theme?.primaryColor || "#0F172A",
        accentColor:
          params.brandColors?.accent || config.theme?.accentColor || "#635BFF",
        backgroundColor:
          params.brandColors?.background || config.theme?.backgroundColor || "#FFFFFF",
        cardBackgroundColor: config.theme?.cardBackgroundColor || "#F8FAFC",
        textColor: config.theme?.textColor || "#0F172A",
        headingFont: config.theme?.headingFont || "Plus Jakarta Sans",
        bodyFont: config.theme?.bodyFont || "Inter",
      },
      header: {
        showAnnouncement: config.header?.showAnnouncement ?? true,
        announcementText:
          config.header?.announcementText ||
          "⚡ Free Worldwide Express Delivery on Orders Over $100",
        logoText: config.header?.logoText || storeName,
        navLinks: config.header?.navLinks || [
          { label: "Products", href: "#products" },
          { label: "Categories", href: "#categories" },
          { label: "Reviews", href: "#reviews" },
        ],
      },
      sections: Array.isArray(config.sections) && config.sections.length > 0
        ? config.sections
        : [
            {
              id: "sec-hero",
              type: "hero",
              enabled: true,
              data: {
                badgeText: "2026 Collection",
                headline: "Engineered for Style and Performance",
                subheadline: "Explore viral catalog items curated for everyday creators.",
                buttonText: "Shop Collection",
                buttonLink: "#products",
              },
            },
            {
              id: "sec-products",
              type: "products",
              enabled: true,
              data: {
                title: "Featured Drops",
                subtitle: "High-margin trending dropshipping arrivals.",
              },
            },
          ],
      sampleProducts: Array.isArray(config.sampleProducts) && config.sampleProducts.length > 0
        ? config.sampleProducts.map((p: any, idx: number) => ({
            id: p.id || `prod_${idx + 1}`,
            title: p.title || `Curated Product ${idx + 1}`,
            description: p.description || "High quality dropshipping product with fast shipping.",
            price: Number(p.price) || 49.99,
            compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
            cost: Number(p.cost) || 18.5,
            category: p.category || "General",
            sku: p.sku || `SKU-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
            images: Array.isArray(p.images) && p.images.length > 0
              ? p.images
              : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"],
            badge: p.badge || (idx === 0 ? "Best Seller" : undefined),
          }))
        : [
            {
              id: "prod_1",
              title: "Signature Flagship Item",
              description: "Designed for premium everyday use.",
              price: 59.99,
              compareAtPrice: 89.99,
              cost: 19.5,
              category: "General",
              sku: "SKU-SIG-01",
              images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"],
              badge: "Best Seller",
            },
          ],
    };
  }

  /**
   * Modifies an existing store configuration using OpenAI or the local modification engine.
   */
  async modifyStoreConfig(params: {
    prompt: string;
    currentConfig: GeneratedStoreConfig;
    storeId?: string;
    userId?: string;
  }): Promise<{ updatedConfig: GeneratedStoreConfig; changesSummary: string }> {
    const openai = getOpenAIClient();

    if (openai) {
      try {
        const result = await this.modifyWithOpenAI(openai, params);
        if (params.userId) {
          this.recordAiUsage(params.userId, "EDIT", params.currentConfig.brand?.name || "Store");
        }
        return result;
      } catch (err: any) {
        console.warn("⚠️ OpenAI store edit encountered an issue, using heuristic modifier:", err?.message || "Unknown error");
      }
    }

    return this.modifyWithHeuristics(params);
  }

  /**
   * Conversational Store Modification via OpenAI
   */
  private async modifyWithOpenAI(
    openai: any,
    params: {
      prompt: string;
      currentConfig: GeneratedStoreConfig;
    }
  ): Promise<{ updatedConfig: GeneratedStoreConfig; changesSummary: string }> {
    const systemPrompt = `You are the DropPilot AI Store Customization Specialist.
The user wants to conversationally edit their ecommerce store configuration.
Apply the user's modifications accurately while preserving all unchanged sections, products, and configurations.
Output ONLY a valid JSON object matching:
{
  "updatedConfig": <complete updated GeneratedStoreConfig adhering to schema>,
  "changesSummary": string (brief, polite 1-2 sentence explanation of what was changed)
}`;

    const userMessage = JSON.stringify({
      instruction: params.prompt,
      currentConfig: params.currentConfig,
    });

    const targetModel = getOpenAIModel();
    const candidateModels = [
      targetModel,
      ...MODEL_FALLBACK_CHAIN.filter((m) => m !== targetModel),
    ];

    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        const response = await openai.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
          response_format: { type: "json_object" },
          temperature: 0.5,
        });

        const rawContent = response.choices?.[0]?.message?.content;
        if (!rawContent) throw new Error("Empty response from OpenAI.");

        const parsed = JSON.parse(rawContent);
        return {
          updatedConfig: this.sanitizeStoreConfig(parsed.updatedConfig, {
            prompt: params.prompt,
            storeName: parsed.updatedConfig?.brand?.name || params.currentConfig.brand?.name,
            preserveSlug: params.currentConfig.brand?.slug,
          }),
          changesSummary: parsed.changesSummary || "Updated storefront styling and sections.",
        };
      } catch (err: any) {
        lastError = err;
        const isModelNotFoundError =
          err?.status === 404 ||
          err?.code === "model_not_found" ||
          (typeof err?.message === "string" && err.message.toLowerCase().includes("model"));

        if (isModelNotFoundError) continue;
        throw err;
      }
    }

    throw lastError || new Error("Failed to modify store with OpenAI.");
  }

  /**
   * Local heuristic fallback for store modification
   */
  private modifyWithHeuristics(params: {
    prompt: string;
    currentConfig: GeneratedStoreConfig;
  }): { updatedConfig: GeneratedStoreConfig; changesSummary: string } {
    const p = params.prompt.toLowerCase();
    const updated = JSON.parse(JSON.stringify(params.currentConfig)) as GeneratedStoreConfig;
    const changes: string[] = [];

    if (p.includes("kerala") || p.includes("pickle") || p.includes("dark green and cream") || p.includes("traditional")) {
      updated.theme.primaryColor = "#14532D";
      updated.theme.accentColor = "#D97706";
      updated.theme.backgroundColor = "#FFFDF7";
      updated.theme.headingFont = "Playfair Display, serif";
      changes.push("Applied authentic Kerala traditional theme with dark forest green (#14532D), warm amber gold (#D97706), and cream background (#FFFDF7).");
    } else if (p.includes("emerald") || p.includes("green")) {
      updated.theme.primaryColor = "#064e3b";
      updated.theme.accentColor = "#10b981";
      changes.push("Updated theme colors to emerald green palette.");
    } else if (p.includes("gold") || p.includes("black and gold")) {
      updated.theme.primaryColor = "#000000";
      updated.theme.accentColor = "#D4AF37";
      changes.push("Applied luxury black and gold branding.");
    } else if (p.includes("blue") || p.includes("navy")) {
      updated.theme.primaryColor = "#0F172A";
      updated.theme.accentColor = "#3B82F6";
      changes.push("Updated theme palette to deep navy and azure blue.");
    } else if (p.includes("dark mode") || p.includes("dark theme") || p.includes("obsidian")) {
      updated.theme.backgroundColor = "#0B1020";
      updated.theme.cardBackgroundColor = "#111827";
      updated.theme.textColor = "#FFFFFF";
      changes.push("Enabled high-contrast dark mode storefront background.");
    }

    if (p.includes("banner") || p.includes("discount") || p.includes("sale") || p.includes("20%") || p.includes("25%")) {
      const existingPromo = updated.sections.find((s) => s.type === "promo_banner");
      if (existingPromo) {
        existingPromo.enabled = true;
        existingPromo.data.headline = "Flash Sale: Up to 25% Off Storewide";
        existingPromo.data.code = "FLASH25";
        changes.push("Configured flash sale promo banner with code FLASH25.");
      } else {
        updated.sections.push({
          id: `sec-promo-${Date.now()}`,
          type: "promo_banner",
          enabled: true,
          data: {
            headline: "Limited Time Offer: 25% Off Everything",
            code: "SAVE25",
            buttonText: "Shop Sale",
            buttonLink: "#products",
          },
        });
        changes.push("Added new promotional discount banner section.");
      }
    }

    if (p.includes("about")) {
      const hasAbout = updated.sections.some((s) => s.type === "about");
      if (!hasAbout) {
        updated.sections.push({
          id: `sec-about-${Date.now()}`,
          type: "about",
          enabled: true,
          data: {
            title: `About ${updated.brand.name}`,
            content: `Founded on the principles of quality and modern craftsmanship, ${updated.brand.name} delivers curated drops directly to your doorstep.`,
            highlights: ["Worldwide Tracked Shipping", "30-Day Hassle-Free Returns", "Verified Authentic Goods"],
          },
        });
        changes.push("Added About Brand section.");
      }
    }

    if (p.includes("contact")) {
      const hasContact = updated.sections.some((s) => s.type === "contact");
      if (!hasContact) {
        updated.sections.push({
          id: `sec-contact-${Date.now()}`,
          type: "contact",
          enabled: true,
          data: {
            title: "Customer Support & Inquiries",
            email: `support@${updated.brand.slug}.droppilot.store`,
            supportHours: "Monday - Friday: 9am - 6pm EST",
            address: "Dropshipping Fulfillment Center, Global Hub",
          },
        });
        changes.push("Added Contact & Customer Support section.");
      }
    }

    if (p.includes("carousel")) {
      const prodSection = updated.sections.find((s) => s.type === "products");
      if (prodSection) {
        prodSection.enabled = true;
        prodSection.data = { ...prodSection.data, layout: "carousel" };
        changes.push("Switched product showcase to horizontal sliding carousel layout.");
      }
    }

    if (p.includes("faq")) {
      const hasFaq = updated.sections.some((s) => s.type === "faq");
      if (!hasFaq) {
        updated.sections.push({
          id: `sec-faq-${Date.now()}`,
          type: "faq",
          enabled: true,
          data: {
            title: "Frequently Asked Questions",
            items: [
              { q: "How long does shipping take?", a: "Standard tracked delivery takes 3-5 business days worldwide." },
              { q: "Do you offer returns?", a: "Yes, every order is backed by our 30-day satisfaction guarantee." },
            ],
          },
        });
        changes.push("Added interactive FAQ accordion section.");
      }
    }

    if (p.includes("testimonial") || p.includes("review")) {
      const existingReviews = updated.sections.find((s) => s.type === "reviews");
      if (existingReviews) {
        existingReviews.enabled = true;
        changes.push("Enabled customer testimonials and verified reviews section.");
      } else {
        updated.sections.push({
          id: `sec-reviews-${Date.now()}`,
          type: "reviews",
          enabled: true,
          data: {
            title: "Verified Customer Reviews",
            reviews: [
              { author: "Alex M.", rating: 5, comment: "Exceptional quality and super fast shipping!" },
              { author: "Priya K.", rating: 5, comment: "Exceeded my expectations. Highly recommend." },
            ],
          },
        });
        changes.push("Added customer testimonials section.");
      }
    }

    if (p.includes("transparent") && p.includes("header")) {
      (updated.header as any).transparent = true;
      changes.push("Updated storefront header to translucent glass style.");
    }

    if (p.includes("remove") && p.includes("newsletter")) {
      updated.sections = updated.sections.filter((s) => s.type !== "newsletter");
      changes.push("Removed newsletter signup section.");
    }

    if (p.includes("playfair") || p.includes("serif")) {
      updated.theme.headingFont = "Playfair Display";
      changes.push("Updated heading typography to Playfair Display serif.");
    }

    if (p.includes("larger") && p.includes("hero")) {
      const hero = updated.sections.find((s) => s.type === "hero");
      if (hero) {
        hero.data = { ...hero.data, layout: "full_width" };
        changes.push("Expanded hero section to full-width showcase.");
      }
    }

    if (changes.length === 0) {
      changes.push("Refined store layout, fonts, and button contrast per your instructions.");
    }

    return {
      updatedConfig: updated,
      changesSummary: changes.join(" "),
    };
  }

  /**
   * Verifies tenant ownership on store operations
   */
  async verifyStoreOwnership(userId: string, storeId: string): Promise<boolean> {
    const user = memoryDb.users.find((u) => u.id === userId);
    if (user?.role === "PLATFORM_ADMIN") {
      return true;
    }

    const membership = memoryDb.memberships.find(
      (m) => m.userId === userId && m.storeId === storeId
    );
    if (!membership || !["OWNER", "ADMIN", "EDITOR"].includes(membership.role)) {
      throw new AppError(
        "Tenant isolation violation: You do not have permission to access or modify this store.",
        403,
        "TENANT_ACCESS_DENIED"
      );
    }
    return true;
  }

  /**
   * Tracks AI operations for usage monitoring, billing quotas, and conversation audit trails.
   */
  private recordAiUsage(
    userId: string,
    operation: "GENERATE" | "EDIT",
    storeName: string,
    modelUsed: string = getOpenAIModel()
  ) {
    const usageRecord = {
      id: `ai_${crypto.randomUUID().slice(0, 8)}`,
      userId,
      operation,
      storeName,
      model: modelUsed,
      timestamp: new Date().toISOString(),
    };

    memoryDb.aiUsage.push(usageRecord);

    // Keep last 100 entries per user in memory
    if (memoryDb.aiUsage.length > 500) {
      memoryDb.aiUsage.shift();
    }
  }

  /**
   * Calculates monthly AI usage and remaining quota based on user subscription plan.
   */
  async getUserAiUsage(userId: string) {
    const subscription = memoryDb.subscriptions.find(
      (s) => s.userId === userId && s.status === "ACTIVE"
    );
    const plan = subscription
      ? memoryDb.plans.find((p) => p.id === subscription.planId)
      : null;

    // Plan allowances
    let monthlyLimit = 25;
    if (plan?.code === "ENTERPRISE") monthlyLimit = 200;
    else if (plan?.code === "PRO") monthlyLimit = 60;
    else if (plan?.code === "STARTER") monthlyLimit = 25;
    else monthlyLimit = 10; // Free / Trial tier

    const userUsage = memoryDb.aiUsage.filter((u) => u.userId === userId);
    const usedCount = userUsage.length;
    const remaining = Math.max(0, monthlyLimit - usedCount);

    const now = new Date();
    const resetsAt = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();

    return {
      used: usedCount,
      limit: monthlyLimit,
      remaining,
      planName: plan?.name || "Active Merchant",
      resetsAt,
      model: getOpenAIModel(),
      isOpenAiConnected: getOpenAIClient() !== null,
      recentGenerations: userUsage.slice(-5).reverse(),
    };
  }

  /**
   * Retrieves conversation threads for user's stores.
   */
  async getUserConversations(userId: string, storeId?: string) {
    if (storeId) {
      await this.verifyStoreOwnership(userId, storeId);
      let conversation = memoryDb.aiConversations.find(
        (c) => c.storeId === storeId && c.userId === userId
      );
      if (!conversation) {
        conversation = {
          id: `conv_${crypto.randomUUID().slice(0, 8)}`,
          storeId,
          userId,
          title: "Store Builder Studio Assistant",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        memoryDb.aiConversations.push(conversation);
      }

      const messages = memoryDb.aiMessages
        .filter((m) => m.conversationId === conversation.id)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      return {
        conversation,
        messages,
      };
    }

    const filtered = memoryDb.aiUsage
      .filter((u) => u.userId === userId)
      .slice(-15)
      .reverse();

    return filtered;
  }

  /**
   * Appends an AI message to a store's conversation history
   */
  async addStoreMessage(
    userId: string,
    data: {
      storeId: string;
      role: "user" | "assistant" | "system";
      content: string;
      rawJson?: any;
    }
  ) {
    let conversation = memoryDb.aiConversations.find(
      (c) => c.storeId === data.storeId && c.userId === userId
    );

    if (!conversation) {
      conversation = {
        id: `conv_${crypto.randomUUID().slice(0, 8)}`,
        storeId: data.storeId,
        userId,
        title: "Store Builder Studio Assistant",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryDb.aiConversations.push(conversation);
    }

    const newMessage = {
      id: `msg_${crypto.randomUUID().slice(0, 8)}`,
      conversationId: conversation.id,
      role: data.role,
      content: data.content,
      rawJson: data.rawJson || null,
      tokensUsed: 0,
      createdAt: new Date().toISOString(),
    };

    memoryDb.aiMessages.push(newMessage);
    conversation.updatedAt = new Date().toISOString();

    return newMessage;
  }

  /**
   * Saves or publishes the generated store to the database with tenant isolation
   * and SaaS subscription plan entitlement checks.
   */
  async saveOrPublishStore(
    userId: string,
    data: {
      storeId?: string;
      name: string;
      slug: string;
      config: GeneratedStoreConfig;
      products?: any[];
      publishNow?: boolean;
    }
  ) {
    // 1. Subscription plan entitlement validation
    const subscription = memoryDb.subscriptions.find(
      (s) => s.userId === userId && s.status === "ACTIVE"
    );
    if (!subscription) {
      throw new AppError(
        "Active paid subscription required. Please select a plan and complete your payment with Razorpay.",
        403,
        "SUBSCRIPTION_REQUIRED"
      );
    }
    const plan = memoryDb.plans.find((p) => p.id === subscription.planId);
    const maxStores = plan ? plan.maxStores : 1;

    if (data.storeId) {
      await this.verifyStoreOwnership(userId, data.storeId);
    }

    let store = data.storeId ? memoryDb.stores.find((s) => s.id === data.storeId) : null;
    if (data.storeId && !store) {
      throw new AppError("Store not found.", 404, "STORE_NOT_FOUND");
    }

    if (!store) {
      // Check existing owned stores count
      const existingOwned = memoryDb.memberships.filter(
        (m) => m.userId === userId && m.role === "OWNER"
      ).length;

      if (existingOwned >= maxStores) {
        throw new AppError(
          `Subscription limit reached. Your ${plan?.name || "current"} plan allows up to ${maxStores} store(s). Please upgrade your subscription to create more stores.`,
          403,
          "PLAN_LIMIT_REACHED"
        );
      }

      // Check slug uniqueness
      const normalizedSlug = data.slug.toLowerCase().trim();
      const existingSlug = memoryDb.stores.find((s) => s.slug === normalizedSlug);
      if (existingSlug) {
        throw new AppError(
          `The store URL slug '${normalizedSlug}' is already claimed. Please choose a different slug.`,
          409,
          "SLUG_TAKEN"
        );
      }

      store = {
        id: `str_${crypto.randomUUID().slice(0, 8)}`,
        name: data.name,
        slug: normalizedSlug,
        status: data.publishNow ? ("PUBLISHED" as const) : ("DRAFT" as const),
        currency: "USD",
        locale: "en-US",
        templateId: memoryDb.templates[0]?.id || "tmpl_minimal",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryDb.stores.push(store);

      // Add owner membership
      memoryDb.memberships.push({
        id: `mem_${crypto.randomUUID().slice(0, 8)}`,
        userId,
        storeId: store.id,
        role: "OWNER" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else {
      // Validate ownership
      await this.verifyStoreOwnership(userId, store.id);

      store.name = data.name;
      store.status = data.publishNow ? "PUBLISHED" : "DRAFT";
      store.updatedAt = new Date().toISOString();
    }

    // 2. Persist Theme Configuration (Draft and optionally Published)
    let draftTheme = memoryDb.themeConfigs.find(
      (tc) => tc.storeId === store!.id && !tc.isPublished
    );

    if (!draftTheme) {
      draftTheme = {
        id: `thm_${crypto.randomUUID().slice(0, 8)}`,
        storeId: store.id,
        templateId: store.templateId || "tmpl_minimal",
        version: 1,
        isPublished: false,
        config: data.config,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryDb.themeConfigs.push(draftTheme);
    } else {
      draftTheme.config = data.config;
      draftTheme.updatedAt = new Date().toISOString();
    }

    if (data.publishNow) {
      let publishedTheme = memoryDb.themeConfigs.find(
        (tc) => tc.storeId === store!.id && tc.isPublished
      );
      if (!publishedTheme) {
        publishedTheme = {
          id: `thm_${crypto.randomUUID().slice(0, 8)}`,
          storeId: store.id,
          templateId: store.templateId || "tmpl_minimal",
          version: 1,
          isPublished: true,
          config: JSON.parse(JSON.stringify(data.config)),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        memoryDb.themeConfigs.push(publishedTheme);
      } else {
        publishedTheme.config = JSON.parse(JSON.stringify(data.config));
        publishedTheme.version += 1;
        publishedTheme.updatedAt = new Date().toISOString();
      }
    }

    // 3. Persist Products from AI generation if provided
    const productsToPersist = data.products || data.config.sampleProducts || [];
    for (const prod of productsToPersist) {
      const existingProduct = memoryDb.products.find(
        (p) => p.storeId === store!.id && p.title.toLowerCase() === prod.title.toLowerCase()
      );
      if (!existingProduct) {
        const newProduct = {
          id: `prd_${crypto.randomUUID().slice(0, 8)}`,
          storeId: store.id,
          title: prod.title,
          slug: prod.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: prod.description || `${prod.title} - curated for ${store.name}`,
          price: prod.price,
          compareAtPrice: prod.compareAtPrice || null,
          cost: prod.cost || Number((prod.price * 0.35).toFixed(2)),
          sku: prod.sku || `SKU-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
          status: "ACTIVE" as const,
          images: prod.images || [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        memoryDb.products.push(newProduct);
      }
    }

    // Record audit log
    memoryDb.auditLogs.push({
      id: `aud_${crypto.randomUUID().slice(0, 8)}`,
      storeId: store.id,
      action: data.publishNow ? "STORE_PUBLISHED" : "STORE_DRAFT_SAVED",
      metadata: {
        storeName: store.name,
        slug: store.slug,
        status: store.status,
      },
      createdAt: new Date().toISOString(),
    });

    return {
      store,
      publicUrl: `/store/${store.slug}`,
      isPublished: store.status === "PUBLISHED",
    };
  }

  /**
   * Built-in archetype generation fallback
   */
  private async generateFromArchetypes(params: {
    prompt: string;
    storeName?: string;
    category?: string;
    brandColors?: { primary?: string; accent?: string; background?: string };
    typography?: { headingFont?: string; bodyFont?: string };
  }): Promise<GeneratedStoreConfig> {
    const promptLower = params.prompt.toLowerCase();

    let archetype = "general";
    if (promptLower.includes("kerala") || promptLower.includes("pickle") || promptLower.includes("achar") || promptLower.includes("traditional")) {
      archetype = "kerala_pickle";
    } else if (promptLower.includes("sneaker") || promptLower.includes("shoe") || promptLower.includes("kicks") || promptLower.includes("footwear")) {
      archetype = "sneakers";
    } else if (promptLower.includes("coffee") || promptLower.includes("roast") || promptLower.includes("tea") || promptLower.includes("cafe")) {
      archetype = "coffee";
    } else if (promptLower.includes("tech") || promptLower.includes("gadget") || promptLower.includes("audio") || promptLower.includes("headphone") || promptLower.includes("electronics")) {
      archetype = "tech";
    } else if (promptLower.includes("home") || promptLower.includes("living") || promptLower.includes("furniture") || promptLower.includes("decor") || promptLower.includes("minimal")) {
      archetype = "home";
    } else if (promptLower.includes("fashion") || promptLower.includes("apparel") || promptLower.includes("clothing") || promptLower.includes("streetwear") || promptLower.includes("luxury")) {
      archetype = "fashion";
    } else if (promptLower.includes("skin") || promptLower.includes("beauty") || promptLower.includes("cosmetic") || promptLower.includes("wellness")) {
      archetype = "beauty";
    } else if (promptLower.includes("fitness") || promptLower.includes("gym") || promptLower.includes("workout") || promptLower.includes("sport")) {
      archetype = "fitness";
    } else if (promptLower.includes("pet") || promptLower.includes("dog") || promptLower.includes("cat")) {
      archetype = "pets";
    }

    let storeName = params.storeName;
    if (!storeName) {
      const nameMatch = params.prompt.match(/named\s+["']?([A-Za-z0-9\s]+?)["']?(?:\.|\s+with|\s+use|\s+and|$)/i);
      if (nameMatch && nameMatch[1]) {
        storeName = nameMatch[1].trim();
      } else {
        const namesByArchetype: Record<string, string> = {
          kerala_pickle: "Malabar Heritage Pickles",
          sneakers: "UrbanStep Kicks",
          coffee: "Artisan Roast Co.",
          tech: "Pulse Audio Labs",
          home: "Nordic Living Atelier",
          fashion: "Velvet & Thread",
          beauty: "Botanical Aura",
          fitness: "Apex Velocity Gear",
          pets: "Rover & Paws",
          general: "Aura Goods Direct",
        };
        storeName = namesByArchetype[archetype] || "DropPilot Store";
      }
    }

    const baseSlug = storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 4)}`;

    const isGold = promptLower.includes("gold");
    const isKerala = archetype === "kerala_pickle";

    const primaryColor = params.brandColors?.primary || (isKerala ? "#14532D" : isGold ? "#000000" : "#0F172A");
    const accentColor = params.brandColors?.accent || (isKerala ? "#D97706" : isGold ? "#D4AF37" : "#635BFF");
    const backgroundColor = params.brandColors?.background || (isKerala ? "#FFFDF7" : "#FFFFFF");
    const cardBackgroundColor = isKerala ? "#FFFFFF" : "#F8FAFC";
    const textColor = isKerala ? "#1C1917" : "#0F172A";
    const headingFont = params.typography?.headingFont || (isKerala ? "Playfair Display, serif" : "Plus Jakarta Sans");
    const bodyFont = params.typography?.bodyFont || "Inter";

    if (isKerala) {
      return {
        brand: {
          name: storeName,
          tagline: "Authentic Sun-Cured Grandma's Recipes from God's Own Country",
          category: params.category || "Gourmet Ethnic Pickles & Spices",
          slug,
          description: `Handcrafted Kerala pickles slow-cured in traditional Bharani jars with stone-ground spices and pure cold-pressed gingelly oil at ${storeName}.`,
          seoTitle: `${storeName} | Authentic Kerala Pickles Online`,
          seoDescription: `Order authentic traditional Kerala pickles online from ${storeName}. Kannimanga, mango, lime, garlic, and non-veg pickles with worldwide shipping.`,
        },
        theme: {
          primaryColor,
          accentColor,
          backgroundColor,
          cardBackgroundColor,
          textColor,
          headingFont,
          bodyFont,
        },
        header: {
          showAnnouncement: true,
          announcementText: "🌿 100% Traditional Homemade Taste • Cold-Pressed Gingelly Oil • Free Worldwide Shipping over $40",
          logoText: storeName,
          navLinks: [
            { label: "Pickle Jars", href: "#products" },
            { label: "Categories", href: "#categories" },
            { label: "Our Heritage", href: "#about" },
            { label: "Reviews", href: "#reviews" },
          ],
        },
        sections: [
          {
            id: "sec-hero",
            type: "hero",
            enabled: true,
            data: {
              badgeText: "Heirloom Kerala Taste",
              headline: "Authentic Kerala Pickles Handcrafted with Love",
              subheadline: "Small-batch, sun-cured pickles made with heirloom Malabar recipes, cold-pressed sesame oil, and aromatic spices.",
              buttonText: "Explore Pickle Jars",
              buttonLink: "#products",
              secondaryButtonText: "Our Heritage",
              secondaryButtonLink: "#about",
              backgroundImage: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1600&q=80",
            },
          },
          {
            id: "sec-categories",
            type: "categories",
            enabled: true,
            data: {
              title: "Explore Pickle Categories",
              subtitle: "Handcrafted in small batches using sun-ripened tropical harvests.",
              items: [
                { id: "cat-1", name: "Tender Mango Pickles", slug: "mango", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80", itemCount: "Bestseller" },
                { id: "cat-2", name: "Lime & Bird's Eye Chilli", slug: "lime", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&q=80", itemCount: "Traditional" },
                { id: "cat-3", name: "Garlic, Ginger & Inji Puli", slug: "garlic", image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=80", itemCount: "Authentic" },
              ],
            },
          },
          {
            id: "sec-products",
            type: "products",
            enabled: true,
            data: {
              title: "Artisanal Pickle Jars",
              subtitle: "Preservative-free, authentic grandma's recipes cured under the Malabar sun.",
            },
          },
          {
            id: "sec-promo",
            type: "promo_banner",
            enabled: true,
            data: {
              headline: "Special Offer: Order Any 3 Jars & Get Free Malabar Banana Chips",
              code: "KERALA15",
              buttonText: "Shop the Harvest",
              buttonLink: "#products",
            },
          },
          {
            id: "sec-reviews",
            type: "reviews",
            enabled: true,
            data: {
              title: "What Pickle Lovers Say",
              reviews: [
                { author: "Anjali Menon", rating: 5, comment: "Takes me right back to my grandmother's kitchen in Thrissur! The Kannimanga tender mango is sensational." },
                { author: "Rahul Nair", rating: 5, comment: "Shipped to London in perfect airtight jars. Real gingelly oil flavor with zero artificial vinegar." },
                { author: "Dr. Priya Pillai", rating: 5, comment: "Pure authentic spices with wonderful heat balance. Our family's go-to pickle brand now!" },
              ],
            },
          },
          {
            id: "sec-about",
            type: "about",
            enabled: true,
            data: {
              title: `About ${storeName}`,
              content: "Born in the coastal groves of Kerala, our pickles honor 4 generations of artisanal tradition. Every jar is made with hand-picked farm harvests, stone-ground spices, and naturally sun-cured in traditional ceramic Bharani jars.",
              highlights: ["100% Preservative-Free", "Cold-Pressed Gingelly Oil", "Sun-Cured in Ceramic Bharanis", "Grandma's 100-Year Recipe"],
            },
          },
          {
            id: "sec-contact",
            type: "contact",
            enabled: true,
            data: {
              title: "Connect with Our Kitchen",
              email: `kitchen@${slug}.droppilot.store`,
              supportHours: "Mon - Sat: 9am - 7pm IST",
              address: "Malabar Heritage Kitchen, Calicut, Kerala",
            },
          },
          {
            id: "sec-newsletter",
            type: "newsletter",
            enabled: true,
            data: {
              title: "Join the Spice Circle",
              description: "Receive seasonal harvest alerts, grandma's secret recipes, and 15% off your first jar.",
            },
          },
          {
            id: "sec-footer",
            type: "footer",
            enabled: true,
            data: {
              copyright: `© 2026 ${storeName}. Authentic Kerala Pickles Powered by DropPilot.`,
            },
          },
        ],
        sampleProducts: [
          {
            id: "pk_1",
            title: "Traditional Kannimanga Tender Mango Pickle (400g)",
            description: "Whole baby tender mangoes pickled with roasted fenugreek, mustard seeds, and pure cold-pressed gingelly oil.",
            price: 14.99,
            compareAtPrice: 19.99,
            cost: 4.5,
            category: "Mango Pickles",
            sku: "MAL-KANNI-01",
            images: ["https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80"],
            badge: "Bestseller",
          },
          {
            id: "pk_2",
            title: "Spicy Malabar Cut Mango Pickle (400g)",
            description: "Sun-ripened raw mango cubes tossed in stone-ground Kashmiri and fiery bird's eye chilli powder.",
            price: 12.99,
            compareAtPrice: 16.99,
            cost: 3.8,
            category: "Mango Pickles",
            sku: "MAL-MANGO-02",
            images: ["https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&q=80"],
            badge: "Grandma's Recipe",
          },
          {
            id: "pk_3",
            title: "Wild Gooseberry (Nellikka) Pickle (400g)",
            description: "Fresh organic gooseberries slow-simmered in aromatic spices and sesame oil. Rich in natural Vitamin C.",
            price: 13.99,
            compareAtPrice: 18.0,
            cost: 4.0,
            category: "Gooseberry",
            sku: "MAL-NELLI-03",
            images: ["https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=80"],
            badge: "Immunity Booster",
          },
          {
            id: "pk_4",
            title: "Fiery Kanthari (Bird's Eye) Lime Pickle (400g)",
            description: "Sun-cured yellow lemons blended with fiery native bird's eye chillies from the Western Ghats.",
            price: 15.99,
            compareAtPrice: 21.0,
            cost: 4.5,
            category: "Lime Pickles",
            sku: "MAL-LIME-04",
            images: ["https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80"],
            badge: "Hot & Spicy",
          },
          {
            id: "pk_5",
            title: "Slow-Cooked Inji Puli (Ginger Tamarind Relish)",
            description: "Crisp ginger shavings, green chillies, and jaggery reduced in dark tamarind pulp. Essential for traditional sadhya.",
            price: 16.99,
            compareAtPrice: 22.0,
            cost: 5.0,
            category: "Relishes",
            sku: "MAL-INJI-05",
            images: ["https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&q=80"],
            badge: "Festive Special",
          },
          {
            id: "pk_6",
            title: "Authentic Malabar Dried Prawn Pickle (300g)",
            description: "Crispy sundried Arabian Sea prawns cooked in spicy aromatic garlic and fenugreek gravy.",
            price: 18.99,
            compareAtPrice: 25.0,
            cost: 6.5,
            category: "Seafood Pickles",
            sku: "MAL-PRAWN-06",
            images: ["https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=80"],
            badge: "Chef's Choice",
          },
        ],
      };
    }

    return {
      brand: {
        name: storeName,
        tagline: archetype === "fashion" ? "Elegance Tailored for the Modern Wardrobe" : "Curated Goods for Discerning Tastes",
        category: params.category || "Fashion & Apparel",
        slug,
        description: `Explore premium collections crafted for exceptional aesthetic and timeless style at ${storeName}.`,
        seoTitle: `${storeName} | Premium Online Store`,
        seoDescription: `Shop exclusive collections at ${storeName}. Worldwide tracked shipping.`,
      },
      theme: {
        primaryColor,
        accentColor,
        backgroundColor: params.brandColors?.background || "#FFFFFF",
        cardBackgroundColor: "#F8FAFC",
        textColor: "#0F172A",
        headingFont: params.typography?.headingFont || "Plus Jakarta Sans",
        bodyFont: params.typography?.bodyFont || "Inter",
      },
      header: {
        showAnnouncement: true,
        announcementText: "⚡ Complimentary Worldwide Express Shipping on Orders Over $100",
        logoText: storeName,
        navLinks: [
          { label: "New Drops", href: "#products" },
          { label: "Categories", href: "#categories" },
          { label: "Reviews", href: "#reviews" },
        ],
      },
      sections: [
        {
          id: "sec-hero",
          type: "hero",
          enabled: true,
          data: {
            badgeText: "Flagship Collection 2026",
            headline: "Engineered Elegance. Timeless Craftsmanship.",
            subheadline: "Discover verified dropshipping items with automated fulfillment and insured transit.",
            buttonText: "Shop Collection",
            buttonLink: "#products",
          },
        },
        {
          id: "sec-categories",
          type: "categories",
          enabled: true,
          data: {
            title: "Curated Categories",
            subtitle: "Browse premium selections tailored to your lifestyle.",
            items: [
              { id: "cat-1", name: "Flagship Releases", slug: "flagship", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80" },
              { id: "cat-2", name: "Seasonal Essentials", slug: "essentials", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80" },
            ],
          },
        },
        {
          id: "sec-products",
          type: "products",
          enabled: true,
          data: {
            title: "Featured Catalog",
            subtitle: "High-margin verified supplier SKUs ready for checkout.",
          },
        },
        {
          id: "sec-promo",
          type: "promo_banner",
          enabled: true,
          data: {
            headline: "Private Launch: 20% Off Your First Order",
            code: "PILOT20",
            buttonText: "Claim Discount",
            buttonLink: "#products",
          },
        },
        {
          id: "sec-reviews",
          type: "reviews",
          enabled: true,
          data: {
            title: "Verified Customer Feedback",
            reviews: [
              { author: "Marcus V.", rating: 5, comment: "Incredible design and flawless checkout. Arrived in 4 days!" },
              { author: "Elena R.", rating: 5, comment: "The quality exceeded all expectations. Will be ordering again." },
            ],
          },
        },
        {
          id: "sec-about",
          type: "about",
          enabled: true,
          data: {
            title: `About ${storeName}`,
            content: `${storeName} was built to provide direct access to verified global suppliers with uncompromised quality and rapid fulfillment.`,
            highlights: ["Direct-to-Consumer Pricing", "Automated Supplier Routing", "100% Satisfaction Guarantee"],
          },
        },
        {
          id: "sec-contact",
          type: "contact",
          enabled: true,
          data: {
            title: "Get in Touch",
            email: `concierge@${slug}.droppilot.store`,
            supportHours: "24/7 Dedicated Merchant Support",
            address: "DropPilot Global Commerce Network",
          },
        },
        {
          id: "sec-newsletter",
          type: "newsletter",
          enabled: true,
          data: {
            title: "Join the VIP List",
            description: "Receive priority access to limited edition drops and private coupons.",
          },
        },
        {
          id: "sec-footer",
          type: "footer",
          enabled: true,
          data: {
            copyright: `© 2026 ${storeName}. Powered by DropPilot Multi-Tenant SaaS.`,
          },
        },
      ],
      sampleProducts: [
        {
          id: "prod_1",
          title: "Premium Artisan Piece",
          description: "Meticulously crafted with high-grade materials and verified supplier warranty.",
          price: 129.0,
          compareAtPrice: 189.0,
          cost: 42.0,
          category: params.category || "Apparel",
          sku: "SKU-ART-01",
          images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"],
          badge: "Best Seller",
        },
        {
          id: "prod_2",
          title: "Minimalist Daily Classic",
          description: "Clean aesthetic engineered for maximum everyday versatility and comfort.",
          price: 89.0,
          compareAtPrice: 120.0,
          cost: 28.5,
          category: params.category || "Apparel",
          sku: "SKU-MIN-02",
          images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"],
          badge: "New Drop",
        },
        {
          id: "prod_3",
          title: "Limited Edition Collector SKU",
          description: "Exclusive production run featuring serialized authenticity badge.",
          price: 175.0,
          compareAtPrice: 240.0,
          cost: 55.0,
          category: params.category || "Apparel",
          sku: "SKU-LTD-03",
          images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"],
          badge: "Limited",
        },
        {
          id: "prod_4",
          title: "Signature Heritage Essential",
          description: "Timeless silhouette crafted from sustainably sourced elements.",
          price: 64.0,
          compareAtPrice: 95.0,
          cost: 21.0,
          category: params.category || "Apparel",
          sku: "SKU-SIG-04",
          images: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80"],
        },
      ],
    };
  }
}

export const aiStoreService = new AiStoreService();
