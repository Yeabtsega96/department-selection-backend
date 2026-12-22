
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

import {
  getAuditLogsController,
  getAuditLogByIdController,
} from "./audit-log.controller.js";

const router = Router();

router.use(requireAuth);
router.use(requireRole("ADMIN"));

/**
 * @route GET /
 * @description Retrieve audit logs with filters and pagination
 * @access ADMIN
 */
router.get("/", getAuditLogsController);

/**
 * @route GET /:auditLogId
 * @description Retrieve a specific audit log
 * @access ADMIN
 */
router.get("/:auditLogId", getAuditLogByIdController);

export default router;
