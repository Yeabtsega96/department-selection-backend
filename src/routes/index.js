import { Router } from "express";
import authRouter from "../modules/auth/auth.routes.js";
import adminRouter from "../modules/admin/admin.routes.js";
import departmentRouter from "../modules/departments/department.routes.js";
import campusRouter from "../modules/campuses/campus.routes.js";
import studentRouter from "../modules/students/students.routes.js";
import regionRouter from "../modules/regions/regions.routes.js";
import academicYearRouter from "../modules/academic-years/academic-years.routes.js";
import academicRecordRouter from "../modules/student-academic-records/student-academic-records.routes.js";
import schoolRouter from "../modules/school/school.routes.js";
import departmentHeadsRoutes from "../modules/department-heads/department-heads.routes.js";
import importsRouter from "../modules/imports/imports.routes.js";
import schoolDeansRoutes from "../modules/school-deans/school-deans.routes.js";
import studentPreferenceRoutes from "../modules/student-preferences/student-preferences.routes.js";
import selectionPeriodRoutes from "../modules/selection-periods/selection-periods.routes.js";
import departmentSelectionConfigRoutes from "../modules/department-selection-configs/department-selection-configs.routes.js";
import announcementRoutes from "../modules/announcements/announcements.routes.js";
import allocationScoringConfigRoutes from "../modules/allocation-scoring-configs/allocation-scoring-configs.routes.js";
import allocationRunRoutes from "../modules/allocation-runs/allocation-runs.routes.js";
import usersRoutes from "../modules/users/users.routes.js";
import finalAllocationVersionsRoutes from "../modules/final-allocation-versions/final-allocation-versions.routes.js";
import allocationSubmissionsRoutes from "../modules/allocation-submissions/allocation-submissions.routes.js";
import allocationResultsRoutes from "../modules/allocation-results/allocation-results.routes.js";
import studentResultsRoutes from "../modules/student-results/student-results.routes.js";
import deanAllocationResultsRoutes from "../modules/dean-allocation-results/dean-allocation-results.routes.js";
import allocationAdjustmentsRoutes from "../modules/allocation-adjustments/allocation-adjustments.routes.js";
import auditLogRoutes from "../modules/audit-log/audit-log.routes.js";
import allocationWorkflowRoutes from "../modules/allocation-workflow/allocation-workflow.routes.js";
import allocationReportsRoutes from "../modules/allocation-reports/allocation-reports.routes.js";
import studentReportsRoutes from "../modules/student-reports/student-reports.routes.js";
import departmentReportsRoutes from "../modules/department-reports/department-reports.routes.js";
import disabilityVerificationsRoutes from "../modules/disability-verifications/disability-verifications.routes.js";
import departmentHeadResultsRoutes from "../modules/department-head-results/department-head-results.routes.js";
import departmentHeadDashboardRoutes from "../modules/department-head-dashboard/department-head-dashboard.routes.js";
import helpRoutes from "../modules/help/help.routes.js";
import notificationRoutes from "../modules/notifications/notifications.routes.js";

const router = Router();

/**
- @swagger
- /api/health:
-   get:
-     summary: Check API health
-     description: Check whether the Department Selection API is running.
-     tags:
-       - System
-     responses:
-       200:
-         description: API is healthy.
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Department Selection API is healthy.",
    timestamp: new Date().toISOString(),
  });
});

router.use("/account", authRouter);
router.use("/admin", adminRouter);
router.use("/departments", departmentRouter);
router.use("/campuses", campusRouter);
router.use("/students", studentRouter);
router.use("/regions", regionRouter);
router.use("/academic-years", academicYearRouter);
router.use("/student-academic-records", academicRecordRouter);
router.use("/department-heads", departmentHeadsRoutes);
router.use("/schools", schoolRouter);
router.use("/imports", importsRouter);
router.use("/school-deans", schoolDeansRoutes);
router.use("/student-preferences", studentPreferenceRoutes);
router.use("/selection-periods", selectionPeriodRoutes);
router.use("/department-selection-configs", departmentSelectionConfigRoutes);
router.use("/announcements", announcementRoutes);
router.use("/allocation-scoring-configs", allocationScoringConfigRoutes);
router.use("/allocation-runs", allocationRunRoutes);
router.use("/users", usersRoutes);
router.use("/final-allocation-versions", finalAllocationVersionsRoutes);
router.use( "/allocation-submissions", allocationSubmissionsRoutes);
router.use("/allocation-results", allocationResultsRoutes);
router.use("/student-results", studentResultsRoutes);
router.use("/dean-allocation-results", deanAllocationResultsRoutes);
router.use("/allocation-adjustments", allocationAdjustmentsRoutes);
router.use("/audit-logs", auditLogRoutes);
router.use("/allocation-workflow", allocationWorkflowRoutes);
router.use("/allocation-reports", allocationReportsRoutes);
router.use("/student-reports", studentReportsRoutes);
router.use("/department-reports", departmentReportsRoutes);
router.use("/disability-verifications", disabilityVerificationsRoutes);
router.use("/department-head-results", departmentHeadResultsRoutes);
router.use("/", departmentHeadDashboardRoutes);
router.use("/help", helpRoutes);
router.use("/notifications", notificationRoutes);

export default router;