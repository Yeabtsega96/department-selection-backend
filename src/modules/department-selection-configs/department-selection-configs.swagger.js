/**
 * @swagger
 * tags:
 *   name: Department Selection Configurations
 *   description: Manage department selection capacities, quotas, eligibility requirements, approvals, and revision history.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     EligibilityRequirementInput:
 *       type: object
 *       required:
 *         - requirementGroup
 *         - qualificationType
 *         - matchingRule
 *       properties:
 *         requirementGroup:
 *           type: string
 *           example: HEALTH_SCIENCE
 *         qualificationType:
 *           type: string
 *           enum: [DIPLOMA, LEVEL_IV, OTHER]
 *           example: DIPLOMA
 *         fieldOfStudy:
 *           type: string
 *           nullable: true
 *           example: Nursing
 *         matchingRule:
 *           type: string
 *           enum: [EXACT, RELATED, ANY]
 *           example: RELATED
 *         isMandatory:
 *           type: boolean
 *           default: true
 *           example: true
 *         description:
 *           type: string
 *           nullable: true
 *           example: Applicant must have a relevant diploma.
 *
 *     EligibilityRequirementItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: cm8req001
 *         configId:
 *           type: string
 *           example: cm8abc123config
 *         requirementGroup:
 *           type: string
 *           example: HEALTH_SCIENCE
 *         qualificationType:
 *           type: string
 *           enum: [DIPLOMA, LEVEL_IV, OTHER]
 *           example: DIPLOMA
 *         fieldOfStudy:
 *           type: string
 *           nullable: true
 *           example: Nursing
 *         matchingRule:
 *           type: string
 *           enum: [EXACT, RELATED, ANY]
 *           example: RELATED
 *         isMandatory:
 *           type: boolean
 *           example: true
 *         description:
 *           type: string
 *           nullable: true
 *           example: Applicant must have a relevant diploma.
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-15T10:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-15T10:00:00.000Z"
 *
 *     DepartmentSelectionConfigItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: cm8abc123config
 *         selectionPeriodId:
 *           type: string
 *           example: cm8period123
 *         departmentId:
 *           type: string
 *           example: cm8xyz123dept
 *         proposedCapacity:
 *           type: integer
 *           example: 100
 *         approvedCapacity:
 *           type: integer
 *           nullable: true
 *           example: 100
 *         femaleQuotaPercentage:
 *           type: string
 *           example: "30.00"
 *         status:
 *           type: string
 *           enum: [DRAFT, PENDING_APPROVAL, APPROVED, REJECTED]
 *           example: DRAFT
 *         proposedBy:
 *           type: string
 *           example: 2b82d09d-449f-45e8-b1da-8c8538c2c172
 *         approvedBy:
 *           type: string
 *           nullable: true
 *           example: null
 *         approvedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-15T10:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-12-15T10:00:00.000Z"
 *         eligibilityRequirements:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EligibilityRequirementItem'
 *
 *     DepartmentSelectionConfigCreate:
 *       type: object
 *       required:
 *         - selectionPeriodId
 *         - departmentId
 *         - proposedCapacity
 *       properties:
 *         selectionPeriodId:
 *           type: string
 *           example: cm8period123
 *         departmentId:
 *           type: string
 *           example: cm8xyz123dept
 *         proposedCapacity:
 *           type: integer
 *           minimum: 1
 *           example: 100
 *         femaleQuotaPercentage:
 *           type: number
 *           minimum: 0
 *           maximum: 100
 *           default: 0
 *           example: 30
 *         requirements:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EligibilityRequirementInput'
 *
 *     DepartmentSelectionConfigSingleResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Department selection configuration created successfully.
 *         data:
 *           $ref: '#/components/schemas/DepartmentSelectionConfigItem'
 *
 *     ApiError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Validation failed.
 *         errors:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /api/department-selection-configs:
 *   post:
 *     summary: Create department selection configuration
 *     description: Creates a proposed capacity, female quota, and optional eligibility requirements for a department in a selection period. Allowed roles are DEPARTMENT_HEAD and DEAN.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DepartmentSelectionConfigCreate'
 *     responses:
 *       201:
 *         description: Configuration created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentSelectionConfigSingleResponse'
 *             example:
 *               success: true
 *               message: Department selection configuration created successfully.
 *               data:
 *                 id: "cm8abc123config"
 *                 selectionPeriodId: "cm8period123"
 *                 departmentId: "cm8xyz123dept"
 *                 proposedCapacity: 100
 *                 approvedCapacity: null
 *                 femaleQuotaPercentage: "30.00"
 *                 status: "DRAFT"
 *                 proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                 approvedBy: null
 *                 approvedAt: null
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-15T10:00:00.000Z"
 *                 eligibilityRequirements:
 *                   - id: "cm8req001"
 *                     configId: "cm8abc123config"
 *                     requirementGroup: "HEALTH_SCIENCE"
 *                     qualificationType: "DIPLOMA"
 *                     fieldOfStudy: "Nursing"
 *                     matchingRule: "RELATED"
 *                     isMandatory: true
 *                     description: "Applicant must have a relevant diploma."
 *       400:
 *         description: Invalid request data or invalid department/period.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Validation failed.
 *               errors:
 *                 - "proposedCapacity must be a positive integer."
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Insufficient permissions.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       409:
 *         description: Configuration already exists for this department and selection period.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Configuration already exists for this department and selection period.
 */

