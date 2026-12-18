import { Router } from "express";

import {
  getAllocationRunByIdController,
  getAllocationRunsBySelectionPeriodController,
  executeAllocationRunController,
  getAllAllocationRunsController,
  createAllocationRunController,
} from "./allocation-runs.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

// All allocation-run routes require authentication.
router.use(requireAuth);

router.post(
  "/",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  createAllocationRunController
)

router.get(
  "/",
  requireAuth,
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllAllocationRunsController
);


// Get all allocation runs for a selection period.
// Keep this route before /:runId.
router.get(
  "/selection-period/:selectionPeriodId",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllocationRunsBySelectionPeriodController,
);


router.post(
  "/:runId/execute",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR", "ADMIN"),
  executeAllocationRunController
)

// Get one allocation run by ID.
router.get(
  "/:runId",
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
  getAllocationRunByIdController,
);



export default router;