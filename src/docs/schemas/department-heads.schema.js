
/**
 * @swagger
 * components:
 *   schemas:
 *     DepartmentHead:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "user-uuid"
 *         name:
 *           type: string
 *           example: "Abebe Kebede"
 *         email:
 *           type: string
 *           format: email
 *           example: "abebe@university.edu"
 *         username:
 *           type: string
 *           example: "abebe123"
 *         isActive:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         employeeProfile:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *             employeeId:
 *               type: string
 *               example: "EMP-001"
 *         departmentHeadAssignments:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               assignmentType:
 *                 type: string
 *                 enum: [PRIMARY, ACTING]
 *               status:
 *                 type: string
 *                 example: ACTIVE
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               department:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   code:
 *                     type: string
 *                     example: CS
 *                   name:
 *                     type: string
 *                     example: Computer Science
 *
 *     DepartmentHeadAssignment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "assignment-uuid"
 *         departmentId:
 *           type: string
 *           example: "department-uuid"
 *         userId:
 *           type: string
 *           example: "user-uuid"
 *         assignedBy:
 *           type: string
 *           example: "admin-uuid"
 *         assignmentType:
 *           type: string
 *           enum: [PRIMARY, ACTING]
 *           example: PRIMARY
 *         status:
 *           type: string
 *           example: ACTIVE
 *         startDate:
 *           type: string
 *           format: date-time
 *           example: "2026-12-01T00:00:00.000Z"
 *
 *     DepartmentHeadPagination:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *           example: 25
 *         currentPage:
 *           type: integer
 *           example: 1
 *         totalPage:
 *           type: integer
 *           example: 3
 *         pageSize:
 *           type: integer
 *           example: 10
 *
 *     ValidationError:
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
 *             - "departmentId is required."
 *             - "userId is required."
 */
