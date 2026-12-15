import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import {
  archiveAnnouncementController,
  createAnnouncementController,
  deleteAnnouncementController,
  getAnnouncementByIdController,
  getAnnouncementsController,
  publishAnnouncementController,
  unPublishAnnouncementController,
  updateAnnouncementController,
} from "./announcements.controller.js";

const router = Router();

router.use(requireAuth);

/**
 * @swagger
 * tags:
 *   name: Announcements
 *   description: Announcement management and audience-targeted delivery
 */

/**
 * @swagger
 * /api/announcements:
 *   get:
 *     summary: Get announcements
 *     description: Retrieve paginated announcements. Admins can filter by status (DRAFT, PUBLISHED, ARCHIVED); non-admin users receive PUBLISHED non-expired announcements matching their role, school, or department audience.
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, PUBLISHED, ARCHIVED]
 *       - in: query
 *         name: audienceType
 *         schema:
 *           type: string
 *           enum: [ALL_USERS, ROLES, SCHOOLS, DEPARTMENTS]
 *       - in: query
 *         name: isPinned
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *       - in: query
 *         name: includeExpired
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *           default: "false"
 *     responses:
 *       200:
 *         description: Announcements retrieved successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/", getAnnouncementsController);

/**
 * @swagger
 * /api/announcements/{id}:
 *   get:
 *     summary: Get announcement by ID
 *     description: Retrieve a single announcement if authorized for the current user's role and audience.
 *     tags: [Announcements]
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
 *         description: Announcement retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Announcement not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", getAnnouncementByIdController);

/**
 * @swagger
 * /api/announcements:
 *   post:
 *     summary: Create an announcement
 *     description: Create a new announcement as DRAFT or PUBLISHED with optional audience targets (ROLES, SCHOOLS, DEPARTMENTS).
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Department Selection Window Open"
 *               content:
 *                 type: string
 *                 example: "Submit your department preferences before the deadline."
 *               status:
 *                 type: string
 *                 enum: [DRAFT, PUBLISHED]
 *                 default: DRAFT
 *               audienceType:
 *                 type: string
 *                 enum: [ALL_USERS, ROLES, SCHOOLS, DEPARTMENTS]
 *                 default: ALL_USERS
 *               isPinned:
 *                 type: boolean
 *                 default: false
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               targetRoles:
 *                 type: array
 *                 items:
 *                   type: string
 *               targetSchoolIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               targetDepartmentIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Announcement created successfully
 *       400:
 *         description: Validation failed or invalid target
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Target school or department not found
 *       500:
 *         description: Internal server error
 */
router.post("/", requireRole("ADMIN"), createAnnouncementController);

/**
 * @swagger
 * /api/announcements/{id}:
 *   patch:
 *     summary: Update an announcement
 *     description: Update a non-archived announcement and replace its audience targets if needed.
 *     tags: [Announcements]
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
 *         description: Announcement updated successfully
 *       400:
 *         description: Validation failed or announcement is archived
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Announcement or target not found
 *       500:
 *         description: Internal server error
 */
router.patch("/:id", requireRole("ADMIN"), updateAnnouncementController);

/**
 * @swagger
 * /api/announcements/{id}/publish:
 *   patch:
 *     summary: Publish an announcement
 *     description: Transition an announcement to PUBLISHED status.
 *     tags: [Announcements]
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
 *         description: Announcement published successfully
 *       400:
 *         description: Already published
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Announcement not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/publish",
  requireRole("ADMIN"),
  publishAnnouncementController
);

/**
 * @swagger
 * /api/announcements/{id}/unpublish:
 *   patch:
 *     summary: Unpublish an announcement to draft
 *     description: Transition a PUBLISHED announcement back to DRAFT.
 *     tags: [Announcements]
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
 *         description: Announcement unpublished to draft successfully
 *       400:
 *         description: Only PUBLISHED announcements can be unpublished
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Announcement not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id/unpublish",
  requireRole("ADMIN"),
  unPublishAnnouncementController
);

/**
 * @swagger
 * /api/announcements/{id}/archive:
 *   patch:
 *     summary: Archive an announcement
 *     description: Transition an announcement to ARCHIVED and unpin it.
 *     tags: [Announcements]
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
 *         description: Announcement archived successfully
 *       400:
 *         description: Already archived
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Announcement not found
 *       500:
 *         description: Internal server error
 */
router.patch("/:id/archive", requireRole("ADMIN"), archiveAnnouncementController);

/**
 * @swagger
 * /api/announcements/{id}:
 *   delete:
 *     summary: Delete an announcement
 *     description: Permanently delete an announcement by ID.
 *     tags: [Announcements]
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
 *         description: Announcement deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Announcement not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", requireRole("ADMIN"), deleteAnnouncementController);

export default router;