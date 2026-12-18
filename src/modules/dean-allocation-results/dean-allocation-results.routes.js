
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  getMySchoolPublishedAllocationsController,
  getMySchoolAllocationSummaryController,
  getMySchoolDepartmentResultsController,
} from "./dean-allocation-results.controller.js";

const router = Router();

// Authentication required
router.use(requireAuth);

// Only School Deans can access these endpoints
router.use(requireRole("DEAN"));

// Get published allocation results for the Dean's school
router.get(
  "/my-school",
  getMySchoolPublishedAllocationsController
);

// Get published allocation summary for the Dean's school
router.get(
  "/my-school/summary",
  getMySchoolAllocationSummaryController
);

// Get published allocation results for a department in the Dean's school
router.get(
  "/my-school/departments/:departmentId",
  getMySchoolDepartmentResultsController
);

export default router;
