
/**
 * @swagger
 * tags:
 *   name: Disability Verifications
 *   description: Manage student disability verification records
 *
 * components:
 *   schemas:
 *     DisabilityVerification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "cmxverification001"
 *         studentId:
 *           type: string
 *           example: "cmxstudent001"
 *         evidenceReference:
 *           type: string
 *           nullable: true
 *           example: "University registration record 2026"
 *         verifiedBy:
 *           type: string
 *           example: "cmxcoordinator001"
 *         verifiedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-22T08:30:00.000Z"
 *         remarks:
 *           type: string
 *           nullable: true
 *           example: "Verified using official university registration data."
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreateDisabilityVerification:
 *       type: object
 *       required:
 *         - studentId
 *       properties:
 *         studentId:
 *           type: string
 *           example: "cmxstudent001"
 *         evidenceReference:
 *           type: string
 *           nullable: true
 *           example: "University registration record 2026"
 *         remarks:
 *           type: string
 *           nullable: true
 *           example: "Verified using official university registration data."
 *
 *     UpdateDisabilityVerification:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         evidenceReference:
 *           type: string
 *           nullable: true
 *           example: "Updated university registration record"
 *         remarks:
 *           type: string
 *           nullable: true
 *           example: "Verification information updated."
 *
 *     DeleteDisabilityVerification:
 *       type: object
 *       properties:
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "Verification was recorded incorrectly."
 *
 *     DisabilityVerificationResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Student disability verification retrieved successfully."
 *         data:
 *           $ref: '#/components/schemas/DisabilityVerification'
 *
 *     DisabilityVerificationListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DisabilityVerification'
 *         pagination:
 *           type: object
 *           properties:
 *             total:
 *               type: integer
 *               example: 25
 *             page:
 *               type: integer
 *               example: 1
 *             limit:
 *               type: integer
 *               example: 10
 *             totalPages:
 *               type: integer
 *               example: 3
 *             hasNextPage:
 *               type: boolean
 *               example: true
 *             hasPreviousPage:
 *               type: boolean
 *               example: false
 *
 *     DisabilityVerificationError:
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
 *
 * /api/disability-verifications:
 *   post:
 *     summary: Create a student disability verification
 *     description: >
 *       Allows a coordinator to record a student's disability verification
 *       based on official university registration information or physical
 *       verification at the coordinator's office. The authenticated
 *       coordinator is automatically recorded as the verifier.
 *     tags: [Disability Verifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDisabilityVerification'
 *     responses:
 *       201:
 *         description: Verification created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisabilityVerificationResponse'
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisabilityVerificationError'
 *       403:
 *         description: Only coordinators can create verifications
 *       404:
 *         description: Student not found
 *       409:
 *         description: Student already has a verification record
 *
 *   get:
 *     summary: Get all student disability verifications
 *     description: >
 *       Returns paginated verification records with optional filtering
 *       by student, verifier, and verification date range.
 *     tags: [Disability Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of records per page
 *       - in: query
 *         name: studentId
 *         schema:
 *           type: string
 *         description: Filter by student ID
 *       - in: query
 *         name: verifiedBy
 *         schema:
 *           type: string
 *         description: Filter by coordinator ID
 *       - in: query
 *         name: verifiedFrom
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Verification start date
 *       - in: query
 *         name: verifiedTo
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Verification end date
 *     responses:
 *       200:
 *         description: Verification records retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisabilityVerificationListResponse'
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *
 * /api/disability-verifications/student/{studentId}:
 *   get:
 *     summary: Get a student's disability verification
 *     tags: [Disability Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student profile ID
 *     responses:
 *       200:
 *         description: Verification retrieved, or no verification exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisabilityVerificationResponse'
 *             examples:
 *               found:
 *                 value:
 *                   success: true
 *                   message: "Student disability verification retrieved successfully."
 *                   data:
 *                     id: "cmxverification001"
 *                     studentId: "cmxstudent001"
 *                     verifiedBy: "cmxcoordinator001"
 *                     verifiedAt: "2026-12-22T08:30:00.000Z"
 *               notFound:
 *                 value:
 *                   success: true
 *                   message: "No disability verification found for this student."
 *                   data: null
 *       400:
 *         description: Invalid student ID
 *       404:
 *         description: Student does not exist
 *       403:
 *         description: Insufficient permissions
 *
 * /api/disability-verifications/{id}:
 *   get:
 *     summary: Get disability verification by ID
 *     tags: [Disability Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification record ID
 *     responses:
 *       200:
 *         description: Verification retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisabilityVerificationResponse'
 *       400:
 *         description: Invalid verification ID
 *       404:
 *         description: Verification not found
 *       403:
 *         description: Insufficient permissions
 *
 *   patch:
 *     summary: Update disability verification
 *     description: >
 *       Allows a coordinator to update the evidence reference or remarks.
 *       The original verifier and verification date remain unchanged.
 *     tags: [Disability Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDisabilityVerification'
 *     responses:
 *       200:
 *         description: Verification updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisabilityVerificationResponse'
 *       400:
 *         description: Validation failed
 *       403:
 *         description: Only coordinators can update verifications
 *       404:
 *         description: Verification not found
 *
 *   delete:
 *     summary: Delete disability verification
 *     description: >
 *       Allows an administrator to delete an incorrect verification.
 *       The deletion is recorded in the audit log.
 *     tags: [Disability Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification record ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DeleteDisabilityVerification'
 *     responses:
 *       200:
 *         description: Verification deleted successfully
 *       400:
 *         description: Invalid request
 *       403:
 *         description: Only administrators can delete verifications
 *       404:
 *         description: Verification not found
 */
