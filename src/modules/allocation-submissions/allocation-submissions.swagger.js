
/**
 * @swagger
 * tags:
 *   name: Allocation Submissions
 *   description: Submit allocation runs for review and manage their review decisions
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     AllocationSubmission:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmsubmission001"
 *         allocationRunId:
 *           type: string
 *           example: "cmallocation001"
 *         submissionNumber:
 *           type: integer
 *           example: 1
 *         status:
 *           type: string
 *           enum: [SUBMITTED, UNDER_REVIEW, APPROVED, RETURNED, REJECTED]
 *           example: SUBMITTED
 *         submittedBy:
 *           type: string
 *           example: "cmuser001"
 *         submittedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T10:00:00.000Z"
 *         comment:
 *           type: string
 *           nullable: true
 *           example: "Allocation run submitted for final review."
 *         submittedResultsSnapshot:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               studentId:
 *                 type: string
 *                 example: "cmstudent001"
 *               universityStudentId:
 *                 type: string
 *                 example: "WU011"
 *               departmentId:
 *                 type: string
 *                 nullable: true
 *                 example: "cmdepartment001"
 *               departmentCode:
 *                 type: string
 *                 nullable: true
 *                 example: "CS"
 *               departmentName:
 *                 type: string
 *                 nullable: true
 *                 example: "Computer Science"
 *               preferenceRank:
 *                 type: integer
 *                 nullable: true
 *                 example: 1
 *               totalScore:
 *                 type: string
 *                 example: "87.50"
 *               status:
 *                 type: string
 *                 example: ALLOCATED
 *               allocationMethod:
 *                 type: string
 *                 nullable: true
 *                 example: PREFERENCE_BASED
 *               reason:
 *                 type: string
 *                 nullable: true
 *                 example: "Allocated to first preference."
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T10:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T10:00:00.000Z"
 *
 *     AllocationReview:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmreview001"
 *         submissionId:
 *           type: string
 *           example: "cmsubmission001"
 *         reviewerId:
 *           type: string
 *           example: "cmscientificdirector001"
 *         decision:
 *           type: string
 *           enum: [APPROVED, RETURNED, REJECTED]
 *           example: APPROVED
 *         comments:
 *           type: string
 *           nullable: true
 *           example: "The allocation results have been reviewed and approved."
 *         reviewedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T11:00:00.000Z"
 *
 *     AllocationSubmissionPagination:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *           example: 25
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 *         totalPages:
 *           type: integer
 *           example: 3
 *         hasNextPage:
 *           type: boolean
 *           example: true
 *         hasPreviousPage:
 *           type: boolean
 *           example: false
 *
 *     AllocationSubmissionError:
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
 *     AllocationSubmissionNotFound:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Allocation submission not found."
 *
 *     AllocationSubmissionConflict:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Allocation run must be completed before submission."
 *
 * paths:
 *
 *   /api/allocation-submissions/allocation-runs/{allocationRunId}/submit:
 *     post:
 *       summary: Submit an allocation run for review
 *       description: >
 *         Creates an allocation submission from a completed allocation run.
 *         The allocation results are stored as a snapshot so the submitted
 *         results remain available for review.
 *       tags:
 *         - Allocation Submissions
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: ID of the completed allocation run
 *       requestBody:
 *         required: false
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 comment:
 *                   type: string
 *                   nullable: true
 *                   maxLength: 1000
 *                   example: "Allocation run submitted for final review."
 *             example:
 *               comment: "Allocation run submitted for final review."
 *       responses:
 *         "201":
 *           description: Allocation run successfully submitted for review
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation run submitted for review successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     selectionPeriodId: "cmperiod001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                   submission:
 *                     id: "cmsubmission001"
 *                     allocationRunId: "cmallocation001"
 *                     submissionNumber: 1
 *                     status: SUBMITTED
 *                     submittedBy: "cmcoordinator001"
 *                     comment: "Allocation run submitted for final review."
 *                     submittedAt: "2026-12-18T10:00:00.000Z"
 *                   summary:
 *                     totalResults: 100
 *                     allocated: 90
 *                     unallocated: 10
 *         "400":
 *           description: Invalid input or allocation run cannot be submitted
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to submit allocation runs
 *         "404":
 *           description: Allocation run not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionNotFound"
 *         "409":
 *           description: Allocation run is not in a valid state for submission or already submitted
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionConflict"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-submissions:
 *     get:
 *       summary: Get all allocation submissions
 *       description: >
 *         Retrieves allocation submissions across all allocation runs.
 *         Supports filtering by selection period, status, department,
 *         submitter, student university ID, and submission number.
 *         Also supports keyword search, pagination, and sorting.
 *       tags:
 *         - Allocation Submissions
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: query
 *           name: selectionPeriodId
 *           required: false
 *           schema:
 *             type: string
 *           example: "cmperiod001"
 *           description: Filter by selection period
 *         - in: query
 *           name: status
 *           required: false
 *           schema:
 *             type: string
 *             enum: [SUBMITTED, UNDER_REVIEW, APPROVED, RETURNED, REJECTED]
 *           example: SUBMITTED
 *           description: Filter by submission status
 *         - in: query
 *           name: departmentId
 *           required: false
 *           schema:
 *             type: string
 *           example: "cmdepartment001"
 *           description: Filter submissions containing results for a department
 *         - in: query
 *           name: submittedBy
 *           required: false
 *           schema:
 *             type: string
 *           example: "cmcoordinator001"
 *           description: Filter by submitter user ID
 *         - in: query
 *           name: studentUniversityId
 *           required: false
 *           schema:
 *             type: string
 *           example: "WU011"
 *           description: Filter by student university ID
 *         - in: query
 *           name: submissionNumber
 *           required: false
 *           schema:
 *             type: integer
 *             minimum: 1
 *           example: 2
 *           description: Filter by submission number
 *         - in: query
 *           name: search
 *           required: false
 *           schema:
 *             type: string
 *           example: "WU011"
 *           description: Search by student university ID or submission comment
 *         - in: query
 *           name: page
 *           required: false
 *           schema:
 *             type: integer
 *             minimum: 1
 *             default: 1
 *           example: 1
 *           description: Page number
 *         - in: query
 *           name: limit
 *           required: false
 *           schema:
 *             type: integer
 *             minimum: 1
 *             maximum: 100
 *             default: 10
 *           example: 10
 *           description: Number of submissions per page
 *         - in: query
 *           name: sortBy
 *           required: false
 *           schema:
 *             type: string
 *             enum: [submittedAt, submissionNumber, createdAt, updatedAt]
 *             default: submittedAt
 *           example: submittedAt
 *           description: Field used to sort submissions
 *         - in: query
 *           name: sortOrder
 *           required: false
 *           schema:
 *             type: string
 *             enum: [asc, desc]
 *             default: desc
 *           example: desc
 *           description: Sorting direction
 *       responses:
 *         "200":
 *           description: Allocation submissions retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation submissions retrieved successfully."
 *                 data:
 *                   - id: "cmsubmission002"
 *                     allocationRunId: "cmallocation001"
 *                     submissionNumber: 2
 *                     status: APPROVED
 *                     submittedBy: "cmcoordinator001"
 *                     comment: "Updated allocation submitted."
 *                     submittedAt: "2026-12-18T12:00:00.000Z"
 *                     createdAt: "2026-12-18T12:00:00.000Z"
 *                     updatedAt: "2026-12-18T12:30:00.000Z"
 *                     allocationRun:
 *                       id: "cmallocation001"
 *                       runNumber: 1
 *                       status: COMPLETED
 *                     submitter:
 *                       id: "cmcoordinator001"
 *                       name: "Allocation Coordinator"
 *                       username: "coordinator01"
 *                     reviews:
 *                       - id: "cmreview001"
 *                         decision: APPROVED
 *                         comments: "Reviewed and approved."
 *                         reviewedAt: "2026-12-18T12:30:00.000Z"
 *                     finalAllocationVersion:
 *                       id: "cmfinalversion001"
 *                       versionNumber: 1
 *                       status: APPROVED
 *                 pagination:
 *                   total: 25
 *                   page: 1
 *                   limit: 10
 *                   totalPages: 3
 *                   hasNextPage: true
 *                   hasPreviousPage: false
 *         "400":
 *           description: Invalid query parameters
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view submissions
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-submissions/allocation-runs/{allocationRunId}/submissions:
 *     get:
 *       summary: Get submissions for a specific allocation run
 *       description: >
 *         Retrieves submissions belonging to a specific allocation run.
 *         Supports filtering by status, department, submitter,
 *         student university ID, and submission number.
 *         Also supports keyword search, pagination, and sorting.
 *       tags:
 *         - Allocation Submissions
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: allocationRunId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmallocation001"
 *           description: ID of the allocation run
 *         - in: query
 *           name: status
 *           required: false
 *           schema:
 *             type: string
 *             enum: [SUBMITTED, UNDER_REVIEW, APPROVED, RETURNED, REJECTED]
 *           example: SUBMITTED
 *         - in: query
 *           name: departmentId
 *           required: false
 *           schema:
 *             type: string
 *           example: "cmdepartment001"
 *         - in: query
 *           name: submittedBy
 *           required: false
 *           schema:
 *             type: string
 *           example: "cmcoordinator001"
 *         - in: query
 *           name: studentUniversityId
 *           required: false
 *           schema:
 *             type: string
 *           example: "WU011"
 *         - in: query
 *           name: submissionNumber
 *           required: false
 *           schema:
 *             type: integer
 *             minimum: 1
 *           example: 2
 *         - in: query
 *           name: search
 *           required: false
 *           schema:
 *             type: string
 *           example: "WU011"
 *         - in: query
 *           name: page
 *           required: false
 *           schema:
 *             type: integer
 *             minimum: 1
 *             default: 1
 *           example: 1
 *         - in: query
 *           name: limit
 *           required: false
 *           schema:
 *             type: integer
 *             minimum: 1
 *             maximum: 100
 *             default: 10
 *           example: 10
 *         - in: query
 *           name: sortBy
 *           required: false
 *           schema:
 *             type: string
 *             enum: [submittedAt, submissionNumber, createdAt, updatedAt]
 *             default: submittedAt
 *           example: submittedAt
 *         - in: query
 *           name: sortOrder
 *           required: false
 *           schema:
 *             type: string
 *             enum: [asc, desc]
 *             default: desc
 *           example: desc
 *       responses:
 *         "200":
 *           description: Allocation submissions retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation submissions retrieved successfully."
 *                 data:
 *                   - id: "cmsubmission002"
 *                     allocationRunId: "cmallocation001"
 *                     submissionNumber: 2
 *                     status: APPROVED
 *                     submittedBy: "cmcoordinator001"
 *                     comment: "Updated allocation submitted."
 *                     submittedAt: "2026-12-18T12:00:00.000Z"
 *                     createdAt: "2026-12-18T12:00:00.000Z"
 *                     updatedAt: "2026-12-18T12:30:00.000Z"
 *                     allocationRun:
 *                       id: "cmallocation001"
 *                       runNumber: 1
 *                       status: COMPLETED
 *                     submitter:
 *                       id: "cmcoordinator001"
 *                       name: "Allocation Coordinator"
 *                       username: "coordinator01"
 *                     reviews: []
 *                     finalAllocationVersion: null
 *                 pagination:
 *                   total: 2
 *                   page: 1
 *                   limit: 10
 *                   totalPages: 1
 *                   hasNextPage: false
 *                   hasPreviousPage: false
 *         "400":
 *           description: Invalid allocation run ID or query parameters
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view submissions
 *         "404":
 *           description: Allocation run not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-submissions/{submissionId}:
 *     get:
 *       summary: Get an allocation submission by ID
 *       description: >
 *         Retrieves a submission, its allocation run, submitter,
 *         reviews, and associated final allocation version if available.
 *       tags:
 *         - Allocation Submissions
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: submissionId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmsubmission001"
 *           description: ID of the allocation submission
 *       responses:
 *         "200":
 *           description: Allocation submission retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation submission retrieved successfully."
 *                 data:
 *                   id: "cmsubmission001"
 *                   allocationRunId: "cmallocation001"
 *                   submissionNumber: 1
 *                   status: APPROVED
 *                   submittedBy: "cmcoordinator001"
 *                   comment: "Allocation run submitted for review."
 *                   submittedResultsSnapshot:
 *                     - studentId: "cmstudent001"
 *                       universityStudentId: "WU011"
 *                       departmentId: "cmdepartment001"
 *                       departmentCode: "CS"
 *                       departmentName: "Computer Science"
 *                       preferenceRank: 1
 *                       totalScore: "87.50"
 *                       status: ALLOCATED
 *                       allocationMethod: PREFERENCE_BASED
 *                       reason: "Allocated to first preference."
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                   reviews:
 *                     - id: "cmreview001"
 *                       reviewerId: "cmscientificdirector001"
 *                       decision: APPROVED
 *                       comments: "Reviewed and approved."
 *                       reviewedAt: "2026-12-18T11:00:00.000Z"
 *                   finalAllocationVersion:
 *                     id: "cmfinalversion001"
 *                     versionNumber: 1
 *                     status: APPROVED
 *         "400":
 *           description: Invalid submission ID
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionError"
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to view submissions
 *         "404":
 *           description: Allocation submission not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionNotFound"
 *         "500":
 *           description: Internal server error
 *
 *   /api/allocation-submissions/{submissionId}/review:
 *     patch:
 *       summary: Review an allocation submission
 *       description: >
 *         Allows the Scientific Director to approve, return, or reject
 *         an allocation submission. Comments are required for RETURNED
 *         and REJECTED decisions.
 *       tags:
 *         - Allocation Submissions
 *       security:
 *         - bearerAuth: []
 *       parameters:
 *         - in: path
 *           name: submissionId
 *           required: true
 *           schema:
 *             type: string
 *           example: "cmsubmission001"
 *           description: ID of the allocation submission to review
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - decision
 *               properties:
 *                 decision:
 *                   type: string
 *                   enum: [APPROVED, RETURNED, REJECTED]
 *                   example: APPROVED
 *                 comments:
 *                   type: string
 *                   nullable: true
 *                   maxLength: 1000
 *                   example: "The allocation results have been reviewed and approved."
 *             examples:
 *               approve:
 *                 summary: Approve the submission
 *                 value:
 *                   decision: APPROVED
 *                   comments: "The allocation results have been reviewed and approved."
 *               return:
 *                 summary: Return the submission for correction
 *                 value:
 *                   decision: RETURNED
 *                   comments: "Please review the unallocated students and rerun allocation."
 *               reject:
 *                 summary: Reject the submission
 *                 value:
 *                   decision: REJECTED
 *                   comments: "The allocation does not comply with the approved scoring rules."
 *       responses:
 *         "200":
 *           description: Allocation submission reviewed successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation submission approved successfully."
 *                 data:
 *                   review:
 *                     id: "cmreview001"
 *                     submissionId: "cmsubmission001"
 *                     reviewerId: "cmscientificdirector001"
 *                     decision: APPROVED
 *                     comments: "The allocation results have been reviewed and approved."
 *                     reviewedAt: "2026-12-18T11:00:00.000Z"
 *                   submission:
 *                     id: "cmsubmission001"
 *                     allocationRunId: "cmallocation001"
 *                     submissionNumber: 1
 *                     status: APPROVED
 *                     submittedBy: "cmcoordinator001"
 *         "400":
 *           description: Invalid review input or submission is not reviewable
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionError"
 *               examples:
 *                 invalidDecision:
 *                   value:
 *                     success: false
 *                     message: "Validation Failed."
 *                     errors:
 *                       - "Invalid review decision. Allowed decisions are APPROVED, RETURNED, and REJECTED."
 *                 missingComments:
 *                   value:
 *                     success: false
 *                     message: "Validation Failed."
 *                     errors:
 *                       - "Comments are required when returning or rejecting a submission."
 *         "401":
 *           description: Authentication required
 *         "403":
 *           description: User does not have permission to review submissions
 *         "404":
 *           description: Allocation submission not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionNotFound"
 *         "409":
 *           description: Submission is already reviewed or cannot be reviewed in its current status
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: "#/components/schemas/AllocationSubmissionConflict"
 *         "500":
 *           description: Internal server error
 */
