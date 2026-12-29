
/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Personal notification management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cm123notification001"
 *         userId:
 *           type: string
 *           example: "cm123user001"
 *         title:
 *           type: string
 *           example: "Allocation Results Published"
 *         message:
 *           type: string
 *           example: "Your department allocation results are now available."
 *         type:
 *           type: string
 *           enum:
 *             - INFO
 *             - SUCCESS
 *             - WARNING
 *             - ACTION_REQUIRED
 *           example: SUCCESS
 *         relatedEntity:
 *           type: string
 *           nullable: true
 *           example: "AllocationResult"
 *         relatedEntityId:
 *           type: string
 *           nullable: true
 *           example: "cm123allocation001"
 *         actionUrl:
 *           type: string
 *           nullable: true
 *           example: "/student/results"
 *         isRead:
 *           type: boolean
 *           example: false
 *         readAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-29T10:30:00.000Z"
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *
 *     NotificationListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Notifications retrieved successfully."
 *         data:
 *           type: object
 *           properties:
 *             items:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Notification'
 *             pagination:
 *               type: object
 *               properties:
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *                 total:
 *                   type: integer
 *                   example: 25
 *                 totalPages:
 *                   type: integer
 *                   example: 3
 *
 *     NotificationSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Notification operation completed successfully."
 *
 *     NotificationErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Notification not found."
 *
 *     NotificationValidationError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Validation failed."
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "page must be a positive integer."
 *
 * /api/notifications:
 *   get:
 *     summary: Get my notifications
 *     description: Retrieves notifications belonging only to the authenticated user. Expired notifications are excluded.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         example: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         example: 10
 *         description: Number of notifications per page.
 *       - in: query
 *         name: isRead
 *         schema:
 *           type: boolean
 *         example: false
 *         description: Filter notifications by read status.
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Notifications retrieved successfully."
 *               data:
 *                 items:
 *                   - id: "cm123notification001"
 *                     userId: "cm123user001"
 *                     title: "Allocation Results Published"
 *                     message: "Your department allocation results are now available."
 *                     type: SUCCESS
 *                     relatedEntity: "AllocationResult"
 *                     relatedEntityId: "cm123allocation001"
 *                     actionUrl: "/student/results"
 *                     isRead: false
 *                     readAt: null
 *                     createdAt: "2026-12-29T10:30:00.000Z"
 *                     expiresAt: null
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 1
 *                   totalPages: 1
 *       400:
 *         description: Invalid query parameters.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "Validation failed."
 *               errors:
 *                 - "limit cannot exceed 100."
 *       401:
 *         description: Authentication required.
 *
 *   delete:
 *     summary: Delete all my notifications
 *     description: Deletes all notifications belonging to the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: All notifications deleted successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "All notifications deleted successfully."
 *               data:
 *                 deletedCount: 5
 *       401:
 *         description: Authentication required.
 *
 * /api/notifications/unread-count:
 *   get:
 *     summary: Get my unread notification count
 *     description: Returns the number of unread, non-expired notifications belonging to the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Unread count retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Unread notification count retrieved successfully."
 *               data:
 *                 count: 4
 *       401:
 *         description: Authentication required.
 *
 * /api/notifications/read-all:
 *   patch:
 *     summary: Mark all my notifications as read
 *     description: Marks all unread, non-expired notifications belonging to the authenticated user as read.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "All notifications marked as read successfully."
 *               data:
 *                 updatedCount: 4
 *       401:
 *         description: Authentication required.
 *
 * /api/notifications/{notificationId}/read:
 *   patch:
 *     summary: Mark one notification as read
 *     description: Marks a notification belonging to the authenticated user as read.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cm123notification001"
 *     responses:
 *       200:
 *         description: Notification marked as read successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Notification marked as read successfully."
 *               data:
 *                 id: "cm123notification001"
 *                 title: "Allocation Results Published"
 *                 message: "Your department allocation results are now available."
 *                 type: SUCCESS
 *                 isRead: true
 *                 readAt: "2026-12-29T11:00:00.000Z"
 *       400:
 *         description: Invalid notification ID.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Notification not found or does not belong to the authenticated user.
 *
 * /api/notifications/{notificationId}:
 *   delete:
 *     summary: Delete one notification
 *     description: Deletes a notification belonging to the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cm123notification001"
 *     responses:
 *       200:
 *         description: Notification deleted successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Notification deleted successfully."
 *       400:
 *         description: Invalid notification ID.
 *       401:
 *         description: Authentication required.
 *       404:
 *         description: Notification not found or does not belong to the authenticated user.
 */
