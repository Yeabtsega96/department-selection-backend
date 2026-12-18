
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  getAllocationResultsController,
  getAllocatedStudentsController,
  getUnallocatedStudentsController,
  getDepartmentAllocatedStudentsController,
  getAllocationDepartmentSummaryController,
  getAllocationResultByStudentController,
} from "./allocation-results.controller.js";

const router = Router();

router.use(requireAuth);

// Get all allocation results for a run
router.get(
  "/runs/:allocationRunId/results",
  requireRole("COORDINATOR", "ADMIN"),
  getAllocationResultsController,
);

// Get allocated students for a run
router.get(
  "/runs/:allocationRunId/allocated-students",
  requireRole("COORDINATOR", "ADMIN"),
  getAllocatedStudentsController,
);

// Get unallocated students for a run
router.get(
  "/runs/:allocationRunId/unallocated-students",
  requireRole("COORDINATOR", "ADMIN"),
  getUnallocatedStudentsController,
);

// Get students allocated to a specific department
router.get(
  "/runs/:allocationRunId/departments/:departmentId/students",
  requireRole("COORDINATOR", "ADMIN"),
  getDepartmentAllocatedStudentsController,
);

// Get allocation summary grouped by department
router.get(
  "/runs/:allocationRunId/department-summary",
  requireRole("COORDINATOR", "ADMIN"),
  getAllocationDepartmentSummaryController,
);

// Get a specific student's allocation result
router.get(
  "/runs/:allocationRunId/students/:studentId/result",
  requireRole("COORDINATOR", "ADMIN"),
  getAllocationResultByStudentController,
);

export default router;
