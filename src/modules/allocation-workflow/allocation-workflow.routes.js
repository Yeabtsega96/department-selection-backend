import express from "express";

import {
  getAllocationWorkflowOverviewController,
  getAllocationWorkflowByPeriodController,
  getAllocationWorkflowPendingActionsController,
  getAllocationWorkflowStatisticsController,
} from "./allocation-workflow.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = express.Router();

router.use(requireAuth);

// Get overall allocation workflow overview
router.get(
  "/overview",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllocationWorkflowOverviewController,
);

// Get workflow details for a specific selection period
router.get(
  "/period/:selectionPeriodId",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllocationWorkflowByPeriodController,
);

// Get pending workflow actions
router.get(
  "/pending-actions",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllocationWorkflowPendingActionsController,
);

// Get allocation statistics for a specific selection period
router.get(
  "/statistics/:selectionPeriodId",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllocationWorkflowStatisticsController,
);

export default router;
