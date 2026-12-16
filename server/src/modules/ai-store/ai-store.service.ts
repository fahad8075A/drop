import { memoryDb } from "../../services/db.js";
import { aiStoreService } from "../ai/ai.service.js";
import { AppError } from "../../utils/response.js";
import crypto from "crypto";

export class AiStoreEngineService {
  /**
   * Removes forward (undone) revisions when branching a new edit from an earlier version.
   */
  private pruneFutureRevisions(storeId: string, activeVersion: number) {
    memoryDb.storeAIRevisions = memoryDb.storeAIRevisions.filter(
      (r) => !(r.storeId === storeId && r.version > activeVersion)
    );
  }
  /**
   * Generates a completely new store configuration from customer's prompt
   */
  async generateStore(userId: string, data: {
    prompt: string;
    storeName?: string;
    category?: string;
    brandColors?: { primary?: string; accent?: string; background?: string };
    typography?: { headingFont?: string; bodyFont?: string };
    storeId?: string;
  }) {
    // 1. Generate structured store configuration
    const generatedConfig = await aiStoreService.generateStoreFromPrompt({
      prompt: data.prompt,
      storeName: data.storeName,
      category: data.category,
      brandColors: data.brandColors,
      typography: data.typography,
      userId,
    });

    const storeId = data.storeId;

    if (storeId) {
      await aiStoreService.verifyStoreOwnership(userId, storeId);

      // Persist active configuration
      let configRecord = memoryDb.storeAIConfigurations.find(
        (c) => c.storeId === storeId
      );

      if (!configRecord) {
        configRecord = {
          id: `aicfg_${crypto.randomUUID().slice(0, 8)}`,
          tenantId: userId,
          storeId,
          configuration: generatedConfig,
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        memoryDb.storeAIConfigurations.push(configRecord);
      } else {
        this.pruneFutureRevisions(storeId, configRecord.version);
        configRecord.configuration = generatedConfig;
        configRecord.version += 1;
        configRecord.updatedAt = new Date().toISOString();
      }

      // Add revision record for undo/redo
      const revision = {
        id: `rev_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        version: configRecord.version,
        configuration: JSON.parse(JSON.stringify(generatedConfig)),
        changeDescription: `Initial generation: "${data.prompt.slice(0, 50)}"`,
        createdAt: new Date().toISOString(),
      };
      memoryDb.storeAIRevisions.push(revision);

      // Record conversation message
      memoryDb.storeAIConversations.push({
        id: `conv_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        role: "user",
        message: data.prompt,
        createdAt: new Date().toISOString(),
      });

      memoryDb.storeAIConversations.push({
        id: `conv_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        role: "assistant",
        message: `Generated storefront for "${generatedConfig.brand.name}". You can now customize colors, sections, typography, or add banners through natural language prompts.`,
        createdAt: new Date().toISOString(),
      });

      return {
        configuration: generatedConfig,
        version: configRecord.version,
        storeId,
      };
    }

    return {
      configuration: generatedConfig,
      version: 1,
    };
  }

  /**
   * Applies targeted conversational customization to the store configuration
   */
  async customizeStore(userId: string, data: {
    prompt: string;
    currentConfig: any;
    storeId?: string;
    selectedSectionId?: string;
  }) {
    let promptWithContext = data.prompt;
    if (data.selectedSectionId) {
      promptWithContext = `Focus modification on section [${data.selectedSectionId}]: ${data.prompt}`;
    }

    // Call AI modifier engine
    const modified = await aiStoreService.modifyStoreConfig({
      prompt: promptWithContext,
      currentConfig: data.currentConfig,
      storeId: data.storeId,
      userId,
    });

    const storeId = data.storeId;
    let nextVersion = 1;

    if (storeId) {
      await aiStoreService.verifyStoreOwnership(userId, storeId);

      let configRecord = memoryDb.storeAIConfigurations.find(
        (c) => c.storeId === storeId
      );

      if (!configRecord) {
        // Seed baseline v1 from currentConfig so the first customization can be undone
        memoryDb.storeAIRevisions.push({
          id: `rev_${crypto.randomUUID().slice(0, 8)}`,
          tenantId: userId,
          storeId,
          version: 1,
          configuration: JSON.parse(JSON.stringify(data.currentConfig)),
          changeDescription: "Baseline configuration before customization",
          createdAt: new Date().toISOString(),
        });
        configRecord = {
          id: `aicfg_${crypto.randomUUID().slice(0, 8)}`,
          tenantId: userId,
          storeId,
          configuration: modified.updatedConfig,
          version: 2,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        memoryDb.storeAIConfigurations.push(configRecord);
        nextVersion = 2;
      } else {
        this.pruneFutureRevisions(storeId, configRecord.version);
        configRecord.configuration = modified.updatedConfig;
        configRecord.version += 1;
        configRecord.updatedAt = new Date().toISOString();
        nextVersion = configRecord.version;
      }

      // Add revision snapshot
      memoryDb.storeAIRevisions.push({
        id: `rev_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        version: nextVersion,
        configuration: JSON.parse(JSON.stringify(modified.updatedConfig)),
        changeDescription: modified.changesSummary || data.prompt.slice(0, 60),
        createdAt: new Date().toISOString(),
      });

      // Append conversation
      memoryDb.storeAIConversations.push({
        id: `conv_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        role: "user",
        message: data.prompt,
        createdAt: new Date().toISOString(),
      });

      memoryDb.storeAIConversations.push({
        id: `conv_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        role: "assistant",
        message: modified.changesSummary || "Store configuration updated.",
        createdAt: new Date().toISOString(),
      });
    }

    return {
      updatedConfig: modified.updatedConfig,
      changesSummary: modified.changesSummary,
      version: nextVersion,
    };
  }

