
/**
 * @swagger
 * tags:
 *   name: Allocation Results
 *   description: Retrieve allocation results, allocated and unallocated students, and department allocation summaries
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     AllocationRun:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmallocation001"
 *         selectionPeriodId:
 *           type: string
 *           example: "cmperiod001"
 *         runNumber:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           example: COMPLETED
 *         algorithmVersion:
 *           type: string
 *           example: "1.0.0"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T10:00:00.000Z"
 *         completedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2026-12-18T10:05:00.000Z"
 *
 *     AllocationDepartment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmdepartment001"
 *         code:
 *           type: string
 *           example: "CS"
 *         name:
 *           type: string
 *           example: "Computer Science"
 *
 *     AllocationStudent:
 *       type: object
 *       properties:
 *         universityStudentId:
 *           type: string
 *           example: "WU011"
 *
 *     AllocationResult:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmresult001"
 *         allocationRunId:
 *           type: string
 *           example: "cmallocation001"
 *         studentId:
 *           type: string
 *           example: "cmstudent001"
 *         departmentId:
 *           type: string
 *           nullable: true
 *           example: "cmdepartment001"
 *         preferenceRank:
 *           type: integer
 *           nullable: true
 *           example: 1
 *         totalScore:
 *           type: string
 *           example: "87.50"
 *         status:
 *           type: string
 *           enum: [ALLOCATED, UNALLOCATED]
 *           example: ALLOCATED
 *         allocationMethod:
 *           type: string
 *           nullable: true
 *           example: "PREFERENCE_BASED"
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "Allocated to first preference."
 *         student:
 *           $ref: "#/components/schemas/AllocationStudent"
 *         department:
 *           allOf:
 *             - $ref: "#/components/schemas/AllocationDepartment"
 *           nullable: true
 *
 *     AllocationResultError:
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
 *             - "A valid allocation run ID is required."
 *
 *     AllocationResultNotFound:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Allocation run not found."
 *
 * paths:
 *
 *   /api/allocation-results/runs/{allocationRunId}/results:
 *     get:
 *       summary: Get all allocation results for a run
 *       description: Retrieves all allocation results, including allocated and unallocated students, together with run information and summary statistics.
 *       tags:
 *         - Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: Allocation run ID
 *       responses:
 *         "200":
 *           description: Allocation results retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation results retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                     algorithmVersion: "1.0.0"
 *                     createdAt: "2026-12-18T10:00:00.000Z"
 *                     completedAt: "2026-12-18T10:05:00.000Z"
 *                   summary:
 *                     totalResults: 100
 *                     allocatedStudents: 90
 *                     unallocatedStudents: 10
 *                   results:
 *                     - id: "cmresult001"
 *                       allocationRunId: "cmallocation001"
 *                       studentId: "cmstudent001"
 *                       departmentId: "cmdepartment001"
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       status: ALLOCATED
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to first preference."
 *                       student:
 *                         universityStudentId: "WU011"
 *                       department:
 *                         id: "cmdepartment001"
 *                         code: "CS"
 *                         name: "Computer Science"
 *         "400":
 *           description: Invalid allocation run ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view allocation results
 *         "404":
 *           description: Allocation run not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-results/runs/{allocationRunId}/allocated-students:
 *     get:
 *       summary: Get allocated students for a run
 *       description: Retrieves all students allocated to departments in the specified allocation run.
 *       tags:
 *         - Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: Allocation run ID
 *       responses:
 *         "200":
 *           description: Allocated students retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocated students retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                     algorithmVersion: "1.0.0"
 *                     createdAt: "2026-12-18T10:00:00.000Z"
 *                     completedAt: "2026-12-18T10:05:00.000Z"
 *                   totalAllocatedStudents: 90
 *                   results:
 *                     - id: "cmresult001"
 *                       allocationRunId: "cmallocation001"
 *                       studentId: "cmstudent001"
 *                       departmentId: "cmdepartment001"
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       status: ALLOCATED
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to first preference."
 *                       student:
 *                         universityStudentId: "WU011"
 *                       department:
 *                         id: "cmdepartment001"
 *                         code: "CS"
 *                         name: "Computer Science"
 *         "400":
 *           description: Invalid allocation run ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view allocated students
 *         "404":
 *           description: Allocation run not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-results/runs/{allocationRunId}/unallocated-students:
 *     get:
 *       summary: Get unallocated students for a run
 *       description: Retrieves students who were not allocated to any department in the specified allocation run.
 *       tags:
 *         - Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: Allocation run ID
 *       responses:
 *         "200":
 *           description: Unallocated students retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Unallocated students retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                     algorithmVersion: "1.0.0"
 *                     createdAt: "2026-12-18T10:00:00.000Z"
 *                     completedAt: "2026-12-18T10:05:00.000Z"
 *                   totalUnallocatedStudents: 10
 *                   results:
 *                     - id: "cmresult010"
 *                       allocationRunId: "cmallocation001"
 *                       studentId: "cmstudent010"
 *                       departmentId: null
 *                       preferenceRank: null
 *                       totalScore: "65.25"
 *                       status: UNALLOCATED
 *                       allocationMethod: null
 *                       reason: "No available department capacity."
 *                       student:
 *                         universityStudentId: "WU020"
 *         "400":
 *           description: Invalid allocation run ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view unallocated students
 *         "404":
 *           description: Allocation run not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-results/runs/{allocationRunId}/departments/{departmentId}/students:
 *     get:
 *       summary: Get allocated students for a department
 *       description: Retrieves students allocated to a specific department within an allocation run.
 *       tags:
 *         - Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: Allocation run ID
 *         - in: path
 *           name: departmentId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmdepartment001"
 *           description: Department ID
 *       responses:
 *         "200":
 *           description: Department allocated students retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Department allocated students retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                     algorithmVersion: "1.0.0"
 *                     createdAt: "2026-12-18T10:00:00.000Z"
 *                     completedAt: "2026-12-18T10:05:00.000Z"
 *                   department:
 *                     id: "cmdepartment001"
 *                     code: "CS"
 *                     name: "Computer Science"
 *                   totalAllocatedStudents: 25
 *                   results:
 *                     - id: "cmresult001"
 *                       allocationRunId: "cmallocation001"
 *                       studentId: "cmstudent001"
 *                       departmentId: "cmdepartment001"
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       status: ALLOCATED
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to first preference."
 *                       student:
 *                         universityStudentId: "WU011"
 *         "400":
 *           description: Invalid allocation run ID or department ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view department allocations
 *         "404":
 *           description: Allocation run or department not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-results/runs/{allocationRunId}/department-summary:
 *     get:
 *       summary: Get allocation summary grouped by department
 *       description: Retrieves allocation totals and allocated student counts grouped by department.
 *       tags:
 *         - Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: Allocation run ID
 *       responses:
 *         "200":
 *           description: Allocation department summary retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation department summary retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                     algorithmVersion: "1.0.0"
 *                     createdAt: "2026-12-18T10:00:00.000Z"
 *                     completedAt: "2026-12-18T10:05:00.000Z"
 *                   summary:
 *                     totalStudents: 100
 *                     allocatedStudents: 90
 *                     unallocatedStudents: 10
 *                     totalDepartments: 4
 *                   departments:
 *                     - departmentId: "cmdepartment001"
 *                       departmentCode: "CS"
 *                       departmentName: "Computer Science"
 *                       allocatedStudents: 25
 *                     - departmentId: "cmdepartment002"
 *                       departmentCode: "IT"
 *                       departmentName: "Information Technology"
 *                       allocatedStudents: 20
 *         "400":
 *           description: Invalid allocation run ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view allocation summaries
 *         "404":
 *           description: Allocation run not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-results/runs/{allocationRunId}/students/{studentId}/result:
 *     get:
 *       summary: Get a student's allocation result
 *       description: Retrieves an individual student's allocation result for a particular allocation run.
 *       tags:
 *         - Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: Allocation run ID
 *         - in: path
 *           name: studentId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmstudent001"
 *           description: Student profile ID
 *       responses:
 *         "200":
 *           description: Student allocation result retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Student allocation result retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                     algorithmVersion: "1.0.0"
 *                     createdAt: "2026-12-18T10:00:00.000Z"
 *                     completedAt: "2026-12-18T10:05:00.000Z"
 *                   result:
 *                     id: "cmresult001"
 *                     allocationRunId: "cmallocation001"
 *                     studentId: "cmstudent001"
 *                     departmentId: "cmdepartment001"
 *                     preferenceRank: 1
 *                     totalScore: "87.50"
 *                     status: ALLOCATED
 *                     allocationMethod: "PREFERENCE_BASED"
 *                     reason: "Allocated to first preference."
 *                     student:
 *                       universityStudentId: "WU011"
 *                     department:
 *                       id: "cmdepartment001"
 *                       code: "CS"
 *                       name: "Computer Science"
 *         "400":
 *           description: Invalid allocation run ID or student ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view student allocation results
 *         "404":
 *           description: Allocation run or student allocation result not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationResultNotFound"
 *         "500":
 *           description: Internal server error
 */
