
import { Router } from "express";

import {
  getAllocationReportSummaryController,
  getAllocationReportBySchoolController,
  getAllocationReportByDepartmentController,
  getAllocationReportByGenderController,
  getAllocationReportByDisabilityController,
  getAllocationReportByGpaRangeController,
  getAllocationReportByStatusController,
} from "./allocation-reports.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

// All allocation reports require authentication and university-wide administrative access.
router.use(requireAuth);
router.use(
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
);

// GET /api/allocation-reports/:selectionPeriodId/summary
router.get(
  "/:selectionPeriodId/summary",
  getAllocationReportSummaryController,
);

// GET /api/allocation-reports/:selectionPeriodId/by-school
router.get(
  "/:selectionPeriodId/by-school",
  getAllocationReportBySchoolController,
);

// GET /api/allocation-reports/:selectionPeriodId/by-department
router.get(
  "/:selectionPeriodId/by-department",
  getAllocationReportByDepartmentController,
);

// GET /api/allocation-reports/:selectionPeriodId/by-gender
router.get(
  "/:selectionPeriodId/by-gender",
  getAllocationReportByGenderController,
);

// GET /api/allocation-reports/:selectionPeriodId/by-disability
router.get(
  "/:selectionPeriodId/by-disability",
  getAllocationReportByDisabilityController,
);

// GET /api/allocation-reports/:selectionPeriodId/by-gpa-range
router.get(
  "/:selectionPeriodId/by-gpa-range",
  getAllocationReportByGpaRangeController,
);

// GET /api/allocation-reports/:selectionPeriodId/by-status
router.get(
  "/:selectionPeriodId/by-status",
  getAllocationReportByStatusController,
);

export default router;
