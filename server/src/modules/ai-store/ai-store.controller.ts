import { Request, Response, NextFunction } from "express";
import { aiStoreEngineService } from "./ai-store.service.js";
import {
  generateStoreSchema,
  customizeStoreSchema,
  saveStoreConfigSchema,
} from "./ai-store.validation.js";
import { sendSuccess } from "../../utils/response.js";

export class AiStoreEngineController {
  async generate(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = generateStoreSchema.parse(req.body);
      const userId = req.user!.userId;

      const result = await aiStoreEngineService.generateStore(userId, validated);
      sendSuccess(res, result, "AI store generated successfully.", 201);
    } catch (err) {
      next(err);
    }
  }

  async customize(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = customizeStoreSchema.parse(req.body);
      const userId = req.user!.userId;

      const result = await aiStoreEngineService.customizeStore(userId, validated);
      sendSuccess(res, result, "Store configuration updated successfully.", 200);
    } catch (err) {
      next(err);
    }
  }

  async getStore(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const storeId = req.params.storeId;

      const result = await aiStoreEngineService.getStoreBuilderState(userId, storeId);
      sendSuccess(res, result, "Store builder state retrieved.", 200);
    } catch (err) {
      next(err);
    }
  }

  async save(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = saveStoreConfigSchema.parse(req.body);
      const userId = req.user!.userId;
      const storeId = req.params.storeId;

      const result = await aiStoreEngineService.saveStoreConfig(userId, storeId, validated);
      sendSuccess(res, result, "Draft configuration saved successfully.", 200);
    } catch (err) {
      next(err);
    }
  }

  async undo(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const storeId = req.params.storeId;

      const result = await aiStoreEngineService.undo(userId, storeId);
      sendSuccess(res, result, "Undo successful.", 200);
    } catch (err) {
      next(err);
    }
  }

  async redo(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const storeId = req.params.storeId;

      const result = await aiStoreEngineService.redo(userId, storeId);
      sendSuccess(res, result, "Redo successful.", 200);
    } catch (err) {
      next(err);
    }
  }

  async publish(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const storeId = req.params.storeId;

      const result = await aiStoreEngineService.publishStore(userId, storeId);
      sendSuccess(res, result, "Store published live!", 200);
    } catch (err) {
      next(err);
    }
  }
}

export const aiStoreEngineController = new AiStoreEngineController();

