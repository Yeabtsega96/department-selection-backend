
/**
 * @swagger
 * tags:
 *   name: Allocation Reports
 *   description: Reports and statistics for published student allocations
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AllocationReportResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Allocation report retrieved successfully.
 *         data:
 *           type: object
 *           description: Report data for the requested selection period.
 *           additionalProperties: true
 *
 *     AllocationReportValidationError:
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
 *
 *     AllocationReportError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Selection period not found.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/summary:
 *   get:
 *     summary: Get allocation summary report
 *     description: Retrieves overall allocation statistics for a selection period using its published final allocation.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Allocation summary retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *             example:
 *               success: true
 *               message: Allocation summary report retrieved successfully.
 *               data:
 *                 selectionPeriod:
 *                   id: cmxkpzqdo0000y0uf3y7ok8kk
 *                   name: Regular Student Selection
 *                 publishedVersion:
 *                   id: cmxversion001
 *                   versionNumber: 1
 *                 report:
 *                   totalStudents: 500
 *                   allocatedStudents: 450
 *                   unallocatedStudents: 50
 *                   allocationRate: 90
 *       400:
 *         description: Invalid selection period ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportValidationError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User does not have permission to access allocation reports.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/by-school:
 *   get:
 *     summary: Get allocation report by school
 *     description: Retrieves allocated student counts grouped by school, including departments without an assigned school where applicable.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: School allocation report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/by-department:
 *   get:
 *     summary: Get allocation report by department
 *     description: Retrieves allocated student counts grouped by department.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Department allocation report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/by-gender:
 *   get:
 *     summary: Get allocation report by gender
 *     description: Retrieves total, allocated, and unallocated student statistics grouped by gender.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Gender allocation report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/by-disability:
 *   get:
 *     summary: Get allocation report by disability status
 *     description: Retrieves allocation statistics for students with verified disabilities and students without verified disabilities.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Disability allocation report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/by-gpa-range:
 *   get:
 *     summary: Get allocation report by GPA range
 *     description: Retrieves allocation statistics grouped by student GPA ranges.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: GPA range allocation report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-reports/{selectionPeriodId}/by-status:
 *   get:
 *     summary: Get allocation report by status
 *     description: Retrieves individual allocation records and their allocation statuses for a selection period.
 *     tags: [Allocation Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Allocation status report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationReportResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Selection period not found.
 *       500:
 *         description: Internal server error.
 */
