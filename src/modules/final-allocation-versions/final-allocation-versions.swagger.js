
/**
 * @swagger
 * tags:
 *   name: Final Allocation Versions
 *   description: Manage approved, published, and withdrawn final student department allocations.
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     FinalAllocationVersion:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmxversion001"
 *         selectionPeriodId:
 *           type: string
 *           example: "cmxselection001"
 *         submissionId:
 *           type: string
 *           example: "cmxsubmission001"
 *         versionNumber:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           enum:
 *             - APPROVED
 *             - PUBLISHED
 *             - WITHDRAWN
 *             - SUPERSEDED
 *           example: APPROVED
 *         approvedBy:
 *           type: string
 *           example: "cmxuser001"
 *         approvedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T10:30:00.000Z"
 *
 *     FinalAllocation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmxallocation001"
 *         studentId:
 *           type: string
 *           example: "cmxstudent001"
 *         departmentId:
 *           type: string
 *           example: "cmxdepartment001"
 *         preferenceRank:
 *           type: integer
 *           example: 1
 *         totalScore:
 *           type: number
 *           example: 87.45
 *         status:
 *           type: string
 *           enum:
 *             - ALLOCATED
 *             - UNALLOCATED
 *           example: ALLOCATED
 *         allocationMethod:
 *           type: string
 *           example: PREFERENCE_BASED
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "Student allocated to first preference."
 *
 *     ValidationError:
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
 *             - A valid final allocation version ID is required.
 *
 *     NotFoundError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Final allocation version not found.
 *
 *     ConflictError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Only APPROVED final allocation versions can be published.
 *
 *     ServerError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Internal server error.
 */

