/**
 * @swagger
 * tags:
 *   name: Allocation Runs
 *   description: Manage and retrieve allocation runs
 */


/**
 * @swagger
 * /api/allocation-runs:
 *   get:
 *     summary: Get all allocation runs
 *     description: Retrieves all allocation runs across selection periods, ordered by creation date (newest first).
 *     tags:
 *       - Allocation Runs
 *     security:
 *       - bearerAuth: []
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
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       runNumber:
 *                         type: integer
 *                       status:
 *                         type: string
 *                         enum: [PENDING, RUNNING, COMPLETED, FAILED]
 *                       algorithmVersion:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       selectionPeriod:
 *                         type: object
 *                       creator:
 *                         type: object
 *                       _count:
 *                         type: object
 *                         properties:
 *                           studentSnapshots:
 *                             type: integer
 *                           departmentSnapshots:
 *                             type: integer
 *                           candidateEvaluations:
 *                             type: integer
 *                           results:
 *                             type: integer
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Internal server error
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
 * /api/allocation-runs/{runId}/execute:
 *   post:
 *     summary: Execute an allocation run
 *     description: >
 *       Executes a pending allocation run. The system loads student academic
 *       records, preferences, qualifications, disability verifications,
 *       department capacities, and scoring configurations. It calculates
 *       student scores, evaluates department preferences, applies department
 *       capacities and female reserved-seat rules, and saves allocation
 *       snapshots, candidate evaluations, and allocation results.
 *
 *       Only PENDING allocation runs can be executed. All database changes
 *       are performed within a transaction.
 *
 *     tags:
 *       - Allocation Runs
 *
 *     security:
 *       - bearerAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: runId
 *         required: true
 *         schema:
 *           type: string
 *         description: Allocation run ID
 *
 *     responses:
 *       200:
 *         description: Allocation run executed successfully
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
 *                   example: Allocation run executed successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     allocationRun:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: clallocation123
 *                         status:
 *                           type: string
 *                           example: COMPLETED
 *                         runNumber:
 *                           type: integer
 *                           example: 1
 *                         startedAt:
 *                           type: string
 *                           format: date-time
 *                         completedAt:
 *                           type: string
 *                           format: date-time
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalStudentsLoaded:
 *                           type: integer
 *                           example: 120
 *                         studentsScored:
 *                           type: integer
 *                           example: 115
 *                         missingGpaStudents:
 *                           type: integer
 *                           example: 3
 *                         inactiveStudents:
 *                           type: integer
 *                           example: 2
 *                         totalCandidates:
 *                           type: integer
 *                           example: 345
 *                         candidateEvaluationsCreated:
 *                           type: integer
 *                           example: 345
 *                         studentSnapshotsCreated:
 *                           type: integer
 *                           example: 115
 *                         departmentSnapshotsCreated:
 *                           type: integer
 *                           example: 8
 *                         allocatedStudents:
 *                           type: integer
 *                           example: 110
 *                         unallocatedStudents:
 *                           type: integer
 *                           example: 5
 *                     missingGpaStudents:
 *                       type: array
 *                       items:
 *                         type: object
 *                     inactiveStudents:
 *                       type: array
 *                       items:
 *                         type: object
 *
 *       400:
 *         description: Invalid allocation run ID or invalid input data
 *
 *       401:
 *         description: Authentication required
 *
 *       403:
 *         description: Insufficient permissions
 *
 *       404:
 *         description: Allocation run or related data not found
 *
 *       409:
 *         description: Allocation run cannot be executed in its current state
 *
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