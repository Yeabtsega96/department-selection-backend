
/**
 * @swagger
 * tags:
 *   name: Allocation Scoring Configurations
 *   description: Manage allocation scoring policies, preference scores, and additional-point rules.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AllocationPreferenceScoreInput:
 *       type: object
 *       required:
 *         - preferenceRank
 *         - points
 *       properties:
 *         preferenceRank:
 *           type: integer
 *           minimum: 1
 *           example: 1
 *         points:
 *           type: number
 *           minimum: 0
 *           maximum: 999.99
 *           example: 100
 *
 *     AllocationAdditionalPointRuleInput:
 *       type: object
 *       required:
 *         - category
 *         - points
 *       properties:
 *         category:
 *           type: string
 *           enum:
 *             - DISABILITY
 *             - FEMALE_AFFIRMATIVE_ACTION
 *             - DEVELOPING_REGION
 *             - ADDITIONAL_QUALIFICATION
 *             - OTHER
 *           example: FEMALE_AFFIRMATIVE_ACTION
 *         points:
 *           type: number
 *           minimum: 0
 *           maximum: 999.99
 *           example: 5
 *         isEnabled:
 *           type: boolean
 *           default: true
 *           example: true
 *         description:
 *           type: string
 *           nullable: true
 *           example: Additional points for eligible female students.
 *
 *     AllocationScoringConfig:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: clx123scoringconfig
 *         selectionPeriodId:
 *           type: string
 *           example: clx123selectionperiod
 *         gpaWeight:
 *           type: number
 *           example: 80
 *         preferenceWeight:
 *           type: number
 *           example: 20
 *         maxGpaValue:
 *           type: number
 *           example: 4
 *         preferenceScores:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AllocationPreferenceScoreInput'
 *         additionalRules:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AllocationAdditionalPointRuleInput'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     AllocationScoringSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Allocation scoring configuration retrieved successfully.
 *         data:
 *           $ref: '#/components/schemas/AllocationScoringConfig'
 *
 *     AllocationScoringErrorResponse:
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
 *           example:
 *             - GPA and preference weights must total 100.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs:
 *   post:
 *     summary: Create allocation scoring configuration
 *     description: >
 *       Creates the scoring configuration for a selection period.
 *       GPA and preference weights must total 100.
 *       Only SCIENTIFIC_DIRECTOR can perform this operation.
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - selectionPeriodId
 *             properties:
 *               selectionPeriodId:
 *                 type: string
 *                 example: clx123selectionperiod
 *               gpaWeight:
 *                 type: number
 *                 default: 80
 *                 example: 80
 *               preferenceWeight:
 *                 type: number
 *                 default: 20
 *                 example: 20
 *               maxGpaValue:
 *                 type: number
 *                 default: 4
 *                 example: 4
 *               preferenceScores:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/AllocationPreferenceScoreInput'
 *                 example:
 *                   - preferenceRank: 1
 *                     points: 100
 *                   - preferenceRank: 2
 *                     points: 70
 *                   - preferenceRank: 3
 *                     points: 40
 *               additionalRules:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/AllocationAdditionalPointRuleInput'
 *                 example:
 *                   - category: FEMALE_AFFIRMATIVE_ACTION
 *                     points: 5
 *                     isEnabled: true
 *                     description: Female affirmative action points
 *                   - category: DEVELOPING_REGION
 *                     points: 5
 *                     isEnabled: true
 *                     description: Developing region points
 *     responses:
 *       201:
 *         description: Configuration created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid request data or invalid scoring weights.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringErrorResponse'
 *       409:
 *         description: Configuration already exists or allocation is running.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs/selection-period/{selectionPeriodId}:
 *   get:
 *     summary: Get scoring configuration by selection period
 *     description: Retrieves the scoring configuration belonging to a selection period.
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - ADMIN
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: selectionPeriodId
 *         required: true
 *         schema:
 *           type: string
 *         description: Selection period ID.
 *     responses:
 *       200:
 *         description: Configuration retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid selection period ID.
 *       404:
 *         description: Configuration not found.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs/{configId}:
 *   get:
 *     summary: Get scoring configuration by ID
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *         description: Scoring configuration ID.
 *     responses:
 *       200:
 *         description: Configuration retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid configuration ID.
 *       404:
 *         description: Configuration not found.
 *       500:
 *         description: Internal server error.
 *
 *   patch:
 *     summary: Update main scoring configuration
 *     description: >
 *       Updates GPA weight, preference weight, or maximum GPA value.
 *       GPA and preference weights must total 100.
 *       Configuration cannot be changed while an allocation run is running.
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *         description: Scoring configuration ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               gpaWeight:
 *                 type: number
 *                 example: 80
 *               preferenceWeight:
 *                 type: number
 *                 example: 20
 *               maxGpaValue:
 *                 type: number
 *                 example: 4
 *           example:
 *             gpaWeight: 75
 *             preferenceWeight: 25
 *             maxGpaValue: 4
 *     responses:
 *       200:
 *         description: Configuration updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid input or weights do not total 100.
 *       404:
 *         description: Configuration not found.
 *       409:
 *         description: Configuration cannot be changed while allocation is running.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs/{configId}/preference-scores:
 *   post:
 *     summary: Add preference scores
 *     description: Adds preference-rank scoring values to a configuration.
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *         description: Scoring configuration ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - preferenceScores
 *             properties:
 *               preferenceScores:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   $ref: '#/components/schemas/AllocationPreferenceScoreInput'
 *           example:
 *             preferenceScores:
 *               - preferenceRank: 1
 *                 points: 100
 *               - preferenceRank: 2
 *                 points: 70
 *               - preferenceRank: 3
 *                 points: 40
 *     responses:
 *       201:
 *         description: Preference scores added successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid preference scores or ranks.
 *       404:
 *         description: Configuration not found.
 *       409:
 *         description: Duplicate preference rank or allocation is running.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs/{configId}/preference-scores/{preferenceScoreId}:
 *   patch:
 *     summary: Update a preference score
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: preferenceScoreId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               preferenceRank:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               points:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 999.99
 *                 example: 75
 *           example:
 *             preferenceRank: 2
 *             points: 75
 *     responses:
 *       200:
 *         description: Preference score updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid input or ID.
 *       404:
 *         description: Configuration or preference score not found.
 *       409:
 *         description: Duplicate preference rank or allocation is running.
 *       500:
 *         description: Internal server error.
 *
 *   delete:
 *     summary: Delete a preference score
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: preferenceScoreId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Preference score deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid ID.
 *       404:
 *         description: Configuration or preference score not found.
 *       409:
 *         description: Allocation is running.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs/{configId}/additional-rules:
 *   post:
 *     summary: Add additional-point rules
 *     description: Adds rules for additional points awarded to eligible students.
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *         description: Scoring configuration ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - additionalRules
 *             properties:
 *               additionalRules:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   $ref: '#/components/schemas/AllocationAdditionalPointRuleInput'
 *           example:
 *             additionalRules:
 *               - category: DISABILITY
 *                 points: 5
 *                 isEnabled: true
 *                 description: Disability consideration points
 *               - category: ADDITIONAL_QUALIFICATION
 *                 points: 3
 *                 isEnabled: true
 *                 description: Verified additional qualification points
 *     responses:
 *       201:
 *         description: Additional-point rules added successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid additional-point rules.
 *       404:
 *         description: Configuration not found.
 *       409:
 *         description: Duplicate category or allocation is running.
 *       500:
 *         description: Internal server error.
 */

