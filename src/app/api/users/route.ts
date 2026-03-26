import { NextResponse } from "next/server";
import UserRepository from "@/repositories/user.repository";
import { ReadUserDto } from "@/lib/validators/user.validator";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { NextRequest } from "next/server";

export const GET = withRoles([Role.Admin], async (_request: NextRequest) => {
  void _request;
  try {
    const users = await UserRepository.getUsers();
    const usersDto = users as ReadUserDto[];

    return NextResponse.json(usersDto);
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
});
