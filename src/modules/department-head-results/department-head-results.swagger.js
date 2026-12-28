
/**
 * @swagger
 * tags:
 *   name: Department Head Results
 *   description: Official published allocation results accessible to Department Heads for their assigned department only.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     DepartmentHeadAllocationStudent:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmxstudent001"
 *         studentId:
 *           type: string
 *           example: "cmxstudent001"
 *         universityStudentId:
 *           type: string
 *           example: "WU202300145"
 *         departmentId:
 *           type: string
 *           example: "cmxdept001"
 *         preferenceRank:
 *           type: integer
 *           nullable: true
 *           example: 1
 *         totalScore:
 *           type: number
 *           format: float
 *           example: 87.50
 *         status:
 *           type: string
 *           enum:
 *             - ALLOCATED
 *             - UNALLOCATED
 *           example: ALLOCATED
 *         allocationMethod:
 *           type: string
 *           nullable: true
 *           example: MERIT
 *         allocationReason:
 *           type: string
 *           nullable: true
 *           example: "Allocated according to student preference and score."
 *
 *     DepartmentHeadDepartment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmxdept001"
 *         code:
 *           type: string
 *           example: "CS"
 *         name:
 *           type: string
 *           example: "Computer Science"
 *
 *     DepartmentHeadPublishedVersion:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmxversion001"
 *         selectionPeriodId:
 *           type: string
 *           example: "cmxperiod001"
 *         versionNumber:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           enum:
 *             - PUBLISHED
 *           example: PUBLISHED
 *         approvedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-20T10:00:00.000Z"
 *
 *     DepartmentHeadPagination:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 20
 *         totalResults:
 *           type: integer
 *           example: 45
 *         totalPages:
 *           type: integer
 *           example: 3
 *
 *     DepartmentHeadResultsResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Published department allocation results retrieved successfully."
 *         data:
 *           type: object
 *           properties:
 *             department:
 *               $ref: "#/components/schemas/DepartmentHeadDepartment"
 *             allocationVersion:
 *               $ref: "#/components/schemas/DepartmentHeadPublishedVersion"
 *             totalAllocatedStudents:
 *               type: integer
 *               example: 45
 *             pagination:
 *               $ref: "#/components/schemas/DepartmentHeadPagination"
 *             results:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/DepartmentHeadAllocationStudent"
 *
 *     DepartmentHeadStudentResultResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Published student allocation result retrieved successfully."
 *         data:
 *           type: object
 *           properties:
 *             department:
 *               $ref: "#/components/schemas/DepartmentHeadDepartment"
 *             allocationVersion:
 *               $ref: "#/components/schemas/DepartmentHeadPublishedVersion"
 *             result:
 *               $ref: "#/components/schemas/DepartmentHeadAllocationStudent"
 *
 *     DepartmentHeadSummaryResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Published department allocation summary retrieved successfully."
 *         data:
 *           type: object
 *           properties:
 *             department:
 *               $ref: "#/components/schemas/DepartmentHeadDepartment"
 *             allocationVersion:
 *               $ref: "#/components/schemas/DepartmentHeadPublishedVersion"
 *             summary:
 *               type: object
 *               properties:
 *                 totalAllocatedStudents:
 *                   type: integer
 *                   example: 45
 *
 *     DepartmentHeadErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Validation Failed."
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "Page must be a positive integer."
 */

/**
 * @swagger
 * /api/department-head-results:
 *   get:
 *     summary: Get published allocation results for the Department Head's assigned department
 *     description: |
 *       Returns official published allocation results for the authenticated
 *       Department Head's assigned department only.
 *
 *       The department is resolved from the authenticated user's active
 *       DepartmentHeadAssignment. The client cannot specify a department ID.
 *
 *       Only records from a PUBLISHED allocation version are returned.
 *     tags:
 *       - Department Head Results
 *     security:
 *       - bearerAuth: []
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
 *           default: 20
 *         example: 20
 *         description: Number of records per page.
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         example: "WU202300145"
 *         description: Search by university student ID.
 *     responses:
 *       200:
 *         description: Published department allocation results retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/DepartmentHeadResultsResponse"
 *       400:
 *         description: Invalid pagination or search parameters.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/DepartmentHeadErrorResponse"
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Department Head role required or no active department assignment.
 *       404:
 *         description: No officially published allocation results are available.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/department-head-results/students/{studentId}:
 *   get:
 *     summary: Get a student's published allocation result in the assigned department
 *     description: |
 *       Returns a student's official published allocation result only if
 *       the student is allocated to the authenticated Department Head's
 *       assigned department.
 *
 *       The endpoint does not expose results belonging to other departments.
 *     tags:
 *       - Department Head Results
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmxstudent001"
 *         description: Student profile ID.
 *     responses:
 *       200:
 *         description: Published student allocation result retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/DepartmentHeadStudentResultResponse"
 *       400:
 *         description: Invalid student ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/DepartmentHeadErrorResponse"
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Department Head role required or no active department assignment.
 *       404:
 *         description: Published result not found for this student in the assigned department.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/department-head-results/summary:
 *   get:
 *     summary: Get published allocation summary for the assigned department
 *     description: |
 *       Returns a summary of allocated students for the authenticated
 *       Department Head's assigned department using official published
 *       allocation results only.
 *     tags:
 *       - Department Head Results
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Published department allocation summary retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/DepartmentHeadSummaryResponse"
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Department Head role required or no active department assignment.
 *       404:
 *         description: No officially published allocation results are available.
 *       500:
 *         description: Internal server error.
 */
