
import { Router } from "express";

import {
  getMyNotificationsController,
  getMyUnreadNotificationCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
  deleteMyNotificationController,
  deleteAllMyNotificationsController,
} from "./notifications.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";

const router = Router();

// All notification endpoints require authentication.
router.use(requireAuth);

// Get all notifications belonging to the logged-in user.
router.get("/", getMyNotificationsController);

// Get unread notification count.
// Keep this before /:notificationId routes.
router.get("/unread-count", getMyUnreadNotificationCountController);

// Mark all notifications as read.
router.patch("/read-all", markAllNotificationsAsReadController);

// Mark one notification as read.
router.patch(
  "/:notificationId/read",
  markNotificationAsReadController
);

// Delete all notifications belonging to the logged-in user.
router.delete("/", deleteAllMyNotificationsController);

// Delete one notification.
router.delete(
  "/:notificationId",
  deleteMyNotificationController
);

export default router;
