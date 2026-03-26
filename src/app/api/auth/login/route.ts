import { NextResponse } from "next/server";
import UserRepository from "@/repositories/user.repository";
import {
  LoginUserDto,
  loginUserSchema,
  ReadUserDto,
} from "@/lib/validators/user.validator";
import { ZodError } from "zod";
import jwt from "jsonwebtoken";
import { getRequiredEnv } from "@/lib/env";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const loginUserDto: LoginUserDto = await loginUserSchema.parseAsync(body);

    const user = await UserRepository.login(loginUserDto);
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      getRequiredEnv("JWT_SECRET"),
      { expiresIn: "7d" },
    );

    const response = NextResponse.json({ user: user as ReadUserDto, token });
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err) {
    console.error(err);

    if (err instanceof ZodError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    if (err instanceof Error && err.message.includes("Invalid credentials")) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    if (err instanceof Error && err.message.includes("deactivated")) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
