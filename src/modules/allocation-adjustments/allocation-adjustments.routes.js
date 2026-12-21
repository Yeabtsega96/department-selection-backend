
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  getAllocationAdjustmentCandidatesController,
  getAllocationAdjustmentDetailsController,
  adjustStudentAllocationController,
  reallocateStudentController,
  unallocateStudentController,
  getAllocationAdjustmentHistoryController,
  getStudentAllocationAdjustmentHistoryController,
  getAllocationAdjustmentByIdController,
} from "./allocation-adjustments.controller.js";

const router = Router();

// Authentication and coordinator authorization
router.use(requireAuth);
router.use(requireRole("COORDINATOR"));

/**
 * Allocation Adjustment Routes
 */

// Get adjustment candidates for an allocation run
router.get(
  "/runs/:allocationRunId/candidates",
  getAllocationAdjustmentCandidatesController
);

// Get a student's allocation adjustment details
router.get(
  "/runs/:allocationRunId/students/:studentId/details",
  getAllocationAdjustmentDetailsController
);

// Change the department of an already allocated student
router.patch(
  "/runs/:allocationRunId/students/:studentId/adjust",
  adjustStudentAllocationController
);

// Allocate an unallocated student to a department
router.patch(
  "/runs/:allocationRunId/students/:studentId/reallocate",
  reallocateStudentController
);

// Remove a student's current allocation
router.patch(
  "/runs/:allocationRunId/students/:studentId/unallocate",
  unallocateStudentController
);

// Get all allocation adjustment history with optional filters
router.get(
  "/history",
  getAllocationAdjustmentHistoryController
);

// Get one student's allocation adjustment history
router.get(
  "/students/:studentId/history",
  getStudentAllocationAdjustmentHistoryController
);

// Get a specific allocation adjustment record
router.get(
  "/history/:adjustmentId",
  getAllocationAdjustmentByIdController
);

export default router;
