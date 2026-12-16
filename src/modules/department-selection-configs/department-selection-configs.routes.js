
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
  getMyDepartmentSelectionConfigControoler,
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

// Get one configuration by ID.
router.get(
  "/:id",
  requireRole("ADMIN", "COORDINATOR", "DEAN", "DEPARTMENT_HEAD", "SCIENTIFIC_DIRECTOR"),
  getDepartmentSelectionConfigByIdController,
);

router.get(
  "/my",
  requireRole("DEPARTMENT_HEAD"),
  getMyDepartmentSelectionConfigControoler
)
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


/**
 * @swagger
 * tags:
 *   name: Department Selection Configurations
 *   description: Manage department selection capacities, quotas, eligibility requirements, approvals, and revision history.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     EligibilityRequirementInput:
 *       type: object
 *       required:
 *         - requirementGroup
 *         - qualificationType
 *         - matchingRule
 *       properties:
 *         requirementGroup:
 *           type: string
 *           example: HEALTH_SCIENCE
 *         qualificationType:
 *           type: string
 *           enum: [DIPLOMA, LEVEL_IV, OTHER]
 *           example: DIPLOMA
 *         fieldOfStudy:
 *           type: string
 *           nullable: true
 *           example: Nursing
 *         matchingRule:
 *           type: string
 *           enum: [EXACT, RELATED, ANY]
 *           example: RELATED
 *         isMandatory:
 *           type: boolean
 *           default: true
 *         description:
 *           type: string
 *           nullable: true
 *           example: Applicant must have a relevant diploma.
 *
 *     DepartmentSelectionConfigCreate:
 *       type: object
 *       required:
 *         - selectionPeriodId
 *         - departmentId
 *         - proposedCapacity
 *       properties:
 *         selectionPeriodId:
 *           type: string
 *           example: cm123selectionperiod
 *         departmentId:
 *           type: string
 *           example: cm123department
 *         proposedCapacity:
 *           type: integer
 *           minimum: 1
 *           example: 100
 *         femaleQuotaPercentage:
 *           type: number
 *           minimum: 0
 *           maximum: 100
 *           default: 0
 *           example: 30
 *         requirements:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EligibilityRequirementInput'
 *
 *     DepartmentSelectionConfigUpdate:
 *       type: object
 *       properties:
 *         proposedCapacity:
 *           type: integer
 *           minimum: 1
 *           example: 120
 *         femaleQuotaPercentage:
 *           type: number
 *           minimum: 0
 *           maximum: 100
 *           example: 35
 *         reason:
 *           type: string
 *           example: Updated capacity based on available resources.
 *
 *     ApproveDepartmentSelectionConfig:
 *       type: object
 *       required:
 *         - approvedCapacity
 *       properties:
 *         approvedCapacity:
 *           type: integer
 *           minimum: 1
 *           example: 100
 *
 *     RejectDepartmentSelectionConfig:
 *       type: object
 *       required:
 *         - reason
 *       properties:
 *         reason:
 *           type: string
 *           example: The proposed capacity needs revision.
 *
 *     DepartmentSelectionConfigResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Department selection configuration retrieved successfully.
 *         data:
 *           type: object
 *           description: Configuration data returned by the API.
 *
 *     ApiError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Validation failed.
 *         errors:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /api/department-selection-configs:
 *   post:
 *     summary: Create department selection configuration
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     description: Creates a proposed capacity, female quota, and optional eligibility requirements for a department in a selection period.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DepartmentSelectionConfigCreate'
 *     responses:
 *       201:
 *         description: Configuration created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentSelectionConfigResponse'
 *       400:
 *         description: Invalid request data or invalid department/period.
 *       403:
 *         description: Insufficient permissions.
 *       409:
 *         description: Configuration already exists for this department and selection period.
 *
 *   get:
 *     summary: Get department selection configurations
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         schema:
 *           type: string
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, PENDING_APPROVAL, APPROVED, REJECTED]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, proposedCapacity, approvedCapacity, status]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Configurations retrieved successfully.
 *       403:
 *         description: Insufficient permissions.
 */


