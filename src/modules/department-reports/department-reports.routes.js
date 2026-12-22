import { Router } from "express";

import {
  getDepartmentReportSummaryController,
  getDepartmentAllocationReportController,
  getDepartmentCapacityReportController,
  getDepartmentDetailReportController,
} from "./department-reports.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

const router = Router();

// All department reports require authentication
router.use(requireAuth);

// Initially, only university-wide administrative roles
router.use(requireRole("ADMIN", "COORDINATOR", "SCIENTIFIC_DIRECTOR"));

// Department summary
router.get("/summary", getDepartmentReportSummaryController);

// Department allocation report
router.get(
  "/allocation/:selectionPeriodId",
  getDepartmentAllocationReportController,
);

// Department capacity report
router.get(
  "/capacity/:selectionPeriodId",
  getDepartmentCapacityReportController,
);

// Individual department detail report
router.get("/department/:departmentId", getDepartmentDetailReportController);

export default router;
