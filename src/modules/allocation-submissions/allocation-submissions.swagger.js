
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
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-18T11:00:00.000Z"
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
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *                 example: allocationRunId
 *               message:
 *                 type: string
 *                 example: "Allocation run ID is required."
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
 *                     createdAt: "2026-12-18T10:00:00.000Z"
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
 *               example:
 *                 success: false
 *                 message: "Validation Failed."
 *                 errors:
 *                   - field: allocationRunId
 *                     message: "Allocation run ID is required."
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
 *   /api/allocation-submissions/allocation-runs/{allocationRunId}/submissions:
 *     get:
 *       summary: Get all submissions for an allocation run
 *       description: Retrieves the submission history for a particular allocation run.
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
 *       responses:
 *         "200":
 *           description: Allocation submissions retrieved successfully
 *           content:
 *             application/json:
 *               example:
 *                 success: true
 *                 message: "Allocation submissions retrieved successfully."
 *                 data:
 *                   allocationRun:
 *                     id: "cmallocation001"
 *                     runNumber: 1
 *                     status: COMPLETED
 *                   totalSubmissions: 2
 *                   submissions:
 *                     - id: "cmsubmission002"
 *                       submissionNumber: 2
 *                       status: APPROVED
 *                       submittedBy: "cmcoordinator001"
 *                       comment: "Updated allocation submitted."
 *                       createdAt: "2026-12-18T12:00:00.000Z"
 *                     - id: "cmsubmission001"
 *                       submissionNumber: 1
 *                       status: RETURNED
 *                       submittedBy: "cmcoordinator001"
 *                       comment: "Initial submission."
 *                       createdAt: "2026-12-18T10:00:00.000Z"
 *         "400":
 *           description: Invalid allocation run ID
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
 *       description: Retrieves a submission, its allocation run, submitter, reviews, and associated final allocation version if available.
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
 *                       createdAt: "2026-12-18T11:00:00.000Z"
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
 *                     createdAt: "2026-12-18T11:00:00.000Z"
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
 *                       - field: decision
 *                         message: "Decision must be APPROVED, RETURNED, or REJECTED."
 *                 missingComments:
 *                   value:
 *                     success: false
 *                     message: "Validation Failed."
 *                     errors:
 *                       - field: comments
 *                         message: "Comments are required for RETURNED or REJECTED decisions."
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
