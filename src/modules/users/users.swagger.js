
/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Authenticated user profile and initial password management
 */

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get my profile
 *     description: |
 *       Retrieves the authenticated user's profile.
 *       Includes common user information and role-related profile data,
 *       such as employee profile, student profile, academic records,
 *       disability verification, and active assignments.
 *       This endpoint is accessible even when mustChangePassword is true.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Profile retrieved successfully.
 *               data:
 *                 id: "user_123"
 *                 name: "Abebe Kebede"
 *                 email: "abebe@example.com"
 *                 emailVerified: false
 *                 image: null
 *                 username: "abebekebede"
 *                 role: "STUDENT"
 *                 isActive: true
 *                 mustChangePassword: false
 *                 studentProfile:
 *                   id: "student_123"
 *                   universityStudentId: "WU-CS-2024-001"
 *                   gender: "MALE"
 *                   enrollmentYear: 2024
 *                   studentStatus: "ACTIVE"
 *                   emailType: null
 *                   region:
 *                     id: "region_123"
 *                     code: "OR-WU-01"
 *                     name: "Oromia"
 *                     isDevelopingRegion: false
 *                   academicRecords:
 *                     - id: "record_123"
 *                       academicYearId: "year_2025"
 *                       semester: "FIRST"
 *                       semesterGPA: "3.75"
 *                       recordedAt: "2026-01-10T10:00:00.000Z"
 *                     - id: "record_456"
 *                       academicYearId: "year_2025"
 *                       semester: "SECOND"
 *                       semesterGPA: "3.82"
 *                       recordedAt: "2026-06-10T10:00:00.000Z"
 *                   disabilityVerifications: []
 *                 employeeProfile: null
 *                 schoolDeanAssignments: []
 *                 departmentHeadAssignments: []
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Authentication required.
 *       403:
 *         description: Account is inactive.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Your account is inactive. Please contact support.
 *       404:
 *         description: User not found.
 */


/**
 * @swagger
 * /api/users/me/change-initial-password:
 *   post:
 *     summary: Change initial password
 *     description: |
 *       Changes the authenticated user's temporary password.
 *       Only users with mustChangePassword = true can use this endpoint.
 *       The current password must be correct.
 *       Other active sessions are revoked.
 *       The current session is retained.
 *       After a successful password change, mustChangePassword becomes false.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             currentPassword: "TemporaryPassword123"
 *             newPassword: "MyNewSecurePassword123"
 *     responses:
 *       200:
 *         description: Initial password changed successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Initial password changed successfully.
 *       400:
 *         description: Validation failed.
 *         content:
 *           application/json:
 *             examples:
 *               missingPassword:
 *                 summary: Missing current password
 *                 value:
 *                   success: false
 *                   message: Validation failed.
 *                   errors:
 *                     - Current password is required.
 *               weakPassword:
 *                 summary: New password too short
 *                 value:
 *                   success: false
 *                   message: Validation failed.
 *                   errors:
 *                     - New password must be at least 8 characters long.
 *               samePassword:
 *                 summary: Same current and new password
 *                 value:
 *                   success: false
 *                   message: Validation failed.
 *                   errors:
 *                     - New password must be different from the current password.
 *       401:
 *         description: Authentication required or current password is incorrect.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Current password is incorrect.
 *       403:
 *         description: Initial password has already been changed or account is inactive.
 *         content:
 *           application/json:
 *             examples:
 *               alreadyChanged:
 *                 summary: Initial password already changed
 *                 value:
 *                   success: false
 *                   message: Your initial password has already been changed.
 *               inactive:
 *                 summary: Inactive account
 *                 value:
 *                   success: false
 *                   message: Your account is inactive.
 *       404:
 *         description: User not found.
 */
