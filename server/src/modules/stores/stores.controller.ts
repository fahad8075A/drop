import { Request, Response, NextFunction } from "express";
import { storesService } from "./stores.service.js";
import { createStoreSchema, updateStoreSchema, updateStoreConfigSchema } from "./stores.validation.js";
import { sendSuccess } from "../../utils/response.js";

export class StoresController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const stores = await storesService.listUserStores(req.user!.userId);
      sendSuccess(res, stores);
    } catch (err) {
      next(err);
    }
  }

  async get(req: Request, res: Response, next: NextFunction) {
    try {
      const store = await storesService.getStoreById(req.params.storeId);
      sendSuccess(res, store);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = createStoreSchema.parse(req.body);
      const store = await storesService.createStore(req.user!.userId, validated);
      sendSuccess(res, store, "Store created successfully.", 201);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = updateStoreSchema.parse(req.body);
      const store = await storesService.updateStore(req.params.storeId, validated);
      sendSuccess(res, store, "Store configuration updated.");
    } catch (err) {
      next(err);
    }
  }

  async publish(req: Request, res: Response, next: NextFunction) {
    try {
      const store = await storesService.publishStore(req.params.storeId);
      sendSuccess(res, store, "Store published successfully! Live storefront is now active.");
    } catch (err) {
      next(err);
    }
  }

  async getConfiguration(req: Request, res: Response, next: NextFunction) {
    try {
      const config = await storesService.getStoreConfiguration(req.params.storeId);
      sendSuccess(res, config, "Store configuration retrieved successfully.");
    } catch (err) {
      next(err);
    }
  }

  async updateConfiguration(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = updateStoreConfigSchema.parse(req.body);
      const result = await storesService.updateStoreConfiguration(req.params.storeId, validated);
      sendSuccess(res, result, "Store configuration updated and version created successfully.");
    } catch (err) {
      next(err);
    }
  }

  async getVersions(req: Request, res: Response, next: NextFunction) {
    try {
      const versions = await storesService.getStoreVersions(req.params.storeId);
      sendSuccess(res, versions, "Store version history retrieved successfully.");
    } catch (err) {
      next(err);
    }
  }

  async rollback(req: Request, res: Response, next: NextFunction) {
    try {
      const versionNumber = parseInt(req.params.version, 10);
      if (isNaN(versionNumber) || versionNumber < 1) {
        return res.status(400).json({ success: false, message: "Invalid version number provided." });
      }

      const result = await storesService.rollbackVersion(req.params.storeId, versionNumber);
      sendSuccess(res, result, `Rolled back store configuration to version ${versionNumber}.`);
    } catch (err) {
      next(err);
    }
  }
}

export const storesController = new StoresController();
