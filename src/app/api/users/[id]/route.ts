import { NextResponse } from "next/server";
import UserRepository from "@/repositories/user.repository";
import { ReadUserDto } from "@/lib/validators/user.validator";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log(id);
    const user = await UserRepository.getUserById(id);

    if (!user)
      return NextResponse.json({ error: "User not found" }, { status: 404 });

    const userDto = user as ReadUserDto;
    return NextResponse.json(userDto);
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
