
/**
 * @swagger
 *
 * tags:
 *   name: Student Results
 *   description: Retrieve a student's published department allocation results and history
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     StudentProfileResult:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmstudent001"
 *         userId:
 *           type: string
 *           example: "cmuser001"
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
 *     SchoolResult:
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
 *
 *     CampusResult:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmcampus001"
 *         code:
 *           type: string
 *           example: "MAIN"
 *         name:
 *           type: string
 *           example: "Main Campus"
 *
 *     StudentDepartmentResult:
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
 *         school:
 *           $ref: "#/components/schemas/SchoolResult"
 *         campus:
 *           $ref: "#/components/schemas/CampusResult"
 *
 *     StudentSelectionPeriod:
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
 *     StudentPublishedAllocation:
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
 *           example: "ALLOCATED"
 *         allocationMethod:
 *           type: string
 *           nullable: true
 *           example: "PREFERENCE_BASED"
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "Allocated to first preference."
 *         department:
 *           $ref: "#/components/schemas/StudentDepartmentResult"
 *         allocationVersion:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               example: "cmfinalversion001"
 *             versionNumber:
 *               type: integer
 *               example: 1
 *             status:
 *               type: string
 *               example: "PUBLISHED"
 *             approvedAt:
 *               type: string
 *               format: date-time
 *               example: "2026-12-18T10:00:00.000Z"
 *             selectionPeriod:
 *               $ref: "#/components/schemas/StudentSelectionPeriod"
 *
 *     StudentResultError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Student profile not found."
 *
 * paths:
 *
 *   /api/student-results/my:
 *     get:
 *       summary: Get my latest published allocation
 *       description: >
 *         Retrieves the authenticated student's latest published department
 *         allocation. The result includes the student profile, department,
 *         school, campus, allocation version, and selection period.
 *       tags:
 *         - Student Results
 *       security:
 *         - bearerAuth: []
 *       responses:
 *         "200":
 *           description: Published allocation result retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Your published allocation result retrieved successfully."
 *                 data:
 *                   student:
 *                     id: "cmstudent001"
 *                     userId: "cmuser001"
 *                     universityStudentId: "WU011"
 *                     gender: "MALE"
 *                     enrollmentYear: 2024
 *                     studyProgram: "Computer Science"
 *                     studentStatus: "ACTIVE"
 *                   allocation:
 *                     id: "cmfinalallocation001"
 *                     studentId: "cmstudent001"
 *                     departmentId: "cmdepartment001"
 *                     preferenceRank: 1
 *                     totalScore: "87.50"
 *                     status: "ALLOCATED"
 *                     allocationMethod: "PREFERENCE_BASED"
 *                     reason: "Allocated to first preference."
 *                     department:
 *                       id: "cmdepartment001"
 *                       code: "CS"
 *                       name: "Computer Science"
 *                       school:
 *                         id: "cmschool001"
 *                         code: "SCI"
 *                         name: "School of Computing and Informatics"
 *                       campus:
 *                         id: "cmcampus001"
 *                         code: "MAIN"
 *                         name: "Main Campus"
 *                     allocationVersion:
 *                       id: "cmfinalversion001"
 *                       versionNumber: 1
 *                       status: "PUBLISHED"
 *                       approvedAt: "2026-12-18T10:00:00.000Z"
 *                       selectionPeriod:
 *                         id: "cmperiod001"
 *                         name: "2026 Regular Department Selection"
 *                         type: "REGULAR"
 *                         status: "CLOSED"
 *         "401":
 *           description: Authentication required
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "Authentication required."
 *         "403":
 *           description: Only students can access this endpoint
 *           content:
 *             application/json:
 *               example:
 *                 success: false
 *                 message: "You do not have permission to access this resource."
 *         "404":
 *           description: Student profile not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/StudentResultError"
 *               example:
 *                 success: false
 *                 message: "Student profile not found."
 *         "500":
 *           description: Internal server error
 *
 *   /api/student-results/my/details:
 *     get:
 *       summary: Get my published allocation result details
 *       description: >
 *         Retrieves all published allocation records belonging to the
 *         authenticated student, including department, school, campus,
 *         allocation version, and selection period information.
 *       tags:
 *         - Student Results
 *       security:
 *         - bearerAuth: []
 *       responses:
 *         "200":
 *           description: Allocation result details retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Your allocation result details retrieved successfully."
 *                 data:
 *                   student:
 *                     id: "cmstudent001"
 *                     userId: "cmuser001"
 *                     universityStudentId: "WU011"
 *                     gender: "MALE"
 *                     enrollmentYear: 2024
 *                     studyProgram: "Computer Science"
 *                     studentStatus: "ACTIVE"
 *                   totalPublishedResults: 2
 *                   allocations:
 *                     - id: "cmfinalallocation002"
 *                       studentId: "cmstudent001"
 *                       departmentId: "cmdepartment002"
 *                       preferenceRank: 2
 *                       totalScore: "85.50"
 *                       status: "ALLOCATED"
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to second preference."
 *                       department:
 *                         id: "cmdepartment002"
 *                         code: "IT"
 *                         name: "Information Technology"
 *                         school:
 *                           id: "cmschool001"
 *                           code: "SCI"
 *                           name: "School of Computing and Informatics"
 *                         campus:
 *                           id: "cmcampus001"
 *                           code: "MAIN"
 *                           name: "Main Campus"
 *                       allocationVersion:
 *                         id: "cmfinalversion002"
 *                         versionNumber: 2
 *                         status: "PUBLISHED"
 *                         approvedAt: "2026-12-18T12:00:00.000Z"
 *                         selectionPeriod:
 *                           id: "cmperiod002"
 *                           name: "2026 Special Department Selection"
 *                           type: "SPECIAL"
 *                           status: "CLOSED"
 *                     - id: "cmfinalallocation001"
 *                       studentId: "cmstudent001"
 *                       departmentId: "cmdepartment001"
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       status: "ALLOCATED"
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to first preference."
 *                       department:
 *                         id: "cmdepartment001"
 *                         code: "CS"
 *                         name: "Computer Science"
 *                         school:
 *                           id: "cmschool001"
 *                           code: "SCI"
 *                           name: "School of Computing and Informatics"
 *                         campus:
 *                           id: "cmcampus001"
 *                           code: "MAIN"
 *                           name: "Main Campus"
 *                       allocationVersion:
 *                         id: "cmfinalversion001"
 *                         versionNumber: 1
 *                         status: "PUBLISHED"
 *                         approvedAt: "2026-12-18T10:00:00.000Z"
 *                         selectionPeriod:
 *                           id: "cmperiod001"
 *                           name: "2026 Regular Department Selection"
 *                           type: "REGULAR"
 *                           status: "CLOSED"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: Only students can access this endpoint
 *         "404":
 *           description: Student profile not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/StudentResultError"
 *               example:
 *                 success: false
 *                 message: "Student profile not found."
 *         "500":
 *           description: Internal server error
 *
 *   /api/student-results/my/history:
 *     get:
 *       summary: Get my published allocation history
 *       description: >
 *         Retrieves the authenticated student's published allocation history.
 *         Each history entry includes the selection period, allocation
 *         version, department, preference rank, score, status, method,
 *         reason, and approval timestamp.
 *       tags:
 *         - Student Results
 *       security:
 *         - bearerAuth: []
 *       responses:
 *         "200":
 *           description: Published allocation history retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Your published allocation history retrieved successfully."
 *                 data:
 *                   student:
 *                     id: "cmstudent001"
 *                     userId: "cmuser001"
 *                     universityStudentId: "WU011"
 *                     gender: "MALE"
 *                     enrollmentYear: 2024
 *                     studyProgram: "Computer Science"
 *                     studentStatus: "ACTIVE"
 *                   history:
 *                     - allocationId: "cmfinalallocation002"
 *                       selectionPeriod:
 *                         id: "cmperiod002"
 *                         name: "2026 Special Department Selection"
 *                         type: "SPECIAL"
 *                         status: "CLOSED"
 *                       versionNumber: 2
 *                       publishedVersionStatus: "PUBLISHED"
 *                       department:
 *                         id: "cmdepartment002"
 *                         code: "IT"
 *                         name: "Information Technology"
 *                         school:
 *                           id: "cmschool001"
 *                           code: "SCI"
 *                           name: "School of Computing and Informatics"
 *                         campus:
 *                           id: "cmcampus001"
 *                           code: "MAIN"
 *                           name: "Main Campus"
 *                       preferenceRank: 2
 *                       totalScore: "85.50"
 *                       allocationStatus: "ALLOCATED"
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to second preference."
 *                       approvedAt: "2026-12-18T12:00:00.000Z"
 *                     - allocationId: "cmfinalallocation001"
 *                       selectionPeriod:
 *                         id: "cmperiod001"
 *                         name: "2026 Regular Department Selection"
 *                         type: "REGULAR"
 *                         status: "CLOSED"
 *                       versionNumber: 1
 *                       publishedVersionStatus: "PUBLISHED"
 *                       department:
 *                         id: "cmdepartment001"
 *                         code: "CS"
 *                         name: "Computer Science"
 *                         school:
 *                           id: "cmschool001"
 *                           code: "SCI"
 *                           name: "School of Computing and Informatics"
 *                         campus:
 *                           id: "cmcampus001"
 *                           code: "MAIN"
 *                           name: "Main Campus"
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       allocationStatus: "ALLOCATED"
 *                       allocationMethod: "PREFERENCE_BASED"
 *                       reason: "Allocated to first preference."
 *                       approvedAt: "2026-12-18T10:00:00.000Z"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: Only students can access this endpoint
 *         "404":
 *           description: Student profile not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/StudentResultError"
 *               example:
 *                 success: false
 *                 message: "Student profile not found."
 *         "500":
 *           description: Internal server error
 */
