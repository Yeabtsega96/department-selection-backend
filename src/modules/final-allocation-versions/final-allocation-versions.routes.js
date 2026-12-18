import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import { 
    createFinalAllocationVersionController,
    getFinalAllocationSummaryController,
    getFinalAllocationVersionController,
    getFinalAllocationsBySelectionPeriodController,
    publishFinalAllocationController,
    withdrawFinalAllocationController,
} from "./final-allocation-versions.controller.js";



const router = Router();

router.use(requireAuth);

// Create a final allocation version from an approved submission
router.post(
  "/submissions/:submissionId/create-version",
  requireRole("SCIENTIFIC_DIRECTOR"),
  createFinalAllocationVersionController
);

// Get a final allocation version by ID
router.get(
  "/:versionId",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR", "ADMIN"),
  getFinalAllocationVersionController
);

// Get final allocation versions for a selection period
router.get(
  "/selection-periods/:selectionPeriodId",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR", "ADMIN"),
  getFinalAllocationsBySelectionPeriodController
);

// Get final allocation summary for a selection period
router.get(
  "/selection-periods/:selectionPeriodId/summary",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR", "ADMIN"),
  getFinalAllocationSummaryController
);

// Publish an approved final allocation version
router.patch(
  "/:versionId/publish",
  requireRole("SCIENTIFIC_DIRECTOR"),
  publishFinalAllocationController
);

// Withdraw a published final allocation version
router.patch(
  "/:versionId/withdraw",
  requireRole("SCIENTIFIC_DIRECTOR"),
  withdrawFinalAllocationController
);



export default router;