/**
 * @swagger
 * /api/department-selection-configs:
 *   get:
 *     summary: Get all department selection configurations
 *     description: Retrieves a paginated and filterable list of department selection configurations across departments. Allowed roles are ADMIN, COORDINATOR, DEAN, and SCIENTIFIC_DIRECTOR.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter configurations by selection period ID.
 *         example: cm8period123
 *       - in: query
 *         name: departmentId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter configurations by department ID.
 *         example: cm8xyz123dept
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [DRAFT, PENDING_APPROVAL, APPROVED, REJECTED]
 *         description: Filter configurations by approval status.
 *         example: PENDING_APPROVAL
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination.
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page (1-100).
 *         example: 10
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, proposedCapacity, approvedCapacity, status]
 *           default: createdAt
 *         description: Field to sort results by.
 *         example: createdAt
 *       - in: query
 *         name: sortOrder
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort direction (`asc` or `desc`).
 *         example: desc
 *     responses:
 *       200:
 *         description: Configurations retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Department selection configurations retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/DepartmentSelectionConfigItem'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 1
 *             example:
 *               success: true
 *               message: Department selection configurations retrieved successfully.
 *               data:
 *                 - id: "cm8abc123config"
 *                   selectionPeriodId: "cm8period123"
 *                   departmentId: "cm8xyz123dept"
 *                   proposedCapacity: 120
 *                   approvedCapacity: 110
 *                   femaleQuotaPercentage: "30.00"
 *                   status: "APPROVED"
 *                   proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                   approvedBy: "9f14a21c-112b-49c3-8e1a-5d72b19a0011"
 *                   approvedAt: "2026-12-16T08:30:00.000Z"
 *                   createdAt: "2026-12-15T10:00:00.000Z"
 *                   updatedAt: "2026-12-16T08:30:00.000Z"
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 1
 *                 totalPages: 1
 *       400:
 *         description: Invalid query parameters.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Validation failed.
 *               errors:
 *                 - "limit must be an integer between 1 and 100."
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Insufficient permissions.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 */

