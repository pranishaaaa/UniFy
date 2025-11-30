import { NextResponse } from "next/server";
import UserRepository from "@/repositories/user.repository";
import { ReadUserDto } from "@/lib/validators/user.validator";

export async function GET() {
  try {
    const users = await UserRepository.getUsers();
    const usersDto = users as ReadUserDto[];

    return NextResponse.json(usersDto);
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
