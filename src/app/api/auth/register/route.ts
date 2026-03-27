import {
  ReadUserDto,
  RegisterUserDto,
  registerUserSchema,
} from "@/lib/validators/user.validator";
import UserRepository from "@/repositories/user.repository";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const registerUserDto: RegisterUserDto =
      await registerUserSchema.parseAsync(body);

    const createdUser = await UserRepository.register(registerUserDto);
    const userDto = createdUser as ReadUserDto;

    return NextResponse.json(userDto, { status: 201 });
  } catch (err) {
    console.error(err);

    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          errors: err.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    if (err instanceof Error && err.message.includes("already in use")) {
      return NextResponse.json({ message: err.message }, { status: 409 });
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
