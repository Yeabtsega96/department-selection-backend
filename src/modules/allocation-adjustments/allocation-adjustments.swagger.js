
/**
 * @swagger
 * tags:
 *   name: Allocation Adjustments
 *   description: Coordinator endpoints for exceptional manual allocation corrections
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AllocationAdjustment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         allocationRunId:
 *           type: string
 *         allocationResultId:
 *           type: string
 *         studentId:
 *           type: string
 *         oldDepartmentId:
 *           type: string
 *           nullable: true
 *         newDepartmentId:
 *           type: string
 *           nullable: true
 *         reason:
 *           type: string
 *         adjustedBy:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     AllocationAdjustmentRequest:
 *       type: object
 *       required:
 *         - reason
 *       properties:
 *         newDepartmentId:
 *           type: string
 *           description: Destination department ID for an allocated student
 *         departmentId:
 *           type: string
 *           description: Destination department ID for an unallocated student
 *         reason:
 *           type: string
 *           minLength: 1
 *           maxLength: 2000
 *           example: Exceptional correction approved by the coordinator
 *
 *     AllocationAdjustmentSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: object
 *
 *     AllocationAdjustmentErrorResponse:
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
 * /api/allocation-adjustments/runs/{allocationRunId}/candidates:
 *   get:
 *     summary: Get allocation adjustment candidates
 *     description: Retrieves students from an allocation run who may require manual allocation correction.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: allocationRunId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: departmentId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter candidates by department
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ALLOCATED, UNALLOCATED]
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search by university student ID or student profile ID
 *     responses:
 *       200:
 *         description: Candidates retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 *       404:
 *         description: Allocation run not found
 */

/**
 * @swagger
 * /api/allocation-adjustments/runs/{allocationRunId}/students/{studentId}/details:
 *   get:
 *     summary: Get student allocation adjustment details
 *     description: Retrieves the student's allocation, snapshot, candidate evaluations, and previous adjustment records.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: allocationRunId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Student allocation details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 *       404:
 *         description: Allocation run or student allocation result not found
 */

/**
 * @swagger
 * /api/allocation-adjustments/runs/{allocationRunId}/students/{studentId}/adjust:
 *   patch:
 *     summary: Adjust an allocated student's department
 *     description: Changes the department of an already allocated student and records the adjustment history.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: allocationRunId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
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
 *               - newDepartmentId
 *               - reason
 *             properties:
 *               newDepartmentId:
 *                 type: string
 *               reason:
 *                 type: string
 *                 maxLength: 2000
 *     responses:
 *       200:
 *         description: Student allocation adjusted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid input or student already assigned to the requested department
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 *       404:
 *         description: Allocation run, student, or department not found
 *       409:
 *         description: Allocation run is not completed or student is not allocated
 */

/**
 * @swagger
 * /api/allocation-adjustments/runs/{allocationRunId}/students/{studentId}/reallocate:
 *   patch:
 *     summary: Allocate an unallocated student
 *     description: Assigns an unallocated student to a department and records the adjustment history.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: allocationRunId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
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
 *               - departmentId
 *               - reason
 *             properties:
 *               departmentId:
 *                 type: string
 *               reason:
 *                 type: string
 *                 maxLength: 2000
 *     responses:
 *       200:
 *         description: Student reallocated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 *       404:
 *         description: Allocation run, student, or department not found
 *       409:
 *         description: Allocation run is not completed or student is already allocated
 */

/**
 * @swagger
 * /api/allocation-adjustments/runs/{allocationRunId}/students/{studentId}/unallocate:
 *   patch:
 *     summary: Unallocate a student
 *     description: Removes a student's department assignment and records the adjustment history.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: allocationRunId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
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
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 2000
 *     responses:
 *       200:
 *         description: Student unallocated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 *       404:
 *         description: Allocation run or student allocation result not found
 *       409:
 *         description: Allocation run is not completed or student is already unallocated
 */

/**
 * @swagger
 * /api/allocation-adjustments/history:
 *   get:
 *     summary: Get allocation adjustment history
 *     description: Retrieves manual allocation adjustments with optional filtering.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: allocationRunId
 *         schema:
 *           type: string
 *       - in: query
 *         name: studentId
 *         schema:
 *           type: string
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *       - in: query
 *         name: adjustedBy
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Adjustment history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 */

/**
 * @swagger
 * /api/allocation-adjustments/students/{studentId}/history:
 *   get:
 *     summary: Get one student's allocation adjustment history
 *     description: Retrieves the student's manual allocation adjustment history, optionally filtered by allocation run.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: allocationRunId
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Student adjustment history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 */

/**
 * @swagger
 * /api/allocation-adjustments/history/{adjustmentId}:
 *   get:
 *     summary: Get a specific allocation adjustment
 *     description: Retrieves one allocation adjustment record by ID, including student, departments, allocation run, and coordinator information.
 *     tags: [Allocation Adjustments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: adjustmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Adjustment record retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationAdjustmentSuccessResponse'
 *       400:
 *         description: Invalid adjustment ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Coordinator role required
 *       404:
 *         description: Adjustment record not found
 */