/**
 * @swagger
 * /api/department-selection-configs/my:
 *   get:
 *     summary: Get My Department Selection Configurations
 *     description: |
 *       Retrieves all department selection configurations associated with
 *       the authenticated department head's active department assignment, ordered by newest first.
 *       Supports optional filtering by `selectionPeriodId` and approval `status`.
 *       Only users with the DEPARTMENT_HEAD role can access this endpoint.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: selectionPeriodId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional ID of the selection period to filter configurations.
 *         example: "cm8period123"
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [DRAFT, PENDING_APPROVAL, APPROVED, REJECTED]
 *         description: Optional approval status to filter configurations.
 *         example: "APPROVED"
 *     responses:
 *       200:
 *         description: Department selection configurations retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Department selection configurations retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/DepartmentSelectionConfigItem'
 *             example:
 *               success: true
 *               message: Department selection configurations retrieved successfully.
 *               data:
 *                 - id: "cm8abc123config"
 *                   selectionPeriodId: "cm8period123"
 *                   departmentId: "cm8xyz123dept"
 *                   proposedCapacity: 120
 *                   approvedCapacity: 110
 *                   femaleQuotaPercentage: "30.00"
 *                   status: "APPROVED"
 *                   proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                   approvedBy: "9f14a21c-112b-49c3-8e1a-5d72b19a0011"
 *                   approvedAt: "2026-12-16T08:30:00.000Z"
 *                   createdAt: "2026-12-15T10:00:00.000Z"
 *                   updatedAt: "2026-12-16T08:30:00.000Z"
 *       400:
 *         description: Bad Request. Invalid or disallowed query parameters.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Validation failed.
 *               errors:
 *                 - "status must be one of: DRAFT, PENDING_APPROVAL, APPROVED, REJECTED."
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Forbidden. Only department heads can access this endpoint.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Only DEPARTMENT_HEAD can access this route.
 *       404:
 *         description: Active department assignment not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: You don't have an active department assignment.
 */


/**
 * @swagger
 * /api/department-selection-configs/{id}/submit:
 *   patch:
 *     summary: Submit configuration for approval
 *     description: Transitions a DRAFT or REJECTED configuration to PENDING_APPROVAL for Dean review. Only users with the DEPARTMENT_HEAD role can submit.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *     responses:
 *       200:
 *         description: Configuration submitted for approval.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentSelectionConfigSingleResponse'
 *             example:
 *               success: true
 *               message: Department selection configuration submitted for approval.
 *               data:
 *                 id: "cm8abc123config"
 *                 selectionPeriodId: "cm8period123"
 *                 departmentId: "cm8xyz123dept"
 *                 proposedCapacity: 120
 *                 approvedCapacity: null
 *                 femaleQuotaPercentage: "35.00"
 *                 status: "PENDING_APPROVAL"
 *                 proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                 approvedBy: null
 *                 approvedAt: null
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-16T09:30:00.000Z"
 *                 eligibilityRequirements: []
 *       400:
 *         description: Configuration cannot be submitted in its current state.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Configuration cannot be submitted in its current state.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Insufficient permissions.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       404:
 *         description: Configuration not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Department selection configuration not found.
 */

/**
 * @swagger
 * /api/department-selection-configs/{id}/approve:
 *   patch:
 *     summary: Approve department selection configuration
 *     description: Approves a submitted configuration and sets the final approved capacity. Allowed roles are DEAN and SCIENTIFIC_DIRECTOR.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApproveDepartmentSelectionConfig'
 *     responses:
 *       200:
 *         description: Configuration approved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentSelectionConfigSingleResponse'
 *             example:
 *               success: true
 *               message: Department selection configuration approved successfully.
 *               data:
 *                 id: "cm8abc123config"
 *                 selectionPeriodId: "cm8period123"
 *                 departmentId: "cm8xyz123dept"
 *                 proposedCapacity: 120
 *                 approvedCapacity: 100
 *                 femaleQuotaPercentage: "35.00"
 *                 status: "APPROVED"
 *                 proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                 approvedBy: "9f14a21c-112b-49c3-8e1a-5d72b19a0011"
 *                 approvedAt: "2026-12-16T10:00:00.000Z"
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-16T10:00:00.000Z"
 *                 eligibilityRequirements: []
 *       400:
 *         description: Invalid capacity or configuration is not awaiting approval.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Only configurations awaiting approval can be approved.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Dean is not assigned to the department's school.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Dean is not assigned to the department's school.
 *       404:
 *         description: Configuration not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Department selection configuration not found.
 */