/**
 * @swagger
 * /api/final-allocation-versions/submissions/{submissionId}/create-version:
 *   post:
 *     summary: Create a final allocation version from an approved submission
 *     description: |
 *       Creates a new final allocation version using an approved allocation
 *       submission and copies its submitted allocation snapshot into final
 *       allocation records.
 *
 *       The allocation submission must be APPROVED, its allocation run must
 *       be COMPLETED, and no final version may already exist for that submission.
 *       The approver ID is taken from the authenticated user.
 *     tags: [Final Allocation Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Allocation submission ID
 *         example: "cmxsubmission001"
 *     responses:
 *       201:
 *         description: Final allocation version created successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Final allocation version created successfully.
 *               data:
 *                 id: "cmxversion001"
 *                 selectionPeriodId: "cmxselection001"
 *                 submissionId: "cmxsubmission001"
 *                 versionNumber: 1
 *                 status: APPROVED
 *                 approvedBy: "cmxuser001"
 *                 allocations:
 *                   - id: "cmxallocation001"
 *                     studentId: "cmxstudent001"
 *                     departmentId: "cmxdepartment001"
 *                     preferenceRank: 1
 *                     totalScore: 87.45
 *                     status: ALLOCATED
 *                     allocationMethod: PREFERENCE_BASED
 *                     reason: "Student allocated to first preference."
 *                     student:
 *                       id: "cmxstudent001"
 *                       universityStudentId: "WU011"
 *                       gender: MALE
 *                     department:
 *                       id: "cmxdepartment001"
 *                       code: CS
 *                       name: Computer Science
 *       400:
 *         description: Invalid submission ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Allocation submission not found
 *       409:
 *         description: Submission is not approved, allocation run is incomplete, snapshot is invalid, or a final version already exists
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/final-allocation-versions/{versionId}:
 *   get:
 *     summary: Get a final allocation version by ID
 *     description: Retrieves a final version including its selection period, submission details, reviews, approver, allocations, and publication history.
 *     tags: [Final Allocation Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: versionId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmxversion001"
 *         description: Final allocation version ID
 *     responses:
 *       200:
 *         description: Final allocation version retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Final allocation version retrieved successfully.
 *               data:
 *                 finalVersion:
 *                   id: "cmxversion001"
 *                   selectionPeriodId: "cmxselection001"
 *                   submissionId: "cmxsubmission001"
 *                   versionNumber: 1
 *                   status: APPROVED
 *                   approvedBy: "cmxuser001"
 *                   selectionPeriod:
 *                     id: "cmxselection001"
 *                     academicYearId: "cmxyear001"
 *                     type: REGULAR
 *                     status: CLOSED
 *                   submission:
 *                     id: "cmxsubmission001"
 *                     status: APPROVED
 *                     reviews: []
 *                   approver:
 *                     id: "cmxuser001"
 *                   allocations:
 *                     - id: "cmxallocation001"
 *                       studentId: "cmxstudent001"
 *                       departmentId: "cmxdepartment001"
 *                       preferenceRank: 1
 *                       totalScore: 87.45
 *                       status: ALLOCATED
 *                       student:
 *                         id: "cmxstudent001"
 *                         universityStudentId: "WU011"
 *                         gender: MALE
 *                       department:
 *                         id: "cmxdepartment001"
 *                         code: CS
 *                         name: Computer Science
 *                   publicationEvents: []
 *                 summary:
 *                   totalStudents: 25
 *                   allocatedStudents: 22
 *                   unallocatedStudents: 3
 *       400:
 *         description: Invalid version ID
 *       404:
 *         description: Final allocation version not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/final-allocation-versions/selection-periods/{selectionPeriodId}:
 *   get:
 *     summary: Get final allocation versions by selection period
 *     description: Returns all final allocation versions for a selection period, ordered by version number descending. Optionally filter by status.
 *     tags: [Final Allocation Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmxselection001"
 *         description: Selection period ID
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum:
 *             - APPROVED
 *             - PUBLISHED
 *             - WITHDRAWN
 *             - SUPERSEDED
 *         example: PUBLISHED
 *         description: Optional status filter
 *     responses:
 *       200:
 *         description: Final allocation versions retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Final allocation versions retrieved successfully.
 *               data:
 *                 selectionPeriod:
 *                   id: "cmxselection001"
 *                   academicYearId: "cmxyear001"
 *                   type: REGULAR
 *                   status: CLOSED
 *                 totalVersions: 2
 *                 versions:
 *                   - id: "cmxversion002"
 *                     versionNumber: 2
 *                     status: PUBLISHED
 *                     submission:
 *                       id: "cmxsubmission002"
 *                       submissionNumber: 2
 *                       status: APPROVED
 *                       submittedAt: "2026-12-18T09:00:00.000Z"
 *                       submittedBy: "cmxuser001"
 *                       comment: "Revised final allocation"
 *                     approver:
 *                       id: "cmxuser002"
 *                     allocations:
 *                       - id: "cmxallocation002"
 *                         studentId: "cmxstudent001"
 *                         departmentId: "cmxdepartment001"
 *                         preferenceRank: 1
 *                         totalScore: 87.45
 *                         status: ALLOCATED
 *                         allocationMethod: PREFERENCE_BASED
 *                         reason: "Student allocated to first preference."
 *                     publicationEvents: []
 *                     summary:
 *                       totalStudents: 25
 *                       allocatedStudents: 22
 *                       unallocatedStudents: 3
 *       400:
 *         description: Invalid selection period ID or status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Selection period not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/final-allocation-versions/selection-periods/{selectionPeriodId}/summary:
 *   get:
 *     summary: Get final allocation summary for a selection period
 *     description: |
 *       Returns version statistics and allocation statistics.
 *       The currently published version is preferred; if none exists,
 *       the latest available version is used.
 *     tags: [Final Allocation Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmxselection001"
 *         description: Selection period ID
 *     responses:
 *       200:
 *         description: Final allocation summary retrieved successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Final allocation summary retrieved successfully.
 *               data:
 *                 selectionPeriod:
 *                   id: "cmxselection001"
 *                   academicYearId: "cmxyear001"
 *                   type: REGULAR
 *                   status: CLOSED
 *                 versionSummary:
 *                   totalVersions: 3
 *                   approvedVersions: 1
 *                   publishedVersions: 1
 *                   withdrawnVersions: 1
 *                   supersededVersions: 0
 *                 currentVersion:
 *                   id: "cmxversion002"
 *                   versionNumber: 2
 *                   status: PUBLISHED
 *                   approvedAt: "2026-12-18T10:30:00.000Z"
 *                 allocationSummary:
 *                   totalStudents: 25
 *                   allocatedStudents: 22
 *                   unallocatedStudents: 3
 *                   departmentCounts:
 *                     "cmxdepartment001": 10
 *                     "cmxdepartment002": 7
 *                     "cmxdepartment003": 5
 *       400:
 *         description: Invalid selection period ID
 *       404:
 *         description: Selection period not found
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/final-allocation-versions/{versionId}/publish:
 *   patch:
 *     summary: Publish an approved final allocation version
 *     description: |
 *       Publishes an approved final allocation version.
 *       A selection period cannot have more than one published version.
 *       The publisher ID is taken from the authenticated user.
 *     tags: [Final Allocation Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: versionId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmxversion001"
 *         description: Final allocation version ID
 *     responses:
 *       200:
 *         description: Final allocation published successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Final allocation published successfully.
 *               data:
 *                 message: Final allocation published successfully.
 *                 finalVersion:
 *                   id: "cmxversion001"
 *                   selectionPeriodId: "cmxselection001"
 *                   versionNumber: 1
 *                   status: PUBLISHED
 *                 publicationEvent:
 *                   id: "cmxevent001"
 *                   allocationVersionId: "cmxversion001"
 *                   performedBy: "cmxuser001"
 *                   eventType: PUBLISHED
 *       400:
 *         description: Invalid version ID
 *       404:
 *         description: Final allocation version not found
 *       409:
 *         description: Version is not approved, has no allocation records, or another version is already published
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /api/final-allocation-versions/{versionId}/withdraw:
 *   patch:
 *     summary: Withdraw a published final allocation version
 *     description: |
 *       Withdraws a currently published final allocation version
 *       and records a publication event with the withdrawal reason.
 *       The withdrawing user ID is taken from the authenticated user.
 *     tags: [Final Allocation Versions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: versionId
 *         required: true
 *         schema:
 *           type: string
 *         example: "cmxversion001"
 *         description: Final allocation version ID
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
 *                 minLength: 1
 *                 maxLength: 1000
 *                 example: "The published allocation requires correction due to an administrative error."
 *           example:
 *             reason: "The published allocation requires correction due to an administrative error."
 *     responses:
 *       200:
 *         description: Final allocation withdrawn successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Final allocation withdrawn successfully.
 *               data:
 *                 message: Final allocation withdrawn successfully.
 *                 finalVersion:
 *                   id: "cmxversion001"
 *                   selectionPeriodId: "cmxselection001"
 *                   versionNumber: 1
 *                   status: WITHDRAWN
 *                 publicationEvent:
 *                   id: "cmxevent002"
 *                   allocationVersionId: "cmxversion001"
 *                   performedBy: "cmxuser001"
 *                   eventType: WITHDRAWN
 *                   reason: "The published allocation requires correction due to an administrative error."
 *       400:
 *         description: Invalid version ID or withdrawal reason
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Final allocation version not found
 *       409:
 *         description: Version is not currently published
 *       500:
 *         description: Internal server error
 */
