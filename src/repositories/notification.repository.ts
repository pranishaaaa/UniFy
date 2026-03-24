import { Notification } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateNotificationDto,
  MarkAsReadDto,
} from "@/lib/validators/notification.validator";

type CreateNotificationInput = CreateNotificationDto;

async function getAll(): Promise<Notification[]> {
  return prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
  });
}

async function getByUserId(
  userId: string,
  options?: { unreadOnly?: boolean; take?: number; after?: string },
): Promise<Notification[]> {
  return prisma.notification.findMany({
    where: {
      userId,
      ...(options?.unreadOnly ? { isRead: false } : {}),
      ...(options?.after ? { createdAt: { gt: new Date(options.after) } } : {}),
    },
    take: options?.take ?? 50,
    orderBy: { createdAt: "desc" },
  });
}

async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
}

async function getById(id: string): Promise<Notification | null> {
  return prisma.notification.findUnique({
    where: { id },
  });
}

async function create(data: CreateNotificationInput): Promise<Notification> {
  return prisma.notification.create({
    data: {
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      actionUrl: data.actionUrl ?? null,
      isRead: false,
    },
  });
}

async function markAsRead(
  id: string,
  data: MarkAsReadDto,
): Promise<Notification> {
  return prisma.notification.update({
    where: { id },
    data: {
      isRead: data.isRead,
    },
  });
}

async function deleteNotification(id: string): Promise<void> {
  await prisma.notification.delete({
    where: { id },
  });
}

export const NotificationRepository = {
  getAll,
  getByUserId,
  getUnreadCount,
  getById,
  create,
  markAsRead,
  deleteNotification,
};
