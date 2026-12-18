
/**
 * @swagger
 *
 * tags:
 *   name: Dean Allocation Results
 *   description: Retrieve published allocation results and summaries for a School Dean's assigned school
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     DeanSchool:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmschool001"
 *         code:
 *           type: string
 *           example: "SCI"
 *         name:
 *           type: string
 *           example: "School of Computing and Informatics"
 *         description:
 *           type: string
 *           nullable: true
 *           example: "School responsible for computing and information technology programs."
 *
 *     DeanStudent:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmstudent001"
 *         universityStudentId:
 *           type: string
 *           example: "WU011"
 *         gender:
 *           type: string
 *           example: "MALE"
 *         enrollmentYear:
 *           type: integer
 *           example: 2024
 *         studyProgram:
 *           type: string
 *           example: "Computer Science"
 *         studentStatus:
 *           type: string
 *           example: "ACTIVE"
 *
 *     DeanDepartment:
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
 *         schoolId:
 *           type: string
 *           example: "cmschool001"
 *
 *     DeanAllocation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmfinalallocation001"
 *         studentId:
 *           type: string
 *           example: "cmstudent001"
 *         departmentId:
 *           type: string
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
 *           example: "ALLOCATED"
 *         allocationMethod:
 *           type: string
 *           nullable: true
 *           example: "PREFERENCE_BASED"
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "Allocated to first preference."
 *         student:
 *           $ref: "#/components/schemas/DeanStudent"
 *         department:
 *           $ref: "#/components/schemas/DeanDepartment"
 *
 *     DeanSelectionPeriod:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmperiod001"
 *         name:
 *           type: string
 *           example: "2026 Regular Department Selection"
 *         type:
 *           type: string
 *           example: "REGULAR"
 *         status:
 *           type: string
 *           example: "CLOSED"
 *
 *     DeanPublishedVersion:
 *       type: object
 *       properties:
 *         selectionPeriod:
 *           $ref: "#/components/schemas/DeanSelectionPeriod"
 *         versionNumber:
 *           type: integer
 *           example: 1
 *         publishedVersionStatus:
 *           type: string
 *           example: "PUBLISHED"
 *         approvedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T10:00:00.000Z"
 *
 *     DeanAllocationError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "You do not have an active school dean assignment."
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - "A valid Dean user ID is required."
 *
 * paths:
 *
 *   /api/dean-allocation-results/my-school:
 *     get:
 *       summary: Get published allocation results for my school
 *       description: >
 *         Retrieves all published allocation results belonging to the
 *         authenticated School Dean's assigned school. Results are grouped
 *         from published allocation versions and include student,
 *         department, selection period, score, and allocation details.
 *         The Dean must have exactly one active school assignment.
 *       tags:
 *         - Dean Allocation Results
 *       security:
 *         - bearerAuth: []
 *       responses:
 *         "200":
 *           description: Published school allocation results retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Published allocation results for your school retrieved successfully."
 *                 data:
 *                   school:
 *                     id: "cmschool001"
 *                     code: "SCI"
 *                     name: "School of Computing and Informatics"
 *                     description: "School responsible for computing and IT programs."
 *                   totalPublishedVersions: 2
 *                   totalSchoolAllocations: 50
 *                   allocations:
 *                     - allocationId: "cmfinalallocation001"
 *                       student:
 *                         id: "cmstudent001"
 *                         universityStudentId: "WU011"
 *                         gender: "MALE"
 *                         enrollmentYear: 2024
 *                         studyProgram: "Computer Science"
 *                         studentStatus: "ACTIVE"
 *                       department:
 *                         id: "cmdepartment001"
 *                         code: "CS"
 *                         name: "Computer Science"
 *                         schoolId: "cmschool001"
 *                       selectionPeriod:
 *                         id: "cmperiod001"
 *                         name: "2026 Regular Department Selection"
 *                         type: "REGULAR"
 *                         status: "CLOSED"
 *                       versionNumber: 1
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       allocationStatus: "ALLOCATED"
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to first preference."
 *                       publishedVersionStatus: "PUBLISHED"
 *                       approvedAt: "2026-12-18T10:00:00.000Z"
 *         "400":
 *           description: Invalid request input
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/DeanAllocationError"
 *               example:
 *                 success: false
 *                 message: "Validation Failed."
 *                 errors:
 *                   - "A valid Dean user ID is required."
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User is not a School Dean or has no active school assignment
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "You do not have an active school dean assignment."
 *         "409":
 *           description: Multiple active school dean assignments found
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "Multiple active school dean assignments found. Please contact the administrator."
 *         "500":
 *           description: Internal server error
 *
 *   /api/dean-allocation-results/my-school/summary:
 *     get:
 *       summary: Get published allocation summary for my school
 *       description: >
 *         Retrieves allocation statistics for every published allocation
 *         version associated with the Dean's assigned school. Each summary
 *         includes total results, allocated students, unallocated students,
 *         and student counts grouped by department.
 *       tags:
 *         - Dean Allocation Results
 *       security:
 *         - bearerAuth: []
 *       responses:
 *         "200":
 *           description: Published school allocation summary retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Published allocation summary for your school retrieved successfully."
 *                 data:
 *                   school:
 *                     id: "cmschool001"
 *                     code: "SCI"
 *                     name: "School of Computing and Informatics"
 *                     description: "School responsible for computing and IT programs."
 *                   publishedVersions: 2
 *                   summaries:
 *                     - selectionPeriod:
 *                         id: "cmperiod001"
 *                         name: "2026 Regular Department Selection"
 *                         type: "REGULAR"
 *                         status: "CLOSED"
 *                       versionNumber: 1
 *                       publishedAt: "2026-12-18T10:00:00.000Z"
 *                       totalSchoolResults: 50
 *                       totalAllocatedStudents: 45
 *                       totalUnallocatedStudents: 5
 *                       departments:
 *                         - departmentId: "cmdepartment001"
 *                           departmentCode: "CS"
 *                           departmentName: "Computer Science"
 *                           allocatedStudents: 25
 *                           unallocatedStudents: 2
 *                         - departmentId: "cmdepartment002"
 *                           departmentCode: "IT"
 *                           departmentName: "Information Technology"
 *                           allocatedStudents: 20
 *                           unallocatedStudents: 3
 *                     - selectionPeriod:
 *                         id: "cmperiod002"
 *                         name: "2026 Special Department Selection"
 *                         type: "SPECIAL"
 *                         status: "CLOSED"
 *                       versionNumber: 2
 *                       publishedAt: "2026-12-18T12:00:00.000Z"
 *                       totalSchoolResults: 20
 *                       totalAllocatedStudents: 18
 *                       totalUnallocatedStudents: 2
 *                       departments:
 *                         - departmentId: "cmdepartment001"
 *                           departmentCode: "CS"
 *                           departmentName: "Computer Science"
 *                           allocatedStudents: 10
 *                           unallocatedStudents: 1
 *                         - departmentId: "cmdepartment002"
 *                           departmentCode: "IT"
 *                           departmentName: "Information Technology"
 *                           allocatedStudents: 8
 *                           unallocatedStudents: 1
 *         "400":
 *           description: Invalid request input
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/DeanAllocationError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User is not a School Dean or has no active school assignment
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "You do not have an active school dean assignment."
 *         "409":
 *           description: Multiple active school dean assignments found
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "Multiple active school dean assignments found. Please contact the administrator."
 *         "500":
 *           description: Internal server error
 *
 *   /api/dean-allocation-results/my-school/departments/{departmentId}:
 *     get:
 *       summary: Get published allocation results for a department in my school
 *       description: >
 *         Retrieves published allocation results for a specific department
 *         belonging to the authenticated Dean's assigned school.
 *         Departments outside the Dean's school cannot be accessed.
 *         Results are grouped by published allocation version.
 *       tags:
 *         - Dean Allocation Results
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: departmentId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmdepartment001"
 *           description: Department ID belonging to the Dean's assigned school
 *       responses:
 *         "200":
 *           description: Published department allocation results retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Published department allocation results retrieved successfully."
 *                 data:
 *                   school:
 *                     id: "cmschool001"
 *                     code: "SCI"
 *                     name: "School of Computing and Informatics"
 *                     description: "School responsible for computing and IT programs."
 *                   department:
 *                     id: "cmdepartment001"
 *                     code: "CS"
 *                     name: "Computer Science"
 *                     schoolId: "cmschool001"
 *                   publishedVersions: 2
 *                   results:
 *                     - selectionPeriod:
 *                         id: "cmperiod001"
 *                         name: "2026 Regular Department Selection"
 *                         type: "REGULAR"
 *                         status: "CLOSED"
 *                       versionNumber: 1
 *                       publishedVersionStatus: "PUBLISHED"
 *                       approvedAt: "2026-12-18T10:00:00.000Z"
 *                       allocations:
 *                         - id: "cmfinalallocation001"
 *                           studentId: "cmstudent001"
 *                           departmentId: "cmdepartment001"
 *                           preferenceRank: 1
 *                           totalScore: "87.50"
 *                           status: "ALLOCATED"
 *                           allocationMethod: "PREFERENCE_BASED"
 *                           reason: "Allocated to first preference."
 *                           student:
 *                             id: "cmstudent001"
 *                             universityStudentId: "WU011"
 *                             gender: "MALE"
 *                             enrollmentYear: 2024
 *                             studyProgram: "Computer Science"
 *                             studentStatus: "ACTIVE"
 *                           department:
 *                             id: "cmdepartment001"
 *                             code: "CS"
 *                             name: "Computer Science"
 *                       totalStudents: 25
 *                       allocatedStudents: 23
 *                       unallocatedStudents: 2
 *                     - selectionPeriod:
 *                         id: "cmperiod002"
 *                         name: "2026 Special Department Selection"
 *                         type: "SPECIAL"
 *                         status: "CLOSED"
 *                       versionNumber: 2
 *                       publishedVersionStatus: "PUBLISHED"
 *                       approvedAt: "2026-12-18T12:00:00.000Z"
 *                       allocations:
 *                         - id: "cmfinalallocation002"
 *                           studentId: "cmstudent002"
 *                           departmentId: "cmdepartment001"
 *                           preferenceRank: 2
 *                           totalScore: "85.50"
 *                           status: "ALLOCATED"
 *                           allocationMethod: "PREFERENCE_BASED"
 *                           reason: "Allocated to second preference."
 *                           student:
 *                             id: "cmstudent002"
 *                             universityStudentId: "WU012"
 *                             gender: "FEMALE"
 *                             enrollmentYear: 2024
 *                             studyProgram: "Computer Science"
 *                             studentStatus: "ACTIVE"
 *                           department:
 *                             id: "cmdepartment001"
 *                             code: "CS"
 *                             name: "Computer Science"
 *                       totalStudents: 20
 *                       allocatedStudents: 18
 *                       unallocatedStudents: 2
 *         "400":
 *           description: Invalid department ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/DeanAllocationError"
 *               example:
 *                 success: false
 *                 message: "Validation Failed."
 *                 errors:
 *                   - "A valid department ID is required."
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User is not a School Dean or has no active school assignment
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "You do not have an active school dean assignment."
 *         "404":
 *           description: Department not found in the Dean's assigned school
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "Department not found in your assigned school."
 *         "409":
 *           description: Multiple active school dean assignments found
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "Multiple active school dean assignments found. Please contact the administrator."
 *         "500":
 *           description: Internal server error
 */