/**
 * @swagger
 * /api/department-selection-configs/{id}/reject:
 *   patch:
 *     summary: Reject department selection configuration
 *     description: Rejects a submitted configuration with a required reason so the department head can revise and resubmit. Allowed roles are DEAN and SCIENTIFIC_DIRECTOR.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RejectDepartmentSelectionConfig'
 *     responses:
 *       200:
 *         description: Configuration rejected successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentSelectionConfigSingleResponse'
 *             example:
 *               success: true
 *               message: Department selection configuration rejected successfully.
 *               data:
 *                 id: "cm8abc123config"
 *                 selectionPeriodId: "cm8period123"
 *                 departmentId: "cm8xyz123dept"
 *                 proposedCapacity: 120
 *                 approvedCapacity: null
 *                 femaleQuotaPercentage: "35.00"
 *                 status: "REJECTED"
 *                 proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                 approvedBy: null
 *                 approvedAt: null
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-16T10:05:00.000Z"
 *                 eligibilityRequirements: []
 *       400:
 *         description: Rejection reason is invalid or configuration is not awaiting approval.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Rejection reason is required.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Access denied.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       404:
 *         description: Configuration not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Department selection configuration not found.
 */

/**
 * @swagger
 * /api/department-selection-configs/{id}/requirements:
 *   post:
 *     summary: Add eligibility requirements
 *     description: Adds one or more eligibility requirements to an editable department selection configuration. Allowed roles are DEPARTMENT_HEAD and DEAN.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - requirements
 *             properties:
 *               requirements:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   $ref: '#/components/schemas/EligibilityRequirementInput'
 *     responses:
 *       200:
 *         description: Eligibility requirements added successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DepartmentSelectionConfigSingleResponse'
 *             example:
 *               success: true
 *               message: Eligibility requirements added successfully.
 *               data:
 *                 id: "cm8abc123config"
 *                 selectionPeriodId: "cm8period123"
 *                 departmentId: "cm8xyz123dept"
 *                 proposedCapacity: 120
 *                 approvedCapacity: null
 *                 femaleQuotaPercentage: "35.00"
 *                 status: "DRAFT"
 *                 proposedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                 approvedBy: null
 *                 approvedAt: null
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-16T10:10:00.000Z"
 *                 eligibilityRequirements:
 *                   - id: "cm8req001"
 *                     configId: "cm8abc123config"
 *                     requirementGroup: "HEALTH_SCIENCE"
 *                     qualificationType: "DIPLOMA"
 *                     fieldOfStudy: "Nursing"
 *                     matchingRule: "RELATED"
 *                     isMandatory: true
 *                     description: "Applicant must have a relevant diploma."
 *       400:
 *         description: Invalid requirements or configuration is not editable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Validation failed.
 *               errors:
 *                 - "requirements must be a non-empty array."
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Insufficient permissions.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       404:
 *         description: Configuration not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Department selection configuration not found.
 */

