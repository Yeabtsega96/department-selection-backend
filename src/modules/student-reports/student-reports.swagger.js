
/**
 * @swagger
 * tags:
 *   name: Student Reports
 *   description: Administrative reports and student academic, preference, and allocation records
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     StudentReportResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Student report retrieved successfully.
 *         data:
 *           type: object
 *           description: Report data returned by the requested endpoint.
 *           additionalProperties: true
 *
 *     StudentReportValidationError:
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
 *     StudentReportError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Student not found.
 */

/**
 * @swagger
 * /api/student-reports/summary:
 *   get:
 *     summary: Get student summary report
 *     description: Retrieves overall student statistics, academic record counts, preference record counts, allocation record counts, and verified disability statistics.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student summary report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *             example:
 *               success: true
 *               message: Student summary report retrieved successfully.
 *               data:
 *                 totalStudents: 500
 *                 activeStudents: 480
 *                 inactiveStudents: 20
 *                 studentsWithAcademicRecords: 450
 *                 totalAcademicRecords: 900
 *                 totalPreferenceRecords: 1200
 *                 totalFinalAllocationRecords: 500
 *                 studentsWithVerifiedDisability: 15
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User does not have permission to access student reports.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/student-reports/academic:
 *   get:
 *     summary: Get student academic report
 *     description: Retrieves semester GPA distribution and academic record statistics. Optionally filters by academic year.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: academicYearId
 *         required: false
 *         schema:
 *           type: string
 *         description: Academic year ID used to filter academic records.
 *     responses:
 *       200:
 *         description: Student academic report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *             example:
 *               success: true
 *               message: Student academic report retrieved successfully.
 *               data:
 *                 academicYearId: null
 *                 totalAcademicRecords: 900
 *                 studentsWithRecords: 450
 *                 averageSemesterGpa: 3.12
 *                 gpaDistribution:
 *                   - label: Below 2.00
 *                     min: 0
 *                     max: 2
 *                     count: 20
 *                   - label: 2.00 - 2.49
 *                     min: 2
 *                     max: 2.5
 *                     count: 80
 *                   - label: 2.50 - 2.99
 *                     min: 2.5
 *                     max: 3
 *                     count: 150
 *                   - label: 3.00 - 3.49
 *                     min: 3
 *                     max: 3.5
 *                     count: 300
 *                   - label: 3.50 - 4.00
 *                     min: 3.5
 *                     max: 4.01
 *                     count: 350
 *       400:
 *         description: Invalid academic year ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportValidationError'
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/student-reports/allocation/{selectionPeriodId}:
 *   get:
 *     summary: Get student allocation report
 *     description: Retrieves allocation totals and status distribution from the published final allocation version for the specified selection period.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID.
 *     responses:
 *       200:
 *         description: Student allocation report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *             example:
 *               success: true
 *               message: Student allocation report retrieved successfully.
 *               data:
 *                 selectionPeriod:
 *                   id: cmxkpzqdo0000y0uf3y7ok8kk
 *                   name: Regular Student Selection
 *                 publishedVersion:
 *                   id: cmxversion001
 *                   versionNumber: 1
 *                   status: PUBLISHED
 *                 report:
 *                   totalStudents: 500
 *                   allocatedStudents: 450
 *                   unallocatedStudents: 50
 *                   allocationRate: 90
 *                   byStatus:
 *                     ALLOCATED: 450
 *                     UNALLOCATED: 50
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
 * /api/student-reports/preferences/{selectionPeriodId}:
 *   get:
 *     summary: Get student preference report
 *     description: Retrieves preference submission statistics for a selection period.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID.
 *     responses:
 *       200:
 *         description: Student preference report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *             example:
 *               success: true
 *               message: Student preference report retrieved successfully.
 *               data:
 *                 selectionPeriod:
 *                   id: cmxkpzqdo0000y0uf3y7ok8kk
 *                   name: Regular Student Selection
 *                 report:
 *                   totalStudents: 500
 *                   studentsWithPreferences: 400
 *                   studentsWithoutPreferences: 100
 *                   totalPreferenceRecords: 1200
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
 * /api/student-reports/demographics:
 *   get:
 *     summary: Get student demographic report
 *     description: Retrieves student distribution by gender, region, student status, and developing region.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student demographic report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *             example:
 *               success: true
 *               message: Student demographic report retrieved successfully.
 *               data:
 *                 totalStudents: 500
 *                 byGender:
 *                   MALE: 300
 *                   FEMALE: 200
 *                 byRegion:
 *                   - regionId: cmxregion001
 *                     code: OR-WU-01
 *                     name: Oromia
 *                     totalStudents: 300
 *                   - regionId: cmxregion002
 *                     code: GA-03
 *                     name: Gambella
 *                     totalStudents: 200
 *                 byStudentStatus:
 *                   ACTIVE: 480
 *                   INACTIVE: 20
 *                 developingRegionStudents: 200
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/student-reports/disability:
 *   get:
 *     summary: Get student disability report
 *     description: Retrieves statistics for students with verified disability records and students without verified disability records.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student disability report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *             example:
 *               success: true
 *               message: Student disability report retrieved successfully.
 *               data:
 *                 totalStudents: 500
 *                 studentsWithVerifiedDisability: 15
 *                 studentsWithoutVerifiedDisability: 485
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/student-reports/student/{studentId}:
 *   get:
 *     summary: Get individual student report
 *     description: Retrieves a student's academic records, preferences, regional information, and final allocation history without exposing private disability evidence or account credentials.
 *     tags: [Student Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student profile ID.
 *     responses:
 *       200:
 *         description: Student detail report retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentReportResponse'
 *       400:
 *         description: Invalid student ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Insufficient permissions.
 *       404:
 *         description: Student not found.
 *       500:
 *         description: Internal server error.
 */
