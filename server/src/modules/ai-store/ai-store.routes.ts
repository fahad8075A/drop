import { Router } from "express";
import { aiStoreEngineController } from "./ai-store.controller.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

// All AI Store Builder endpoints require active merchant authentication
router.use(requireAuth);

router.post("/generate", (req, res, next) =>
  aiStoreEngineController.generate(req, res, next)
);

router.post("/customize", (req, res, next) =>
  aiStoreEngineController.customize(req, res, next)
);

router.get("/:storeId", (req, res, next) =>
  aiStoreEngineController.getStore(req, res, next)
);

router.put("/:storeId/save", (req, res, next) =>
  aiStoreEngineController.save(req, res, next)
);

router.post("/:storeId/undo", (req, res, next) =>
  aiStoreEngineController.undo(req, res, next)
);

router.post("/:storeId/redo", (req, res, next) =>
  aiStoreEngineController.redo(req, res, next)
);

router.post("/:storeId/publish", (req, res, next) =>
  aiStoreEngineController.publish(req, res, next)
);

export default router;

