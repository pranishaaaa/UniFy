import { Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";

type ChatListItem = {
  id: string;
  studentId: string;
  universityId: string;
  createdAt: Date;
  lastMessage: {
    id: string;
    senderId: string;
    encryptedMessage: string;
    createdAt: Date;
  } | null;
};

type ChatWithParticipants = Prisma.ChatGetPayload<{
  include: {
    university: {
      select: {
        id: true;
        userId: true;
        name: true;
      };
    };
  };
}>;

type ChatMessageView = {
  id: string;
  chatId: string;
  senderId: string;
  encryptedMessage: string;
  createdAt: Date;
};

async function getUniversityByUserId(userId: string) {
  return prisma.university.findUnique({
    where: { userId },
    select: { id: true, userId: true, name: true },
  });
}

async function getChatByIdWithParticipants(
  chatId: string,
): Promise<ChatWithParticipants | null> {
  return prisma.chat.findUnique({
    where: { id: chatId },
    include: {
      university: {
        select: {
          id: true,
          userId: true,
          name: true,
        },
      },
    },
  });
}

async function getOrCreateChat(studentId: string, universityId: string) {
  return prisma.chat.upsert({
    where: {
      studentId_universityId: {
        studentId,
        universityId,
      },
    },
    update: {},
    create: {
      studentId,
      universityId,
    },
  });
}

async function createMessage(
  chatId: string,
  senderId: string,
  encryptedMessage: string,
) {
  const created = await prisma.chatMessage.create({
    data: {
      chatId,
      senderId,
      encryptedMessage,
    },
  });

  return {
    id: created.id,
    chatId: created.chatId,
    senderId: created.senderId,
    encryptedMessage: created.encryptedMessage,
    createdAt: created.createdAt,
  };
}

async function getMessages(
  chatId: string,
  options?: { take?: number; after?: string },
): Promise<ChatMessageView[]> {
  const messages = await prisma.chatMessage.findMany({
    where: {
      chatId,
      ...(options?.after ? { createdAt: { gt: new Date(options.after) } } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: options?.take ?? 50,
  });

  return messages.map((m) => ({
    id: m.id,
    chatId: m.chatId,
    senderId: m.senderId,
    encryptedMessage: m.encryptedMessage,
    createdAt: m.createdAt,
  }));
}

async function getChatsForStudent(studentId: string): Promise<ChatListItem[]> {
  const chats = await prisma.chat.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return chats.map((chat) => ({
    id: chat.id,
    studentId: chat.studentId,
    universityId: chat.universityId,
    createdAt: chat.createdAt,
    lastMessage: chat.messages[0]
      ? {
          id: chat.messages[0].id,
          senderId: chat.messages[0].senderId,
          encryptedMessage: chat.messages[0].encryptedMessage,
          createdAt: chat.messages[0].createdAt,
        }
      : null,
  }));
}

async function getChatsForUniversityUser(
  universityUserId: string,
): Promise<ChatListItem[]> {
  const university = await getUniversityByUserId(universityUserId);
  if (!university) return [];

  const chats = await prisma.chat.findMany({
    where: { universityId: university.id },
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return chats.map((chat) => ({
    id: chat.id,
    studentId: chat.studentId,
    universityId: chat.universityId,
    createdAt: chat.createdAt,
    lastMessage: chat.messages[0]
      ? {
          id: chat.messages[0].id,
          senderId: chat.messages[0].senderId,
          encryptedMessage: chat.messages[0].encryptedMessage,
          createdAt: chat.messages[0].createdAt,
        }
      : null,
  }));
}

async function getAllChats(): Promise<ChatListItem[]> {
  const chats = await prisma.chat.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return chats.map((chat) => ({
    id: chat.id,
    studentId: chat.studentId,
    universityId: chat.universityId,
    createdAt: chat.createdAt,
    lastMessage: chat.messages[0]
      ? {
          id: chat.messages[0].id,
          senderId: chat.messages[0].senderId,
          encryptedMessage: chat.messages[0].encryptedMessage,
          createdAt: chat.messages[0].createdAt,
        }
      : null,
  }));
}

export const ChatRepository = {
  getUniversityByUserId,
  getChatByIdWithParticipants,
  getOrCreateChat,
  createMessage,
  getMessages,
  getChatsForStudent,
  getChatsForUniversityUser,
  getAllChats,
};
