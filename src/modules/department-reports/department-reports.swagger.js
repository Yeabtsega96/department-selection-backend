
/**
 * @swagger
 * tags:
 *   name: Department Reports
 *   description: University-wide department statistics, allocation, capacity, and department details
 *
 * components:
 *   schemas:
 *     DepartmentReportError:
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
 *             - Selection period ID must be a non-empty string.
 *
 *     DepartmentReportCampus:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: cmcampus123
 *         code:
 *           type: string
 *           example: MAIN
 *         name:
 *           type: string
 *           example: Main Campus
 *
 *     DepartmentReportSchool:
 *       type: object
 *       nullable: true
 *       properties:
 *         id:
 *           type: string
 *           example: cmschool123
 *         code:
 *           type: string
 *           example: SCS
 *         name:
 *           type: string
 *           example: School of Computing Sciences
 *
 *     DepartmentReportItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: cmdepartment123
 *         code:
 *           type: string
 *           example: CS
 *         name:
 *           type: string
 *           example: Computer Science
 *         isActive:
 *           type: boolean
 *           example: true
 *         allocatedStudents:
 *           type: integer
 *           example: 45
 *         campus:
 *           $ref: '#/components/schemas/DepartmentReportCampus'
 *         school:
 *           $ref: '#/components/schemas/DepartmentReportSchool'
 *
 *     DepartmentReportSummary:
 *       type: object
 *       properties:
 *         totalDepartments:
 *           type: integer
 *           example: 20
 *         activeDepartments:
 *           type: integer
 *           example: 18
 *         inactiveDepartments:
 *           type: integer
 *           example: 2
 *         totalCampuses:
 *           type: integer
 *           example: 3
 *         activeCampuses:
 *           type: integer
 *           example: 3
 *         totalSchools:
 *           type: integer
 *           example: 6
 *         activeSchools:
 *           type: integer
 *           example: 5
 *
 *     DepartmentCapacityItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: cmdepartment123
 *         code:
 *           type: string
 *           example: CS
 *         name:
 *           type: string
 *           example: Computer Science
 *         isActive:
 *           type: boolean
 *           example: true
 *         campus:
 *           $ref: '#/components/schemas/DepartmentReportCampus'
 *         school:
 *           $ref: '#/components/schemas/DepartmentReportSchool'
 *         configuration:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *               example: cmconfig123
 *             proposedCapacity:
 *               type: integer
 *               example: 60
 *             approvedCapacity:
 *               type: integer
 *               nullable: true
 *               example: 50
 *             femaleQuotaPercentage:
 *               type: number
 *               example: 30
 *             status:
 *               type: string
 *               example: APPROVED
 *         approvedCapacity:
 *           type: integer
 *           nullable: true
 *           example: 50
 *         allocatedStudents:
 *           type: integer
 *           example: 45
 *         remainingCapacity:
 *           type: integer
 *           nullable: true
 *           example: 5
 *         occupancyRate:
 *           type: number
 *           nullable: true
 *           example: 90
 *
 *     DepartmentDetailReport:
 *       type: object
 *       properties:
 *         department:
 *           type: object
 *           description: Department information, campus, school, and active head assignments.
 *           properties:
 *             id:
 *               type: string
 *               example: cmdepartment123
 *             code:
 *               type: string
 *               example: CS
 *             name:
 *               type: string
 *               example: Computer Science
 *             isActive:
 *               type: boolean
 *               example: true
 *             campus:
 *               $ref: '#/components/schemas/DepartmentReportCampus'
 *             school:
 *               $ref: '#/components/schemas/DepartmentReportSchool'
 *             headAssignments:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: cmheadassignment123
 *                   userId:
 *                     type: string
 *                     example: cmuser123
 *                   assignmentType:
 *                     type: string
 *                     example: PRIMARY
 *                   status:
 *                     type: string
 *                     example: ACTIVE
 *                   startDate:
 *                     type: string
 *                     format: date-time
 *                   endDate:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *                   user:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: cmuser123
 *                       name:
 *                         type: string
 *                         example: Abebe Kebede
 *                       email:
 *                         type: string
 *                         example: abebe@example.com
 *         selectionPeriod:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *               example: cmperiod123
 *             name:
 *               type: string
 *               example: 2026 Regular Selection
 *             type:
 *               type: string
 *               example: REGULAR
 *             status:
 *               type: string
 *               example: CLOSED
 *         publishedVersion:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *               example: cmversion123
 *             versionNumber:
 *               type: integer
 *               example: 1
 *             selectionPeriodId:
 *               type: string
 *               example: cmperiod123
 *             status:
 *               type: string
 *               example: PUBLISHED
 *             approvedAt:
 *               type: string
 *               format: date-time
 *         capacity:
 *           type: object
 *           nullable: true
 *           properties:
 *             configuration:
 *               type: object
 *               nullable: true
 *             approvedCapacity:
 *               type: integer
 *               nullable: true
 *               example: 50
 *             allocatedStudents:
 *               type: integer
 *               example: 45
 *             remainingCapacity:
 *               type: integer
 *               nullable: true
 *               example: 5
 *             occupancyRate:
 *               type: number
 *               nullable: true
 *               example: 90
 *         allocationSummary:
 *           type: object
 *           nullable: true
 *           properties:
 *             totalAllocations:
 *               type: integer
 *               example: 45
 *             allocatedStudents:
 *               type: integer
 *               example: 45
 *
 * paths:
 *   /api/department-reports/summary:
 *     get:
 *       summary: Get department summary report
 *       description: Returns total, active, and inactive departments, campuses, and schools.
 *       tags:
 *         - Department Reports
 *       security:
 *         - bearerAuth: []
 *       responses:
 *         '200':
 *           description: Department summary report retrieved successfully.
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   success:
 *                     type: boolean
 *                     example: true
 *                   message:
 *                     type: string
 *                     example: Department summary report retrieved successfully.
 *                   data:
 *                     $ref: '#/components/schemas/DepartmentReportSummary'
 *               example:
 *                 success: true
 *                 message: Department summary report retrieved successfully.
 *                 data:
 *                   totalDepartments: 20
 *                   activeDepartments: 18
 *                   inactiveDepartments: 2
 *                   totalCampuses: 3
 *                   activeCampuses: 3
 *                   totalSchools: 6
 *                   activeSchools: 5
 *         '401':
 *           description: Authentication required.
 *         '403':
 *           description: Insufficient permissions.
 *         '500':
 *           description: Internal server error.
 *
 *   /api/department-reports/allocation/{selectionPeriodId}:
 *     get:
 *       summary: Get department allocation report
 *       description: Returns allocation counts for each department using the latest published final allocation version for the selection period.
 *       tags:
 *         - Department Reports
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: selectionPeriodId
 *           required: true
 *           schema:
 *             type: string
 *           example: cmperiod123
 *       responses:
 *         '200':
 *           description: Department allocation report retrieved successfully.
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: Department allocation report retrieved successfully.
 *                 data:
 *                   selectionPeriod:
 *                     id: cmperiod123
 *                     name: 2026 Regular Selection
 *                     type: REGULAR
 *                     status: CLOSED
 *                   publishedVersion:
 *                     id: cmversion123
 *                     versionNumber: 1
 *                     selectionPeriodId: cmperiod123
 *                     status: PUBLISHED
 *                     approvedAt: "2026-12-20T10:00:00.000Z"
 *                   report:
 *                     totalAllocations: 100
 *                     totalAllocated: 90
 *                     totalUnallocated: 10
 *                     allocationRate: 90
 *                     statusCounts:
 *                       ALLOCATED: 90
 *                       UNALLOCATED: 10
 *                     departments:
 *                       - id: cmdepartment123
 *                         code: CS
 *                         name: Computer Science
 *                         isActive: true
 *                         campus:
 *                           id: cmcampus123
 *                           code: MAIN
 *                           name: Main Campus
 *                         school:
 *                           id: cmschool123
 *                           code: SCS
 *                           name: School of Computing Sciences
 *                         allocatedStudents: 45
 *         '400':
 *           description: Invalid selection period ID.
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/DepartmentReportError'
 *         '404':
 *           description: Selection period not found.
 *         '401':
 *           description: Authentication required.
 *         '403':
 *           description: Insufficient permissions.
 *         '500':
 *           description: Internal server error.
 *
 *   /api/department-reports/capacity/{selectionPeriodId}:
 *     get:
 *       summary: Get department capacity report
 *       description: Returns approved capacity, allocated students, remaining capacity, and occupancy rate for each department in the selected period.
 *       tags:
 *         - Department Reports
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: selectionPeriodId
 *           required: true
 *           schema:
 *             type: string
 *           example: cmperiod123
 *       responses:
 *         '200':
 *           description: Department capacity report retrieved successfully.
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: Department capacity report retrieved successfully.
 *                 data:
 *                   selectionPeriod:
 *                     id: cmperiod123
 *                     name: 2026 Regular Selection
 *                     type: REGULAR
 *                     status: CLOSED
 *                   publishedVersion:
 *                     id: cmversion123
 *                     versionNumber: 1
 *                     selectionPeriodId: cmperiod123
 *                     status: PUBLISHED
 *                     approvedAt: "2026-12-20T10:00:00.000Z"
 *                   summary:
 *                     totalDepartments: 20
 *                     departmentsWithApprovedCapacity: 18
 *                     totalApprovedCapacity: 1000
 *                     totalAllocated: 900
 *                     totalRemainingCapacity: 100
 *                     overallOccupancyRate: 90
 *                   departments:
 *                     - id: cmdepartment123
 *                       code: CS
 *                       name: Computer Science
 *                       isActive: true
 *                       campus:
 *                         id: cmcampus123
 *                         code: MAIN
 *                         name: Main Campus
 *                       school:
 *                         id: cmschool123
 *                         code: SCS
 *                         name: School of Computing Sciences
 *                       configuration:
 *                         id: cmconfig123
 *                         proposedCapacity: 60
 *                         approvedCapacity: 50
 *                         femaleQuotaPercentage: 30
 *                         status: APPROVED
 *                       approvedCapacity: 50
 *                       allocatedStudents: 45
 *                       remainingCapacity: 5
 *                       occupancyRate: 90
 *         '400':
 *           description: Invalid selection period ID.
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/DepartmentReportError'
 *         '404':
 *           description: Selection period not found.
 *         '401':
 *           description: Authentication required.
 *         '403':
 *           description: Insufficient permissions.
 *         '500':
 *           description: Internal server error.
 *
 *   /api/department-reports/department/{departmentId}:
 *     get:
 *       summary: Get individual department detail report
 *       description: Returns department details, campus, school, and active department head assignments. Optionally includes selection-period capacity and published allocation statistics.
 *       tags:
 *         - Department Reports
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: departmentId
 *           required: true
 *           schema:
 *             type: string
 *           example: cmdepartment123
 *         - in: query
 *           name: selectionPeriodId
 *           required: false
 *           schema:
 *             type: string
 *           example: cmperiod123
 *           description: Optional selection period for capacity and allocation statistics.
 *       responses:
 *         '200':
 *           description: Department detail report retrieved successfully.
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: Department detail report retrieved successfully.
 *                 data:
 *                   department:
 *                     id: cmdepartment123
 *                     code: CS
 *                     name: Computer Science
 *                     isActive: true
 *                     campus:
 *                       id: cmcampus123
 *                       code: MAIN
 *                       name: Main Campus
 *                       location: Nekemte
 *                     school:
 *                       id: cmschool123
 *                       code: SCS
 *                       name: School of Computing Sciences
 *                     headAssignments:
 *                       - id: cmheadassignment123
 *                         userId: cmuser123
 *                         assignmentType: PRIMARY
 *                         status: ACTIVE
 *                         startDate: "2026-01-01T00:00:00.000Z"
 *                         endDate: null
 *                         user:
 *                           id: cmuser123
 *                           name: Abebe Kebede
 *                           email: abebe@example.com
 *                   selectionPeriod:
 *                     id: cmperiod123
 *                     name: 2026 Regular Selection
 *                     type: REGULAR
 *                     status: CLOSED
 *                   publishedVersion:
 *                     id: cmversion123
 *                     versionNumber: 1
 *                     selectionPeriodId: cmperiod123
 *                     status: PUBLISHED
 *                     approvedAt: "2026-12-20T10:00:00.000Z"
 *                   capacity:
 *                     configuration:
 *                       id: cmconfig123
 *                       proposedCapacity: 60
 *                       approvedCapacity: 50
 *                       femaleQuotaPercentage: 30
 *                       status: APPROVED
 *                     approvedCapacity: 50
 *                     allocatedStudents: 45
 *                     remainingCapacity: 5
 *                     occupancyRate: 90
 *                   allocationSummary:
 *                     totalAllocations: 45
 *                     allocatedStudents: 45
 *         '400':
 *           description: Invalid department ID or selection period ID.
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/DepartmentReportError'
 *         '404':
 *           description: Department or selection period not found.
 *         '401':
 *           description: Authentication required.
 *         '403':
 *           description: Insufficient permissions.
 *         '500':
 *           description: Internal server error.
 */
