/**
 * @swagger
 * tags:
 *   name: Allocation Workflow Dashboard
 *   description: Monitor department allocation workflow progress and statistics
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AllocationWorkflowSuccess:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Allocation workflow dashboard retrieved successfully.
 *         data:
 *           type: object
 *           description: Dashboard response data.
 *
 *     AllocationWorkflowError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: An error occurred.
 *
 *     AllocationWorkflowValidationError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Validation Failed.
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - Selection period ID is required.
 */

/**
 * @swagger
 * /api/allocation-workflow/overview:
 *   get:
 *     summary: Get overall allocation workflow overview
 *     description: Retrieves an overview of selection periods, students, departments, allocation runs, submissions, and final allocation workflow status.
 *     tags: [Allocation Workflow Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Workflow overview retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AllocationWorkflowSuccess'
 *             example:
 *               success: true
 *               message: Allocation workflow overview retrieved successfully.
 *               data:
 *                 totalStudents: 1200
 *                 totalActiveDepartments: 24
 *                 totalSelectionPeriods: 3
 *                 openSelectionPeriods: 1
 *                 closedSelectionPeriods: 2
 *                 totalAllocationRuns: 5
 *                 completedAllocationRuns: 3
 *                 pendingSubmissions: 1
 *                 publishedFinalVersions: 1
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationWorkflowError'
 *             example:
 *               success: false
 *               message: Authentication required.
 *       403:
 *         description: User does not have permission to access the dashboard.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-workflow/period/{selectionPeriodId}:
 *   get:
 *     summary: Get allocation workflow details by selection period
 *     description: Retrieves detailed workflow information for a specific selection period, including department configurations, scoring configuration, allocation runs, submissions, and final allocation versions.
 *     tags: [Allocation Workflow Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *         example: cmxkpzqdo0000y0uf3y7ok8kk
 *     responses:
 *       200:
 *         description: Workflow details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AllocationWorkflowSuccess'
 *             example:
 *               success: true
 *               message: Allocation workflow details retrieved successfully.
 *               data:
 *                 id: cmxkpzqdo0000y0uf3y7ok8kk
 *                 name: Regular Department Selection 2026
 *                 status: CLOSED
 *                 academicYear:
 *                   name: 2025/2026
 *                 departmentConfigs:
 *                   total: 24
 *                   approved: 24
 *                   pendingApproval: 0
 *                 scoringConfig:
 *                   gpaWeight: 80
 *                   preferenceWeight: 20
 *                   maxGpaValue: 4.0
 *                 allocationRuns:
 *                   total: 2
 *                   latest:
 *                     status: COMPLETED
 *                     runNumber: 2
 *                 latestSubmission:
 *                   status: APPROVED
 *                 finalAllocationVersions:
 *                   total: 1
 *                   latest:
 *                     status: PUBLISHED
 *                     versionNumber: 1
 *       400:
 *         description: Invalid selection period ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationWorkflowValidationError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User does not have permission to access the dashboard.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-workflow/pending-actions:
 *   get:
 *     summary: Get pending allocation workflow actions
 *     description: Retrieves workflow tasks that require attention, including pending department configuration approvals, allocation submission reviews, and final allocation publication.
 *     tags: [Allocation Workflow Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending actions retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AllocationWorkflowSuccess'
 *             example:
 *               success: true
 *               message: Allocation workflow pending actions retrieved successfully.
 *               data:
 *                 pendingDepartmentConfigs: 3
 *                 pendingAllocationSubmissions: 1
 *                 returnedSubmissions: 1
 *                 approvedVersionsAwaitingPublication: 1
 *                 pendingReconsiderationRequests: 4
 *                 pendingReconsiderationRevisions: 2
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User does not have permission to access the dashboard.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-workflow/statistics/{selectionPeriodId}:
 *   get:
 *     summary: Get allocation statistics by selection period
 *     description: Retrieves allocation statistics for the published final allocation version of a selection period, including allocation status, gender, region, disability, and department distribution.
 *     tags: [Allocation Workflow Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *         example: cmxkpzqdo0000y0uf3y7ok8kk
 *     responses:
 *       200:
 *         description: Allocation statistics retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AllocationWorkflowSuccess'
 *             example:
 *               success: true
 *               message: Allocation workflow statistics retrieved successfully.
 *               data:
 *                 totalStudents: 1200
 *                 allocatedStudents: 1100
 *                 unallocatedStudents: 100
 *                 allocationRate: 91.67
 *                 gender:
 *                   female: 520
 *                   male: 580
 *                 disability:
 *                   verified: 15
 *                 developingRegion:
 *                   allocated: 80
 *                 departments:
 *                   - departmentId: dept001
 *                     departmentName: Computer Science
 *                     allocatedStudents: 100
 *       400:
 *         description: Invalid selection period ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationWorkflowValidationError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User does not have permission to access the dashboard.
 *       404:
 *         description: Selection period or published allocation not found.
 *       500:
 *         description: Internal server error.
 */