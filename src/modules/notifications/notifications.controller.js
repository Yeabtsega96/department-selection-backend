
import {
  getMyNotifications,
  getMyUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteMyNotification,
  deleteAllMyNotifications,
} from "./notifications.service.js";

import {
  validateNotificationListQuery,
  validateNotificationIdParams,
} from "./notifications.validation.js";

function validationFailed(res, errors) {
  return res.status(400).json({
    success: false,
    message: "Validation failed.",
    errors,
  });
}

// GET /notifications
export async function getMyNotificationsController(req, res, next) {
  const validation = validateNotificationListQuery(req.query);

  if (!validation.isValid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await getMyNotifications({
      userId: req.user.id,
      ...validation.data,
    });

    return res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// GET /notifications/unread-count
export async function getMyUnreadNotificationCountController(
  req,
  res,
  next
) {
  try {
    const count = await getMyUnreadNotificationCount(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Unread notification count retrieved successfully.",
      data: { count },
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /notifications/:notificationId/read
export async function markNotificationAsReadController(
  req,
  res,
  next
) {
  const validation = validateNotificationIdParams(req.params);

  if (!validation.isValid) {
    return validationFailed(res, validation.errors);
  }

  try {
    const result = await markNotificationAsRead({
      notificationId: validation.data.notificationId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Notification marked as read successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /notifications/read-all
export async function markAllNotificationsAsReadController(
  req,
  res,
  next
) {
  try {
    const result = await markAllNotificationsAsRead(req.user.id);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read successfully.",
      data: {
        updatedCount: result.count,
      },
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /notifications/:notificationId
export async function deleteMyNotificationController(
  req,
  res,
  next
) {
  const validation = validateNotificationIdParams(req.params);

  if (!validation.isValid) {
    return validationFailed(res, validation.errors);
  }

  try {
    await deleteMyNotification({
      notificationId: validation.data.notificationId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /notifications
export async function deleteAllMyNotificationsController(
  req,
  res,
  next
) {
  try {
    const result = await deleteAllMyNotifications(req.user.id);

    return res.status(200).json({
      success: true,
      message: "All notifications deleted successfully.",
      data: {
        deletedCount: result.count,
      },
    });
  } catch (error) {
    next(error);
  }
}