  /**
   * Retrieves full store builder state including active configuration, revisions and chat history
   */
  async getStoreBuilderState(userId: string, storeId: string) {
    await aiStoreService.verifyStoreOwnership(userId, storeId);

    const store = memoryDb.stores.find((s) => s.id === storeId);
    if (!store) throw new AppError("Store not found.", 404, "STORE_NOT_FOUND");

    const configRecord = memoryDb.storeAIConfigurations.find((c) => c.storeId === storeId);
    const draftTheme = memoryDb.themeConfigs.find((tc) => tc.storeId === storeId && !tc.isPublished);
    const publishedTheme = memoryDb.themeConfigs.find((tc) => tc.storeId === storeId && tc.isPublished);

    const activeConfig = configRecord?.configuration || draftTheme?.config || publishedTheme?.config || null;
    const currentVersion = configRecord?.version || 1;

    const revisions = memoryDb.storeAIRevisions
      .filter((r) => r.storeId === storeId)
      .sort((a, b) => b.version - a.version);

    const conversations = memoryDb.storeAIConversations
      .filter((c) => c.storeId === storeId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    return {
      storeId,
      storeName: store.name,
      slug: store.slug,
      configuration: activeConfig,
      currentVersion,
      revisions: revisions.map((r) => ({
        id: r.id,
        version: r.version,
        changeDescription: r.changeDescription,
        createdAt: r.createdAt,
      })),
      conversations: conversations.map((c) => ({
        id: c.id,
        role: c.role,
        message: c.message,
        createdAt: c.createdAt,
      })),
      isPublished: store.status === "PUBLISHED",
      updatedAt: store.updatedAt,
    };
  }

  /**
   * Saves or updates store configuration draft and appends a revision snapshot
   */
  async saveStoreConfig(userId: string, storeId: string, data: {
    configuration: any;
    changeDescription?: string;
  }) {
    await aiStoreService.verifyStoreOwnership(userId, storeId);

    let configRecord = memoryDb.storeAIConfigurations.find((c) => c.storeId === storeId);
    if (!configRecord) {
      configRecord = {
        id: `aicfg_${crypto.randomUUID().slice(0, 8)}`,
        tenantId: userId,
        storeId,
        configuration: data.configuration,
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryDb.storeAIConfigurations.push(configRecord);
    } else {
      this.pruneFutureRevisions(storeId, configRecord.version);
      configRecord.configuration = data.configuration;
      configRecord.version += 1;
      configRecord.updatedAt = new Date().toISOString();
    }

    const revision = {
      id: `rev_${crypto.randomUUID().slice(0, 8)}`,
      tenantId: userId,
      storeId,
      version: configRecord.version,
      configuration: JSON.parse(JSON.stringify(data.configuration)),
      changeDescription: data.changeDescription || "Manual save draft from builder",
      createdAt: new Date().toISOString(),
    };
    memoryDb.storeAIRevisions.push(revision);

    return {
      success: true,
      storeId,
      version: configRecord.version,
      configuration: configRecord.configuration,
      updatedAt: configRecord.updatedAt,
    };
  }

  /**
   * Undoes to previous revision snapshot
   */
  async undo(userId: string, storeId: string) {
    await aiStoreService.verifyStoreOwnership(userId, storeId);

    const configRecord = memoryDb.storeAIConfigurations.find((c) => c.storeId === storeId);
    if (!configRecord || configRecord.version <= 1) {
      throw new AppError("No previous revision available to undo.", 400, "NO_PREVIOUS_REVISION");
    }

    const targetVersion = configRecord.version - 1;
    const previousRev = memoryDb.storeAIRevisions.find(
      (r) => r.storeId === storeId && r.version === targetVersion
    );

    if (!previousRev) {
      throw new AppError(`Revision v${targetVersion} could not be found.`, 404, "REVISION_NOT_FOUND");
    }

    configRecord.configuration = JSON.parse(JSON.stringify(previousRev.configuration));
    configRecord.version = targetVersion;
    configRecord.updatedAt = new Date().toISOString();

    return {
      success: true,
      storeId,
      restoredVersion: targetVersion,
      changeDescription: previousRev.changeDescription,
      configuration: configRecord.configuration,
    };
  }

  /**
   * Redoes to next revision snapshot
   */
  async redo(userId: string, storeId: string) {
    await aiStoreService.verifyStoreOwnership(userId, storeId);

    const configRecord = memoryDb.storeAIConfigurations.find((c) => c.storeId === storeId);
    if (!configRecord) {
      throw new AppError("No active configuration found.", 404, "CONFIG_NOT_FOUND");
    }

    const targetVersion = configRecord.version + 1;
    const nextRev = memoryDb.storeAIRevisions.find(
      (r) => r.storeId === storeId && r.version === targetVersion
    );

    if (!nextRev) {
      throw new AppError("No undone revision available to redo.", 400, "NO_REDO_REVISION");
    }

    configRecord.configuration = JSON.parse(JSON.stringify(nextRev.configuration));
    configRecord.version = targetVersion;
    configRecord.updatedAt = new Date().toISOString();

    return {
      success: true,
      storeId,
      restoredVersion: targetVersion,
      changeDescription: nextRev.changeDescription,
      configuration: configRecord.configuration,
    };
  }

  /**
   * Publishes store configuration live to customer's public storefront
   */
  async publishStore(userId: string, storeId: string) {
    await aiStoreService.verifyStoreOwnership(userId, storeId);

    const store = memoryDb.stores.find((s) => s.id === storeId);
    if (!store) throw new AppError("Store not found.", 404, "STORE_NOT_FOUND");

    const configRecord = memoryDb.storeAIConfigurations.find((c) => c.storeId === storeId);
    if (!configRecord) {
      throw new AppError("Cannot publish without an active store configuration.", 400, "CONFIG_REQUIRED");
    }

    store.status = "PUBLISHED";
    store.updatedAt = new Date().toISOString();

    // Sync to published theme config
    let publishedTheme = memoryDb.themeConfigs.find((tc) => tc.storeId === storeId && tc.isPublished);
    if (!publishedTheme) {
      publishedTheme = {
        id: `thm_${crypto.randomUUID().slice(0, 8)}`,
        storeId,
        templateId: store.templateId || "tmpl_minimal",
        version: configRecord.version,
        isPublished: true,
        config: JSON.parse(JSON.stringify(configRecord.configuration)),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryDb.themeConfigs.push(publishedTheme);
    } else {
      publishedTheme.config = JSON.parse(JSON.stringify(configRecord.configuration));
      publishedTheme.version = configRecord.version;
      publishedTheme.updatedAt = new Date().toISOString();
    }

    // Sync sample products into store catalog if needed
    if (configRecord.configuration.sampleProducts?.length) {
      for (const p of configRecord.configuration.sampleProducts) {
        const exists = memoryDb.products.some((prod) => prod.storeId === storeId && prod.title === p.title);
        if (!exists) {
          memoryDb.products.push({
            id: `prd_${crypto.randomUUID().slice(0, 8)}`,
            storeId,
            title: p.title,
            slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            description: p.description,
            price: p.price,
            compareAtPrice: p.compareAtPrice || null,
            cost: p.cost || p.price * 0.4,
            sku: p.sku || `SKU-${crypto.randomUUID().slice(0, 6)}`,
            status: "ACTIVE",
            images: p.images || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
    }

    return {
      success: true,
      storeId,
      isPublished: true,
      publicUrl: `/store/${store.slug}`,
      publishedVersion: configRecord.version,
    };
  }
}

export const aiStoreEngineService = new AiStoreEngineService();

