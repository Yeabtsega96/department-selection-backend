import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import { 
    createSelectionPeriodController,
    updateSelectionPeriodController,
    getSelectionPeriodByIdController,
    getSelectionPeriodsController,
    publishSelectionPeriodController,
    closeSelectionPeriodController,
    openSelectionPeriodController,
    cancelSelectionPeriodController,
    completeSelectionPeriodController,
    deleteSelectionPeriodController
} from "./selection-periods.controller.js";

const router = Router();

router.use(requireAuth);

router.post(
    "/", 
    requireRole("SCIENTIFIC_DIRECTOR"), 
    createSelectionPeriodController
);

router.get(
    "/", 
    getSelectionPeriodsController
);

router.get(
    "/:id", 
    getSelectionPeriodByIdController
);

router.patch(
    "/:id", 
    requireRole("SCIENTIFIC_DIRECTOR"), 
    updateSelectionPeriodController
);

router.patch(
    "/:id/publish",
    requireRole("SCIENTIFIC_DIRECTOR"),
    publishSelectionPeriodController,
);

router.patch(
    "/:id/open",
    requireRole("SCIENTIFIC_DIRECTOR"),
    openSelectionPeriodController,
)

router.patch(
  "/:id/close",
  requireRole("SCIENTIFIC_DIRECTOR"),
  closeSelectionPeriodController,
);


router.patch(
  "/:id/complete",
  requireRole("SCIENTIFIC_DIRECTOR"),
  completeSelectionPeriodController,
);


router.patch(
  "/:id/cancel",
  requireRole("SCIENTIFIC_DIRECTOR"),
  cancelSelectionPeriodController,
);


router.delete(
  "/:id",
  requireRole("SCIENTIFIC_DIRECTOR"),
  deleteSelectionPeriodController,
);

export default router;



/**
 * @swagger
 * tags:
 *   name: Selection Periods
 *   description: Manage student department selection periods
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     SelectionPeriod:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         academicYearId:
 *           type: string
 *         name:
 *           type: string
 *           example: Regular Student Selection
 *         type:
 *           type: string
 *           enum: [REGULAR, ADDITIONAL, SPECIAL]
 *         description:
 *           type: string
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [DRAFT, UPCOMING, OPEN, CLOSED, COMPLETED, CANCELLED]
 *         preferenceStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         preferenceEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         latePreferenceStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         latePreferenceEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reconsiderationStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reconsiderationEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         maxPreferences:
 *           type: integer
 *           example: 3
 *         maxPreferenceUpdates:
 *           type: integer
 *           example: 3
 *         requiredGpaStage:
 *           type: string
 *           enum: [FIRST_COLLECTION, SECOND_COLLECTION]
 *         createdBy:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     SelectionPeriodInput:
 *       type: object
 *       required:
 *         - academicYearId
 *         - name
 *         - type
 *         - requiredGpaStage
 *       properties:
 *         academicYearId:
 *           type: string
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 100
 *           example: Regular Student Selection
 *         type:
 *           type: string
 *           enum: [REGULAR, ADDITIONAL, SPECIAL]
 *         description:
 *           type: string
 *           nullable: true
 *         preferenceStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         preferenceEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         latePreferenceStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         latePreferenceEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reconsiderationStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reconsiderationEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         maxPreferences:
 *           type: integer
 *           minimum: 1
 *           default: 3
 *         maxPreferenceUpdates:
 *           type: integer
 *           minimum: 0
 *           default: 3
 *         requiredGpaStage:
 *           type: string
 *           enum: [FIRST_COLLECTION, SECOND_COLLECTION]
 *
 *     SelectionPeriodUpdate:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         academicYearId:
 *           type: string
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 100
 *         type:
 *           type: string
 *           enum: [REGULAR, ADDITIONAL, SPECIAL]
 *         description:
 *           type: string
 *           nullable: true
 *         preferenceStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         preferenceEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         latePreferenceStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         latePreferenceEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reconsiderationStartDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         reconsiderationEndDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         maxPreferences:
 *           type: integer
 *           minimum: 1
 *         maxPreferenceUpdates:
 *           type: integer
 *           minimum: 0
 *         requiredGpaStage:
 *           type: string
 *           enum: [FIRST_COLLECTION, SECOND_COLLECTION]
 *
 *     SelectionPeriodResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/SelectionPeriod'
 *
 *     SelectionPeriodListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/SelectionPeriod'
 *         pagination:
 *           type: object
 *           properties:
 *             total:
 *               type: integer
 *             page:
 *               type: integer
 *             limit:
 *               type: integer
 *             totalPages:
 *               type: integer
 *
 *     SelectionPeriodError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /api/selection-periods:
 *   post:
 *     summary: Create a selection period
 *     tags: [Selection Periods]
 *     description: Creates a new selection period with DRAFT status.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SelectionPeriodInput'
 *     responses:
 *       201:
 *         description: Selection period created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SelectionPeriodResponse'
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SelectionPeriodError'
 *       404:
 *         description: Academic year not found
 *
 *   get:
 *     summary: Get all selection periods
 *     tags: [Selection Periods]
 *     description: Retrieve selection periods with optional filters and pagination.
 *     x-required-roles: [ADMIN, COORDINATOR, DEAN, STUDENT]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: academicYearId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, UPCOMING, OPEN, CLOSED, COMPLETED, CANCELLED]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [REGULAR, ADDITIONAL, SPECIAL]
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
 *     responses:
 *       200:
 *         description: Selection periods retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SelectionPeriodListResponse'
 *       400:
 *         description: Invalid query parameters
 */

