
import {
  validateGetAuditLogsInput,
  validateGetAuditLogByIdInput,
} from "./audit-log.validation.js";

import {
  getAuditLogs,
  getAuditLogById,
} from "./audit-log.service.js";

/**
 * GET /api/audit-logs
 * Retrieve audit logs with filters and pagination.
 */
export async function getAuditLogsController(req, res, next) {
  try {
    const validation = validateGetAuditLogsInput(req.query);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const data = await getAuditLogs(validation.data);

    return res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/audit-logs/:auditLogId
 * Retrieve a specific audit log.
 */
export async function getAuditLogByIdController(req, res, next) {
  try {
    const validation = validateGetAuditLogByIdInput({
      auditLogId: req.params.auditLogId,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed.",
        errors: validation.errors,
      });
    }

    const data = await getAuditLogById(
      validation.data.auditLogId,
    );

    return res.status(200).json({
      success: true,
      message: "Audit log retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}
