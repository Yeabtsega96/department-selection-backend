import prisma from "../../config/prisma.js";
import { createError } from "../../utils/createError.js";

// Create a notification for one user
export async function createNotification(tx = prisma, {
  userId,
  title,
  message,
  type = "INFO",
  relatedEntity,
  relatedEntityId,
  actionUrl,
  expiresAt,
}) {
  if (!userId) {
    throw createError("Notification recipient is required.");
  }

  const user = await tx.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    throw createError("Notification recipient not found.", 404);
  }

  return tx.notification.create({
    data: {
      userId,
      title,
      message,
      type,
      relatedEntity,
      relatedEntityId,
      actionUrl,
      expiresAt,
    },
  });
}

// Send notifications to multiple users
export async function createNotificationsForUsers(tx = prisma, {
  userIds,
  title,
  message,
  type = "INFO",
  relatedEntity,
  relatedEntityId,
  actionUrl,
  expiresAt,
}) {
  const uniqueUserIds = [...new Set(userIds)];

  if (uniqueUserIds.length === 0) {
    return { count: 0 };
  }

  const users = await prisma.user.findMany({
    where: {
      id: { in: uniqueUserIds },
    },
    select: { id: true },
  });

  if (users.length !== uniqueUserIds.length) {
    throw createError(
      "One or more notification recipients were not found.",
      404,
    );
  }

  return prisma.notification.createMany({
    data: users.map((user) => ({
      userId: user.id,
      title,
      message,
      type,
      relatedEntity,
      relatedEntityId,
      actionUrl,
      expiresAt,
    })),
  });
}

// Send notifications to users with selected roles
export async function notifyUsersByRole(tx = prisma, {
  roles,
  title,
  message,
  type = "INFO",
  relatedEntity,
  relatedEntityId,
  actionUrl,
  expiresAt,
}) {
  const users = await tx.user.findMany({
    where: {
      role: { in: roles },
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (users.length === 0) {
    return { count: 0 };
  }

  return tx.notification.createMany({
    data: users.map((user) => ({
      userId: user.id,
      title,
      message,
      type,
      relatedEntity,
      relatedEntityId,
      actionUrl,
      expiresAt,
    })),
  });
}

// Get notifications belonging to the logged-in user
export async function getMyNotifications({
  userId,
  page = 1,
  limit = 10,
  isRead,
}) {
  const skip = (page - 1) * limit;

  const where = {
    userId,
    OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
  };

  if (typeof isRead === "boolean") {
    where.isRead = isRead;
  }

  const [notifications, total] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    items: notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Get unread notification count
export async function getMyUnreadNotificationCount(userId) {
  return prisma.notification.count({
    where: {
      userId,
      isRead: false,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
  });
}

// Mark one notification as read
export async function markNotificationAsRead({ notificationId, userId }) {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
  });

  if (!notification) {
    throw createError("Notification not found.", 404);
  }

  if (notification.isRead) {
    return notification;
  }

  return prisma.notification.update({
    where: {
      id: notificationId,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

// Mark all notifications as read for one user
export async function markAllNotificationsAsRead(userId) {
  return prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

// Delete one notification belonging to the user
export async function deleteMyNotification({ notificationId, userId }) {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
    select: { id: true },
  });

  if (!notification) {
    throw createError("Notification not found.", 404);
  }

  return prisma.notification.delete({
    where: {
      id: notificationId,
    },
  });
}

// Delete all notifications belonging to the user
export async function deleteAllMyNotifications(userId) {
  return prisma.notification.deleteMany({
    where: {
      userId,
    },
  });
}