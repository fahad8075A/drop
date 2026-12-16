import { describe, it, expect, beforeEach } from "vitest";
import { aiStoreEngineService } from "../ai-store.service.js";
import { memoryDb } from "../../../services/db.js";

describe("AI Store Builder Service & Workflow", () => {
  beforeEach(() => {
    if (!memoryDb.users || memoryDb.users.length === 0) {
      memoryDb.seedDefaults();
    }
  });

  it("should generate a flexible store configuration for any niche (e.g. Kerala Pickles)", async () => {
    const store = memoryDb.stores[0];
    expect(store).toBeDefined();

    const result = await aiStoreEngineService.generateStore("usr_alex_1", {
      prompt:
        "Build a premium Kerala pickle ecommerce website with a traditional Kerala theme, dark green and cream colors, modern typography, attractive product cards, shopping cart, testimonials, product categories and responsive design.",
      storeName: "Malabar Heritage Pickles",
      storeId: store.id,
    });

    expect(result.configuration).toBeDefined();
    expect(result.configuration.brand.name).toBe("Malabar Heritage Pickles");
    expect(result.configuration.theme.primaryColor.toUpperCase()).toBe("#14532D");
    expect(result.configuration.theme.backgroundColor.toUpperCase()).toBe("#FFFDF7");
    expect(result.version).toBeGreaterThanOrEqual(1);

    // Verify sections
    const types = result.configuration.sections.map((s: any) => s.type);
    expect(types).toContain("hero");
    expect(types).toContain("products");
    expect(types).toContain("categories");
    expect(types).toContain("reviews");
  });

  it("should conversationally customize store without wiping existing configuration", async () => {
    const store = memoryDb.stores[0];

    const initial = await aiStoreEngineService.generateStore("usr_alex_1", {
      prompt: "Build a modern activewear store",
      storeId: store.id,
    });

    const modified = await aiStoreEngineService.customizeStore("usr_alex_1", {
      prompt: "Change theme colors to emerald green and add a 25% discount promo banner",
      currentConfig: initial.configuration,
      storeId: store.id,
    });

    expect(modified.updatedConfig).toBeDefined();
    expect(modified.updatedConfig.theme.primaryColor.toLowerCase()).toBe("#064e3b");
    expect(modified.version).toBeGreaterThan(initial.version);

    // Has promo banner
    const hasPromo = modified.updatedConfig.sections.some((s: any) => s.type === "promo_banner");
    expect(hasPromo).toBe(true);
  });

  it("should support undo and redo in revision history", async () => {
    const store = memoryDb.stores[0];

    // 1. Initial State
    const v1 = await aiStoreEngineService.generateStore("usr_alex_1", {
      prompt: "Initial Store Setup",
      storeId: store.id,
    });

    // 2. Modify to Green
    const v2 = await aiStoreEngineService.customizeStore("usr_alex_1", {
      prompt: "Make primary color emerald green",
      currentConfig: v1.configuration,
      storeId: store.id,
    });

    expect(v2.version).toBeGreaterThan(v1.version);

    // 3. Undo back to v1
    const undoRes = await aiStoreEngineService.undo("usr_alex_1", store.id);
    expect(undoRes.success).toBe(true);
    expect(undoRes.restoredVersion).toBe(v1.version);

    // 4. Redo forward to v2
    const redoRes = await aiStoreEngineService.redo("usr_alex_1", store.id);
    expect(redoRes.success).toBe(true);
    expect(redoRes.restoredVersion).toBe(v2.version);
  });

  it("should retrieve full store builder state including chat messages and revisions", async () => {
    const store = memoryDb.stores[0];

    const state = await aiStoreEngineService.getStoreBuilderState("usr_alex_1", store.id);
    expect(state).toBeDefined();
    expect(state.storeId).toBe(store.id);
    expect(Array.isArray(state.revisions)).toBe(true);
    expect(Array.isArray(state.conversations)).toBe(true);
  });

  it("should publish the store live with public URL", async () => {
    const store = memoryDb.stores[0];

    const pubResult = await aiStoreEngineService.publishStore("usr_alex_1", store.id);
    expect(pubResult.success).toBe(true);
    expect(pubResult.isPublished).toBe(true);
    expect(pubResult.publicUrl).toBe(`/store/${store.slug}`);
    expect(store.status).toBe("PUBLISHED");
  });

  it("should enforce tenant isolation preventing unauthorized store access", async () => {
    // usr_sarah_1 does not own usr_alex_1's store
    await expect(
      aiStoreEngineService.getStoreBuilderState("usr_sarah_1", "str_non_existent_fake")
    ).rejects.toThrow(/Tenant isolation violation/);
  });
});

