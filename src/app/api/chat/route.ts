import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { createChatSchema } from "@/lib/validators/chat.validator";
import { ChatRepository } from "@/repositories/chat.repository";
import UserRepository from "@/repositories/user.repository";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (_request: NextRequest, _context, auth) => {
    try {
      if (auth.role === Role.Admin) {
        const chats = await ChatRepository.getAllChats();
        return NextResponse.json(chats, { status: 200 });
      }

      if (auth.role === Role.Student) {
        const chats = await ChatRepository.getChatsForStudent(auth.userId);
        return NextResponse.json(chats, { status: 200 });
      }

      const chats = await ChatRepository.getChatsForUniversityUser(auth.userId);
      return NextResponse.json(chats, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch chats" },
        { status: 500 },
      );
    }
  },
);

export const POST = withRoles(
  [Role.Student, Role.University],
  async (request: NextRequest, _context, auth) => {
    try {
      const body = await request.json();
      const parsed = createChatSchema.parse(body);

      let studentId: string;
      let universityId: string;

      if (auth.role === Role.Student) {
        if (!parsed.universityId) {
          return NextResponse.json(
            { message: "universityId is required for student" },
            { status: 400 },
          );
        }

        const university = await UniversityRepository.getById(
          parsed.universityId,
        );
        if (!university) {
          return NextResponse.json(
            { message: "University not found" },
            { status: 404 },
          );
        }

        studentId = auth.userId;
        universityId = parsed.universityId;
      } else {
        if (!parsed.studentId) {
          return NextResponse.json(
            { message: "studentId is required for university user" },
            { status: 400 },
          );
        }

        const me = await ChatRepository.getUniversityByUserId(auth.userId);
        if (!me) {
          return NextResponse.json(
            { message: "University profile not found for this account" },
            { status: 404 },
          );
        }

        const student = await UserRepository.getUserById(parsed.studentId);
        if (!student || student.role !== Role.Student) {
          return NextResponse.json(
            { message: "Student not found" },
            { status: 404 },
          );
        }

        studentId = parsed.studentId;
        universityId = me.id;
      }

      const chat = await ChatRepository.getOrCreateChat(
        studentId,
        universityId,
      );

      const encryptedPayload = JSON.stringify(parsed.encryptedMessage);
      const message = await ChatRepository.createMessage(
        chat.id,
        auth.userId,
        encryptedPayload,
      );

      return NextResponse.json({ chat, message }, { status: 201 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to create chat/message" },
        { status: 500 },
      );
    }
  },
);