/**
 * @swagger
 * /api/allocation-scoring-configs/{configId}/additional-rules/{ruleId}:
 *   patch:
 *     summary: Update an additional-point rule
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: ruleId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               category:
 *                 type: string
 *                 enum:
 *                   - DISABILITY
 *                   - FEMALE_AFFIRMATIVE_ACTION
 *                   - DEVELOPING_REGION
 *                   - ADDITIONAL_QUALIFICATION
 *                   - OTHER
 *               points:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 999.99
 *               isEnabled:
 *                 type: boolean
 *               description:
 *                 type: string
 *                 nullable: true
 *           example:
 *             points: 7
 *             isEnabled: true
 *             description: Updated additional points.
 *     responses:
 *       200:
 *         description: Additional-point rule updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid input or ID.
 *       404:
 *         description: Configuration or rule not found.
 *       409:
 *         description: Duplicate category or allocation is running.
 *       500:
 *         description: Internal server error.
 *
 *   delete:
 *     summary: Delete an additional-point rule
 *     tags: [Allocation Scoring Configurations]
 *     security:
 *       - cookieAuth: []
 *     x-roles:
 *       - SCIENTIFIC_DIRECTOR
 *     parameters:
 *       - in: path
 *         name: configId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: ruleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Additional-point rule deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllocationScoringSuccessResponse'
 *       400:
 *         description: Invalid ID.
 *       404:
 *         description: Configuration or rule not found.
 *       409:
 *         description: Allocation is running.
 *       500:
 *         description: Internal server error.
 */
