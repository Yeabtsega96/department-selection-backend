
import { Router } from "express";

import {
  createDepartmentSelectionConfigController,
  updateDepartmentSelectionConfigController,
  addEligibilityRequirementsController,
  updateEligibilityRequirementController,
  deleteEligibilityRequirementController,
  submitDepartmentSelectionConfigController,
  approveDepartmentSelectionConfigController,
  rejectDepartmentSelectionConfigController,
  getDepartmentSelectionConfigByIdController,
  getDepartmentSelectionConfigsController,
  getDepartmentSelectionConfigRevisionsController,
  getMyDepartmentSelectionConfigsController,
} from "./department-selection-configs.controller.js";

import { requireRole } from "../../middleware/role.middleware.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

/**
 * Department Selection Configurations
 */

// Create a department selection configuration.
router.post(
  "/",
  requireRole("DEPARTMENT_HEAD", "DEAN"),
  createDepartmentSelectionConfigController,
);

// Get all department selection configurations.
router.get(
  "/",
  requireRole("ADMIN", "COORDINATOR", "DEAN", "SCIENTIFIC_DIRECTOR"),
  getDepartmentSelectionConfigsController,
);

router.get(
  "/my",
  requireRole("DEPARTMENT_HEAD"),
  getMyDepartmentSelectionConfigsController
)

// Get one configuration by ID.
router.get(
  "/:id",
  requireRole("ADMIN", "COORDINATOR", "DEAN", "DEPARTMENT_HEAD", "SCIENTIFIC_DIRECTOR"),
  getDepartmentSelectionConfigByIdController,
);


// Update a configuration.
router.patch(
  "/:id",
  requireRole("DEPARTMENT_HEAD", "DEAN"),
  updateDepartmentSelectionConfigController,
);

// Submit a configuration for Dean approval.
router.patch(
  "/:id/submit",
  requireRole("DEPARTMENT_HEAD"),
  submitDepartmentSelectionConfigController,
);

// Approve a submitted configuration.
router.patch(
  "/:id/approve",
  requireRole("DEAN", "SCIENTIFIC_DIRECTOR"),
  approveDepartmentSelectionConfigController,
);

// Reject a submitted configuration.
router.patch(
  "/:id/reject",
  requireRole("DEAN", "SCIENTIFIC_DIRECTOR"),
  rejectDepartmentSelectionConfigController,
);

/**
 * Eligibility Requirements
 */

// Add eligibility requirements.
router.post(
  "/:id/requirements",
  requireRole("DEPARTMENT_HEAD", "DEAN"),
  addEligibilityRequirementsController,
);

// Update an eligibility requirement.
router.patch(
  "/:id/requirements/:requirementId",
  requireRole("DEPARTMENT_HEAD", "DEAN"),
  updateEligibilityRequirementController,
);

// Delete an eligibility requirement.
router.delete(
  "/:id/requirements/:requirementId",
  requireRole("DEAN", "DEPARTMENT_HEAD"),
  deleteEligibilityRequirementController,
);

/**
 * Configuration Revisions
 */

// Get configuration revision history.
router.get(
  "/:id/revisions",
  requireRole("ADMIN", "COORDINATOR", "DEAN", "SCIENTIFIC_DIRECTOR"),
  getDepartmentSelectionConfigRevisionsController,
);

export default router;