/**
 * @swagger
 * /api/department-selection-configs/my:
 *   get:
 *     summary: Get My Department Selection Configuration
 *     description: |
 *       Retrieves the department selection configuration associated with
 *       the authenticated department head's active department assignment.
 *       If `selectionPeriodId` is omitted, defaults to the currently active selection period.
 *       Only users with the DEPARTMENT_HEAD role can access this endpoint.
 *     tags:
 *       - Department Selection Configurations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional ID of the selection period. Defaults to the active selection period if omitted.
 *         example: "cm8period123"
 *     responses:
 *       200:
 *         description: Department selection configuration retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Department selection configuration retrieved successfully.
 *               data:
 *                 id: "cm8abc123config"
 *                 selectionPeriodId: "cm8period123"
 *                 departmentId: "cm8xyz123dept"
 *                 proposedCapacity: 120
 *                 approvedCapacity: 110
 *                 femaleQuotaPercentage: "30.00"
 *                 status: "APPROVED"
 *                 proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                 approvedBy: "9f14a21c-112b-49c3-8e1a-5d72b19a0011"
 *                 approvedAt: "2026-12-16T08:30:00.000Z"
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-16T08:30:00.000Z"
 *
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *
 *       403:
 *         description: Forbidden. Only department heads can access this endpoint.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Only DEPARTMENT_HEAD can access this route.
 *
 *       404:
 *         description: Active department assignment, selection period, or configuration not found.
 *         content:
 *           application/json:
 *             examples:
 *               assignmentNotFound:
 *                 summary: No active department assignment
 *                 value:
 *                   success: false
 *                   message: You don't have an active department assignment.
 *               periodNotFound:
 *                 summary: No active selection period
 *                 value:
 *                   success: false
 *                   message: No active selection period found.
 *               configNotFound:
 *                 summary: Configuration not found
 *                 value:
 *                   success: false
 *                   message: Department selection configurations not found.
 */


/**
 * @swagger
 * /api/department-selection-configs/{id}:
 *   get:
 *     summary: Get configuration by ID
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Configuration retrieved successfully.
 *       404:
 *         description: Configuration not found.
 *       403:
 *         description: Access denied.
 *
 *   patch:
 *     summary: Update department selection configuration
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DepartmentSelectionConfigUpdate'
 *     responses:
 *       200:
 *         description: Configuration updated successfully.
 *       400:
 *         description: Invalid input or configuration is not editable.
 *       404:
 *         description: Configuration not found.
 *
 * /api/department-selection-configs/{id}/submit:
 *   patch:
 *     summary: Submit configuration for approval
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Configuration submitted for approval.
 *       400:
 *         description: Configuration cannot be submitted in its current state.
 *       404:
 *         description: Configuration not found.
 *
 * /api/department-selection-configs/{id}/approve:
 *   patch:
 *     summary: Approve department selection configuration
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApproveDepartmentSelectionConfig'
 *     responses:
 *       200:
 *         description: Configuration approved successfully.
 *       400:
 *         description: Invalid capacity or configuration is not awaiting approval.
 *       403:
 *         description: Dean is not assigned to the department's school.
 *       404:
 *         description: Configuration not found.
 *
 * /api/department-selection-configs/{id}/reject:
 *   patch:
 *     summary: Reject department selection configuration
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RejectDepartmentSelectionConfig'
 *     responses:
 *       200:
 *         description: Configuration rejected successfully.
 *       400:
 *         description: Rejection reason is invalid or configuration is not awaiting approval.
 *       403:
 *         description: Access denied.
 *       404:
 *         description: Configuration not found.
 */

/**
 * @swagger
 * /api/department-selection-configs/{id}/requirements:
 *   post:
 *     summary: Add eligibility requirements
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - requirements
 *             properties:
 *               requirements:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/EligibilityRequirementInput'
 *     responses:
 *       200:
 *         description: Eligibility requirements added successfully.
 *       400:
 *         description: Invalid requirements or configuration is not editable.
 *       404:
 *         description: Configuration not found.
 *
 * /api/department-selection-configs/{id}/requirements/{requirementId}:
 *   patch:
 *     summary: Update eligibility requirement
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: requirementId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EligibilityRequirementInput'
 *     responses:
 *       200:
 *         description: Eligibility requirement updated successfully.
 *       400:
 *         description: Invalid requirement data.
 *       404:
 *         description: Configuration or requirement not found.
 *
 *   delete:
 *     summary: Delete eligibility requirement
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: requirementId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Eligibility requirement deleted successfully.
 *       404:
 *         description: Configuration or requirement not found.
 *
 * /api/department-selection-configs/{id}/revisions:
 *   get:
 *     summary: Get configuration revision history
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Revision history retrieved successfully.
 *       404:
 *         description: Configuration not found.
 *       403:
 *         description: Access denied.
 */
