
/**
 * @swagger
 * tags:
 *   name: Audit Logs
 *   description: Administrative audit log retrieval and investigation
 */

/**
 * @swagger
 * /api/audit-logs:
 *   get:
 *     summary: Retrieve audit logs
 *     description: >
 *       Retrieve audit logs with optional filters and pagination.
 *       Only ADMIN users are authorized.
 *     tags: [Audit Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: actorId
 *         schema:
 *           type: string
 *         description: Filter by the user who performed the action
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         description: Filter by audit action
 *         example: STUDENT_ALLOCATION_ADJUSTED
 *       - in: query
 *         name: entityType
 *         schema:
 *           type: string
 *         description: Filter by entity type
 *         example: AllocationResult
 *       - in: query
 *         name: entityId
 *         schema:
 *           type: string
 *         description: Filter by entity ID
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter logs created on or after this date
 *         example: 2026-12-01T00:00:00.000Z
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter logs created on or before this date
 *         example: 2026-12-21T23:59:59.000Z
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of records per page
 *     responses:
 *       200:
 *         description: Audit logs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Audit logs retrieved successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     auditLogs:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/AuditLog'
 *                     pagination:
 *                       $ref: '#/components/schemas/AuditLogPagination'
 *       400:
 *         description: Invalid audit log filters or pagination
 *       401:
 *         description: Authentication required
 *       403:
 *         description: ADMIN role required
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/audit-logs/{auditLogId}:
 *   get:
 *     summary: Retrieve a specific audit log
 *     description: >
 *       Retrieve a single audit record by its ID,
 *       including the actor information when available.
 *       Only ADMIN users are authorized.
 *     tags: [Audit Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: auditLogId
 *         required: true
 *         schema:
 *           type: string
 *         description: Audit log ID
 *         example: clx1234567890abcdef
 *     responses:
 *       200:
 *         description: Audit log retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Audit log retrieved successfully.
 *                 data:
 *                   $ref: '#/components/schemas/AuditLog'
 *       400:
 *         description: Invalid audit log ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: ADMIN role required
 *       404:
 *         description: Audit log not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AuditLog:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         actorId:
 *           type: string
 *           nullable: true
 *         action:
 *           type: string
 *           example: STUDENT_ALLOCATION_ADJUSTED
 *         entityType:
 *           type: string
 *           example: AllocationResult
 *         entityId:
 *           type: string
 *         oldData:
 *           type: object
 *           nullable: true
 *           additionalProperties: true
 *         newData:
 *           type: object
 *           nullable: true
 *           additionalProperties: true
 *         reason:
 *           type: string
 *           nullable: true
 *         ipAddress:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         actor:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *             username:
 *               type: string
 *             role:
 *               type: string
 *
 *     AuditLogPagination:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *           example: 125
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 20
 *         totalPages:
 *           type: integer
 *           example: 7
 *         hasNextPage:
 *           type: boolean
 *           example: true
 *         hasPreviousPage:
 *           type: boolean
 *           example: false
 */
