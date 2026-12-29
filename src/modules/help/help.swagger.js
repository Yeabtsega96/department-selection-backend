
/**
 * @swagger
 * tags:
 *   name: Help & Guidelines
 *   description: Help categories and role-based user guides
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     HelpCategory:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         icon:
 *           type: string
 *           nullable: true
 *         sortOrder:
 *           type: integer
 *         isActive:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     HelpArticle:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         title:
 *           type: string
 *         slug:
 *           type: string
 *         summary:
 *           type: string
 *           nullable: true
 *         content:
 *           type: string
 *         categoryId:
 *           type: string
 *         isPublished:
 *           type: boolean
 *         isPinned:
 *           type: boolean
 *         publishedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdBy:
 *           type: string
 *         updatedBy:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         category:
 *           $ref: '#/components/schemas/HelpCategory'
 *         targetRoles:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/HelpArticleTargetRole'
 *
 *     HelpArticleTargetRole:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         articleId:
 *           type: string
 *         role:
 *           type: string
 *           enum:
 *             - ADMIN
 *             - DEAN
 *             - COORDINATOR
 *             - DEPARTMENT_HEAD
 *             - SCIENTIFIC_DIRECTOR
 *             - STUDENT
 *
 *     HelpCategoryInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 100
 *           example: Student Guidelines
 *         description:
 *           type: string
 *           example: Guides for students using the department selection system.
 *         icon:
 *           type: string
 *           example: book-open
 *         sortOrder:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *
 *     HelpCategoryUpdateInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         icon:
 *           type: string
 *           nullable: true
 *         sortOrder:
 *           type: integer
 *           minimum: 0
 *         isActive:
 *           type: boolean
 *
 *     HelpArticleInput:
 *       type: object
 *       required:
 *         - title
 *         - content
 *         - categoryId
 *       properties:
 *         title:
 *           type: string
 *           maxLength: 200
 *           example: How to submit department preferences
 *         summary:
 *           type: string
 *           example: Learn how to submit your department preferences.
 *         content:
 *           type: string
 *           example: Log in to your student account and open the department selection page...
 *         categoryId:
 *           type: string
 *         targetRoles:
 *           type: array
 *           description: Empty means visible to all authenticated users.
 *           items:
 *             type: string
 *             enum:
 *               - ADMIN
 *               - DEAN
 *               - COORDINATOR
 *               - DEPARTMENT_HEAD
 *               - SCIENTIFIC_DIRECTOR
 *               - STUDENT
 *         isPinned:
 *           type: boolean
 *           default: false
 *
 *     HelpArticleUpdateInput:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         summary:
 *           type: string
 *           nullable: true
 *         content:
 *           type: string
 *         categoryId:
 *           type: string
 *         targetRoles:
 *           type: array
 *           items:
 *             type: string
 *             enum:
 *               - ADMIN
 *               - DEAN
 *               - COORDINATOR
 *               - DEPARTMENT_HEAD
 *               - SCIENTIFIC_DIRECTOR
 *               - STUDENT
 *         isPinned:
 *           type: boolean
 *
 *     HelpSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: object
 *
 *     HelpErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *
 *     HelpPagination:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *         page:
 *           type: integer
 *         limit:
 *           type: integer
 *         totalPages:
 *           type: integer
 *         hasNextPage:
 *           type: boolean
 *         hasPreviousPage:
 *           type: boolean
 */

/**
 * @swagger
 * /api/help/categories:
 *   post:
 *     summary: Create a help category
 *     tags: [Help & Guidelines]
 *     description: ADMIN only.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HelpCategoryInput'
 *     responses:
 *       201:
 *         description: Category created successfully.
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       409:
 *         description: Category name already exists.
 *
 *   get:
 *     summary: Get all active help categories
 *     tags: [Help & Guidelines]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search category names.
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: ADMIN only. Filter by active status.
 *     responses:
 *       200:
 *         description: Categories retrieved successfully.
 *       401:
 *         description: Authentication required.
 */

/**
 * @swagger
 * /api/help/categories/{categoryId}:
 *   get:
 *     summary: Get a help category by ID
 *     tags: [Help & Guidelines]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category retrieved successfully.
 *       404:
 *         description: Category not found.
 *
 *   patch:
 *     summary: Update a help category
 *     tags: [Help & Guidelines]
 *     description: ADMIN only.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HelpCategoryUpdateInput'
 *     responses:
 *       200:
 *         description: Category updated successfully.
 *       400:
 *         description: Validation failed.
 *       404:
 *         description: Category not found.
 *       409:
 *         description: Category name already exists.
 *
 *   delete:
 *     summary: Delete a help category
 *     tags: [Help & Guidelines]
 *     description: ADMIN only. Categories containing articles cannot be deleted.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category deleted successfully.
 *       404:
 *         description: Category not found.
 *       409:
 *         description: Category contains articles.
 */

/**
 * @swagger
 * /api/help/articles:
 *   post:
 *     summary: Create a help article
 *     tags: [Help & Guidelines]
 *     description: ADMIN only. Articles are created as drafts.
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HelpArticleInput'
 *     responses:
 *       201:
 *         description: Article created successfully.
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Category not found.
 *
 *   get:
 *     summary: Get help articles visible to the current user
 *     tags: [Help & Guidelines]
 *     description: Returns published articles available to the authenticated user's role. ADMIN can also see drafts.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *       - in: query
 *         name: isPinned
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Articles retrieved successfully.
 *       401:
 *         description: Authentication required.
 */

/**
 * @swagger
 * /api/help/articles/slug/{slug}:
 *   get:
 *     summary: Get a help article by slug
 *     tags: [Help & Guidelines]
 *     description: Returns a published article visible to the authenticated user's role.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         example: how-to-submit-department-preferences
 *     responses:
 *       200:
 *         description: Article retrieved successfully.
 *       404:
 *         description: Article not found or not visible to this role.
 */

/**
 * @swagger
 * /api/help/articles/{articleId}:
 *   get:
 *     summary: Get an article by ID
 *     tags: [Help & Guidelines]
 *     description: ADMIN only. Can retrieve published articles and drafts.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article retrieved successfully.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Article not found.
 *
 *   patch:
 *     summary: Update a help article
 *     tags: [Help & Guidelines]
 *     description: ADMIN only.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HelpArticleUpdateInput'
 *     responses:
 *       200:
 *         description: Article updated successfully.
 *       400:
 *         description: Validation failed.
 *       404:
 *         description: Article or category not found.
 *
 *   delete:
 *     summary: Delete a help article
 *     tags: [Help & Guidelines]
 *     description: ADMIN only.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article deleted successfully.
 *       404:
 *         description: Article not found.
 */

/**
 * @swagger
 * /api/help/articles/{articleId}/publish:
 *   patch:
 *     summary: Publish a help article
 *     tags: [Help & Guidelines]
 *     description: ADMIN only. Makes the article visible to its target roles.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article published successfully.
 *       404:
 *         description: Article not found.
 *       400:
 *         description: Article cannot be published.
 */

/**
 * @swagger
 * /api/help/articles/{articleId}/unpublish:
 *   patch:
 *     summary: Unpublish a help article
 *     tags: [Help & Guidelines]
 *     description: ADMIN only. Hides the article from regular users.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article unpublished successfully.
 *       404:
 *         description: Article not found.
 */
