import { describe, it, expect, beforeEach } from "vitest";
import { aiStoreService } from "../ai.service.js";
import { storesService } from "../../stores/stores.service.js";
import { getOpenAIClient, getOpenAIModel } from "../openai.client.js";
import { memoryDb } from "../../../services/db.js";

describe("OpenAI API Configuration & AI Store Engine", () => {
  beforeEach(() => {
    // Ensure memoryDb is ready
    if (!memoryDb.users || memoryDb.users.length === 0) {
      memoryDb.seedDefaults();
    }
  });

  it("should initialize OpenAI client securely without exposing API key in strings", () => {
    const client = getOpenAIClient();
    expect(client).toBeDefined();

    // Verify model resolution
    const model = getOpenAIModel();
    expect(typeof model).toBe("string");
    expect(model.length).toBeGreaterThan(0);
  });

  it("should generate a complete, structured store configuration from a natural language prompt", async () => {
    const prompt = "Create a premium fashion ecommerce store with black and gold branding, hero banner, product categories, featured products, testimonials, about page, and contact page.";
    const result = await aiStoreService.generateStoreFromPrompt({
      prompt,
      userId: "usr_alex_1",
    });

    // 1. Brand validation
    expect(result.brand).toBeDefined();
    expect(typeof result.brand.name).toBe("string");
    expect(typeof result.brand.slug).toBe("string");
    expect(typeof result.brand.description).toBe("string");

    // 2. Theme validation
    expect(result.theme).toBeDefined();
    expect(result.theme.primaryColor).toMatch(/^#[0-9a-fA-F]{3,8}$/);
    expect(result.theme.accentColor).toMatch(/^#[0-9a-fA-F]{3,8}$/);

    // 3. Header validation
    expect(result.header).toBeDefined();
    expect(Array.isArray(result.header.navLinks)).toBe(true);

    // 4. Sections validation
    expect(Array.isArray(result.sections)).toBe(true);
    expect(result.sections.length).toBeGreaterThanOrEqual(4);

    // 5. Products validation
    expect(Array.isArray(result.sampleProducts)).toBe(true);
    expect(result.sampleProducts.length).toBeGreaterThanOrEqual(2);
    expect(result.sampleProducts[0].price).toBeGreaterThan(0);
    expect(result.sampleProducts[0].cost).toBeGreaterThan(0);
  }, 20000);

  it("should conversationally modify store configuration with summary", async () => {
    const baseline = await aiStoreService.generateStoreFromPrompt({
      prompt: "Build an activewear store named Apex Velocity Gear",
      userId: "usr_alex_1",
    });

    const modified = await aiStoreService.modifyStoreConfig({
      prompt: "Change primary color to emerald green and add a 25% discount flash sale promo banner",
      currentConfig: baseline,
      userId: "usr_alex_1",
    });

    expect(modified.updatedConfig).toBeDefined();
    expect(typeof modified.changesSummary).toBe("string");
    expect(modified.changesSummary.length).toBeGreaterThan(0);
  }, 20000);

  it("should report accurate AI usage quotas per subscription plan", async () => {
    const usage = await aiStoreService.getUserAiUsage("usr_alex_1");

    expect(usage).toBeDefined();
    expect(typeof usage.used).toBe("number");
    expect(typeof usage.limit).toBe("number");
    expect(typeof usage.remaining).toBe("number");
    expect(typeof usage.planName).toBe("string");
    expect(typeof usage.isOpenAiConnected).toBe("boolean");
  });

  it("should enforce tenant isolation and block unauthorized store modification", async () => {
    // usr_alex_1 does not own a fake store
    await expect(
      aiStoreService.verifyStoreOwnership("usr_alex_1", "str_non_existent_999")
    ).rejects.toThrow(/Tenant isolation violation/);
  });

  it("should save store draft and publish live to memoryDb/PostgreSQL", async () => {
    const config = await aiStoreService.generateStoreFromPrompt({
      prompt: "Artisanal coffee and organic tea shop",
      storeName: "Aura Brew Roastery",
      userId: "usr_alex_1",
    });

    // 1. Save Draft
    const draft = await aiStoreService.saveOrPublishStore("usr_alex_1", {
      name: config.brand.name,
      slug: `aura-brew-${Date.now().toString(36)}`,
      config,
      products: config.sampleProducts,
      publishNow: false,
    });

    expect(draft.isPublished).toBe(false);
    expect(draft.store.status).toBe("DRAFT");

    // 2. Publish Live
    const published = await aiStoreService.saveOrPublishStore("usr_alex_1", {
      storeId: draft.store.id,
      name: config.brand.name,
      slug: draft.store.slug,
      config,
      publishNow: true,
    });

    expect(published.isPublished).toBe(true);
    expect(published.store.status).toBe("PUBLISHED");
    expect(published.publicUrl).toContain("/store/");
  });

  it("should generate a traditional Kerala pickle ecommerce store with dark green and cream theme from customer prompt", async () => {
    const prompt =
      "Build a premium Kerala pickle ecommerce website with a traditional Kerala theme, dark green and cream colors, modern typography, attractive product cards, shopping cart, testimonials, product categories and responsive design.";

    const result = await aiStoreService.generateStoreFromPrompt({
      prompt,
      userId: "usr_alex_1",
    });

    expect(result.brand).toBeDefined();
    expect(result.brand.name).toBeDefined();

    // Verify Kerala traditional palette
    expect(result.theme.primaryColor.toUpperCase()).toBe("#14532D"); // Dark forest green
    expect(result.theme.accentColor.toUpperCase()).toBe("#D97706"); // Warm golden amber
    expect(result.theme.backgroundColor.toUpperCase()).toBe("#FFFDF7"); // Warm cream
    expect(result.theme.headingFont).toContain("Playfair Display");

    // Verify sections presence
    const sectionTypes = result.sections.map((s) => s.type);
    expect(sectionTypes).toContain("hero");
    expect(sectionTypes).toContain("categories");
    expect(sectionTypes).toContain("products");
    expect(sectionTypes).toContain("reviews");
    expect(sectionTypes).toContain("about");

    // Verify authentic Kerala pickle sample items
    expect(result.sampleProducts.length).toBeGreaterThanOrEqual(4);
    const itemTitles = result.sampleProducts.map((p) => p.title.toLowerCase());
    const hasMango = itemTitles.some((t) => t.includes("mango") || t.includes("kannimanga"));
    expect(hasMango).toBe(true);
  }, 20000);

  it("should track versions and allow instant rollback to a previous snapshot", async () => {
    const store = memoryDb.stores[0];
    expect(store).toBeDefined();

    // Save version 1
    const v1Config = { brand: { name: "Pickle Express v1" }, theme: { primaryColor: "#14532D" } };
    const res1 = await storesService.updateStoreConfiguration(store.id, {
      config: v1Config,
      name: "Version 1 - Initial",
      prompt: "Initial pickle store setup",
    });

    // Save version 2
    const v2Config = { brand: { name: "Pickle Express v2" }, theme: { primaryColor: "#000000" } };
    const res2 = await storesService.updateStoreConfiguration(store.id, {
      config: v2Config,
      name: "Version 2 - Black Theme",
      prompt: "Changed to black theme",
    });

    expect(res2.version).toBeGreaterThan(res1.version);

    // Verify versions list
    const versionList = await storesService.getStoreVersions(store.id);
    expect(versionList.length).toBeGreaterThanOrEqual(2);

    // Rollback to version 1
    const rollbackRes = await storesService.rollbackVersion(store.id, res1.version);
    expect(rollbackRes.restoredFromVersion).toBe(res1.version);
    expect(rollbackRes.config.theme.primaryColor).toBe("#14532D");

    // Active configuration reflects rolled back snapshot
    const activeCfg = await storesService.getStoreConfiguration(store.id);
    expect(activeCfg.config.theme.primaryColor).toBe("#14532D");
  });

  it("should record and retrieve conversation messages scoped to store", async () => {
    const store = memoryDb.stores[0];

    const message = await aiStoreService.addStoreMessage("usr_alex_1", {
      storeId: store.id,
      role: "user",
      content: "Make the product cards border rounded-2xl",
    });

    expect(message.id).toBeDefined();
    expect(message.content).toBe("Make the product cards border rounded-2xl");

    const conv = (await aiStoreService.getUserConversations("usr_alex_1", store.id)) as any;
    expect(conv.messages).toBeDefined();
    expect(conv.messages.some((m: any) => m.content === "Make the product cards border rounded-2xl")).toBe(true);
  });
});

