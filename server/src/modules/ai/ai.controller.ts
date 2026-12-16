import { Request, Response, NextFunction } from "express";
import { aiStoreService } from "./ai.service.js";
import {
  generateStoreSchema,
  modifyStoreSchema,
  saveGeneratedStoreSchema,
  addConversationMessageSchema,
} from "./ai.validation.js";
import { sendSuccess } from "../../utils/response.js";

export class AiStoreController {
  async generateStore(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = generateStoreSchema.parse(req.body);
      const userId = req.user!.userId;

      const generated = await aiStoreService.generateStoreFromPrompt({
        ...validated,
        userId,
      });

      sendSuccess(res, generated, "AI store configuration generated successfully.", 200);
    } catch (err) {
      next(err);
    }
  }

  async modifyStore(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = modifyStoreSchema.parse(req.body);
      const userId = req.user!.userId;

      // Verify tenant ownership if modifying a specific store
      if (validated.storeId) {
        await aiStoreService.verifyStoreOwnership(userId, validated.storeId);
      }

      const result = await aiStoreService.modifyStoreConfig({
        prompt: validated.prompt,
        currentConfig: validated.currentConfig as any,
        storeId: validated.storeId,
        userId,
      });

      sendSuccess(res, result, "Store configuration updated successfully.", 200);
    } catch (err) {
      next(err);
    }
  }

  async saveOrPublish(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = saveGeneratedStoreSchema.parse(req.body);
      const userId = req.user!.userId;

      const result = await aiStoreService.saveOrPublishStore(userId, {
        storeId: validated.storeId,
        name: validated.name,
        slug: validated.slug,
        config: validated.config as any,
        products: validated.products,
        publishNow: validated.publishNow,
      });

      sendSuccess(
        res,
        result,
        result.isPublished
          ? "Store published live! Customers can now checkout at your store URL."
          : "Store draft saved successfully.",
        200
      );
    } catch (err) {
      next(err);
    }
  }

  async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const storeId = (req.params.storeId || req.query.storeId) as string | undefined;

      const conversations = await aiStoreService.getUserConversations(userId, storeId);
      sendSuccess(res, conversations, "AI conversations retrieved successfully.", 200);
    } catch (err) {
      next(err);
    }
  }

  async addConversationMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = addConversationMessageSchema.parse(req.body);
      const userId = req.user!.userId;

      await aiStoreService.verifyStoreOwnership(userId, validated.storeId);
      const message = await aiStoreService.addStoreMessage(userId, validated);
      sendSuccess(res, message, "AI conversation message recorded successfully.", 201);
    } catch (err) {
      next(err);
    }
  }

  async getUsage(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const usage = await aiStoreService.getUserAiUsage(userId);
      sendSuccess(res, usage, "AI usage stats retrieved successfully.", 200);
    } catch (err) {
      next(err);
    }
  }
}

export const aiStoreController = new AiStoreController();