/**
 * @swagger
 * /api/department-selection-configs/{id}/requirements/{requirementId}:
 *   patch:
 *     summary: Update eligibility requirement
 *     description: Updates an existing eligibility requirement on an editable configuration. Allowed roles are DEPARTMENT_HEAD and DEAN.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *       - in: path
 *         name: requirementId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the eligibility requirement.
 *         example: cm8req001
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EligibilityRequirementUpdateInput'
 *     responses:
 *       200:
 *         description: Eligibility requirement updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Eligibility requirement updated successfully.
 *                 data:
 *                   $ref: '#/components/schemas/EligibilityRequirementItem'
 *             example:
 *               success: true
 *               message: Eligibility requirement updated successfully.
 *               data:
 *                 id: "cm8req001"
 *                 configId: "cm8abc123config"
 *                 requirementGroup: "HEALTH_SCIENCE"
 *                 qualificationType: "LEVEL_IV"
 *                 fieldOfStudy: "Clinical Nursing"
 *                 matchingRule: "EXACT"
 *                 isMandatory: true
 *                 description: "Updated qualification requirement."
 *                 createdAt: "2026-12-15T10:00:00.000Z"
 *                 updatedAt: "2026-12-16T10:15:00.000Z"
 *       400:
 *         description: Invalid requirement data or configuration is not editable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *             example:
 *               success: false
 *               message: Configuration cannot be edited in its current status.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Insufficient permissions.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       404:
 *         description: Configuration or requirement not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Eligibility requirement not found.
 */

/**
 * @swagger
 * /api/department-selection-configs//:id/requirements/:requirementId:
 *   delete:
 *     summary: Delete eligibility requirement
 *     description: Deletes an eligibility requirement from an editable configuration. Allowed roles are DEAN and DEPARTMENT_HEAD.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *       - in: path
 *         name: requirementId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the eligibility requirement.
 *         example: cm8req001
 *     responses:
 *       200:
 *         description: Eligibility requirement deleted successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Eligibility requirement deleted successfully.
 *       400:
 *         description: Configuration is not editable in its current status.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Configuration cannot be edited in its current status.
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Insufficient permissions.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       404:
 *         description: Configuration or requirement not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Eligibility requirement not found.
 *
 */

/**
 * @swagger
 * /api/department-selection-configs/{id}/revisions:
 *   get:
 *     summary: Get configuration revision history
 *     description: Retrieves the audit and revision history for a department selection configuration. Allowed roles are ADMIN, COORDINATOR, DEAN, and SCIENTIFIC_DIRECTOR.
 *     tags: [Department Selection Configurations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique ID of the department selection configuration.
 *         example: cm8abc123config
 *     responses:
 *       200:
 *         description: Revision history retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Department selection configuration revisions retrieved successfully.
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: cm8rev001
 *                       configId:
 *                         type: string
 *                         example: cm8abc123config
 *                       action:
 *                         type: string
 *                         example: UPDATED
 *                       previousValues:
 *                         type: object
 *                         properties:
 *                           proposedCapacity:
 *                             type: integer
 *                             example: 100
 *                           femaleQuotaPercentage:
 *                             type: string
 *                             example: "30.00"
 *                       newValues:
 *                         type: object
 *                         properties:
 *                           proposedCapacity:
 *                             type: integer
 *                             example: 120
 *                           femaleQuotaPercentage:
 *                             type: string
 *                             example: "35.00"
 *                       reason:
 *                         type: string
 *                         nullable: true
 *                         example: Updated capacity based on available laboratory resources.
 *                       changedBy:
 *                         type: string
 *                         example: 2b82d09d-449f-45e8-b1da-8c8538c2c172
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2026-12-16T09:15:00.000Z"
 *             example:
 *               success: true
 *               message: Department selection configuration revisions retrieved successfully.
 *               data:
 *                 - id: "cm8rev001"
 *                   configId: "cm8abc123config"
 *                   action: "UPDATED"
 *                   previousValues:
 *                     proposedCapacity: 100
 *                     femaleQuotaPercentage: "30.00"
 *                   newValues:
 *                     proposedCapacity: 120
 *                     femaleQuotaPercentage: "35.00"
 *                   reason: "Updated capacity based on available laboratory resources."
 *                   changedBy: "2b82d09d-449f-45e8-b1da-8c8538c2c172"
 *                   createdAt: "2026-12-16T09:15:00.000Z"
 *       401:
 *         description: Unauthorized. Authentication is required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Unauthorized.
 *       403:
 *         description: Access denied.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Access denied.
 *       404:
 *         description: Configuration not found.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Department selection configuration not found.
 */