/**
 * @swagger
 * /api/selection-periods/{id}:
 *   get:
 *     summary: Get selection period by ID
 *     tags: [Selection Periods]
 *     x-required-roles: [ADMIN, COORDINATOR, DEAN, STUDENT]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SelectionPeriodResponse'
 *       404:
 *         description: Selection period not found
 *
 *   patch:
 *     summary: Update a selection period
 *     tags: [Selection Periods]
 *     description: Only DRAFT and UPCOMING selection periods can be updated.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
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
 *             $ref: '#/components/schemas/SelectionPeriodUpdate'
 *     responses:
 *       200:
 *         description: Selection period updated successfully
 *       400:
 *         description: Validation failed
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Selection period cannot be updated
 *
 *   delete:
 *     summary: Delete a selection period
 *     tags: [Selection Periods]
 *     description: Only unused DRAFT selection periods can be deleted.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period deleted successfully
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Selection period cannot be deleted
 */

/**
 * @swagger
 * /api/selection-periods/{id}/publish:
 *   patch:
 *     summary: Publish a selection period
 *     tags: [Selection Periods]
 *     description: Changes status from DRAFT to UPCOMING.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period published successfully
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Invalid status transition
 *
 * /api/selection-periods/{id}/open:
 *   patch:
 *     summary: Open a selection period
 *     tags: [Selection Periods]
 *     description: Changes status from UPCOMING to OPEN after checking approved department capacities.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period opened successfully
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Invalid status transition or no approved department capacity
 *
 * /api/selection-periods/{id}/close:
 *   patch:
 *     summary: Close a selection period
 *     tags: [Selection Periods]
 *     description: Changes status from OPEN to CLOSED.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period closed successfully
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Invalid status transition
 *
 * /api/selection-periods/{id}/complete:
 *   patch:
 *     summary: Complete a selection period
 *     tags: [Selection Periods]
 *     description: Changes status from CLOSED to COMPLETED.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period completed successfully
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Invalid status transition
 *
 * /api/selection-periods/{id}/cancel:
 *   patch:
 *     summary: Cancel a selection period
 *     tags: [Selection Periods]
 *     description: Cancels a DRAFT, UPCOMING, OPEN, or CLOSED selection period.
 *     x-required-roles: [ADMIN, COORDINATOR]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selection period cancelled successfully
 *       404:
 *         description: Selection period not found
 *       409:
 *         description: Selection period cannot be cancelled
 */
