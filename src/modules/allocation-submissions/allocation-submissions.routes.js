import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import { 
    submitAllocationRunController,
    getAllocationSubmissionByIdController,
    getAllocationSubmissionsController,
    reviewAllocationSubmissionController
} from "./allocation-submissions.controller.js";


const router = Router();

router.use(requireAuth);

// Submit a completed allocation run for review
router.post(
  "/allocation-runs/:allocationRunId/submit",
  requireRole("COORDINATOR"),
  submitAllocationRunController,
);

// Get all submissions for an allocation run
router.get(
  "/allocation-runs/:allocationRunId/submissions",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR", "ADMIN"),
  getAllocationSubmissionsController,
);

// Get a submission by ID
router.get(
  "/:submissionId",
  requireRole("COORDINATOR", "SCIENTIFIC_DIRECTOR", "ADMIN"),
  getAllocationSubmissionByIdController,
);

// Review a submission: APPROVED, RETURNED, or REJECTED
router.patch(
  "/:submissionId/review",
  requireRole("SCIENTIFIC_DIRECTOR"),
  reviewAllocationSubmissionController,
);

export default router;