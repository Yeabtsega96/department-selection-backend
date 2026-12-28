
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  getDepartmentHeadResultsController,
  getDepartmentHeadStudentResultController,
  getDepartmentHeadAllocationSummaryController,
} from "./department-head-results.controller.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// All endpoints are Department Head only

// 1. Get published allocation results for assigned department
router.get(
  "/",
  requireRole("DEPARTMENT_HEAD"),
  getDepartmentHeadResultsController,
);

// 2. Get a specific student's published allocation result
router.get(
  "/students/:studentId",
  requireRole("DEPARTMENT_HEAD"),
  getDepartmentHeadStudentResultController,
);

// 3. Get published allocation summary for assigned department
router.get(
  "/summary",
  requireRole("DEPARTMENT_HEAD"),
  getDepartmentHeadAllocationSummaryController,
);

export default router;