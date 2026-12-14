/**
 * @swagger
 * tags:
 *   name: Allocation Runs
 *   description: Manage and retrieve allocation runs
 */

/**
 * @swagger
 * /api/allocation-runs/selection-period/{selectionPeriodId}:
 *   get:
 *     summary: Get all allocation runs for a selection period
 *     description: Retrieves allocation runs belonging to a specific selection period, ordered by run number in descending order.
 *     tags: [Allocation Runs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the selection period
 *     responses:
 *       200:
 *         description: Allocation runs retrieved successfully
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
 *                   example: Allocation runs retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AllocationRun'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Selection period not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/allocation-runs/{runId}:
 *   get:
 *     summary: Get an allocation run by ID
 *     description: Retrieves an allocation run with its selection period, creator, and related record counts.
 *     tags: [Allocation Runs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: runId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the allocation run
 *     responses:
 *       200:
 *         description: Allocation run retrieved successfully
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
 *                   example: Allocation run retrieved successfully.
 *                 data:
 *                   $ref: '#/components/schemas/AllocationRun'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Allocation run not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AllocationRun:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: clx123allocationrun
 *         selectionPeriodId:
 *           type: string
 *         runNumber:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           enum: [PENDING, RUNNING, COMPLETED, FAILED]
 *           example: PENDING
 *         algorithmVersion:
 *           type: string
 *           example: 1.0.0
 *         createdBy:
 *           type: string
 *         startedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         completedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         failureReason:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */