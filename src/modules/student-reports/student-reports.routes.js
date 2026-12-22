
import { Router } from "express";

import {
  getStudentReportSummaryController,
  getStudentAcademicReportController,
  getStudentAllocationReportController,
  getStudentPreferenceReportController,
  getStudentDemographicReportController,
  getStudentDisabilityReportController,
  getStudentDetailReportController,
} from "./student-reports.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

// All student reports require authentication and university-wide administrative access.
router.use(requireAuth);

router.use(
  requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"),
);

// GET /api/student-reports/summary
router.get(
  "/summary",
  getStudentReportSummaryController,
);

// GET /api/student-reports/academic
router.get(
  "/academic",
  getStudentAcademicReportController,
);

// GET /api/student-reports/allocation/:selectionPeriodId
router.get(
  "/allocation/:selectionPeriodId",
  getStudentAllocationReportController,
);

// GET /api/student-reports/preferences/:selectionPeriodId
router.get(
  "/preferences/:selectionPeriodId",
  getStudentPreferenceReportController,
);

// GET /api/student-reports/demographics
router.get(
  "/demographics",
  getStudentDemographicReportController,
);

// GET /api/student-reports/disability
router.get(
  "/disability",
  getStudentDisabilityReportController,
);

// GET /api/student-reports/student/:studentId
router.get(
  "/student/:studentId",
  getStudentDetailReportController,
);

export default router;
