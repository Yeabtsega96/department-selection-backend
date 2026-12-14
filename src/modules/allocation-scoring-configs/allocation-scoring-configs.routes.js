import express from "express";

import {
  createConfigController,
  updateConfigController,
  getConfigByIdController,
  getConfigBySelectionPeriodController,
  addPreferenceScoresToConfigController,
  updatePreferenceScoreInConfigController,
  removePreferenceScoreFromConfigController,
  addAdditionalRulesToConfigController,
  updateAdditionalRuleInConfigController,
  removeAdditionalRuleFromConfigController,
} from "./allocation-scoring-configs.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = express.Router();

// Read configuration
router.get(
  "/selection-period/:selectionPeriodId",
  requireAuth,
  requireRole("ADMIN", "SCIENTIFIC_DIRECTOR"),
  getConfigBySelectionPeriodController
);

router.get(
  "/:configId",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR", "ADMIN"),
  getConfigByIdController
);

// Create configuration
router.post(
  "/",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  createConfigController
);

// Update main scoring configuration
router.patch(
  "/:configId",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  updateConfigController
);

// Preference score management
router.post(
  "/:configId/preference-scores",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  addPreferenceScoresToConfigController
);

router.patch(
  "/:configId/preference-scores/:preferenceScoreId",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  updatePreferenceScoreInConfigController
);

router.delete(
  "/:configId/preference-scores/:preferenceScoreId",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  removePreferenceScoreFromConfigController
);

// Additional point rule management
router.post(
  "/:configId/additional-rules",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  addAdditionalRulesToConfigController
);

router.patch(
  "/:configId/additional-rules/:ruleId",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  updateAdditionalRuleInConfigController
);

router.delete(
  "/:configId/additional-rules/:ruleId",
  requireAuth,
  requireRole("SCIENTIFIC_DIRECTOR"),
  removeAdditionalRuleFromConfigController
);

export default router;