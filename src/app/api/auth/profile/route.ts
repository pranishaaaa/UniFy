import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import UserRepository from "@/repositories/user.repository";
import { ReadUserDto } from "@/lib/validators/user.validator";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("auth-token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    const userId = decoded.userId;

    const user = await UserRepository.getUserById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userDto = user as ReadUserDto;
    return NextResponse.json(userDto);
  } catch (err) {
    console.error("Error fetching profile:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
