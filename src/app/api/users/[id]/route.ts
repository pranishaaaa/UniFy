import { NextResponse } from "next/server";
import UserRepository from "@/repositories/user.repository";
import { ReadUserDto } from "@/lib/validators/user.validator";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { NextRequest } from "next/server";

export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (
    request: NextRequest,
    { params }: { params: Promise<Record<string, string>> },
    auth,
  ) => {
    void request;
    try {
      const id = (await params).id;

      if (!id) {
        return NextResponse.json({ error: "Missing user id" }, { status: 400 });
      }

      if (auth.role !== Role.Admin && auth.userId !== id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const user = await UserRepository.getUserById(id);

      if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });

      const userDto = user as ReadUserDto;
      return NextResponse.json(userDto);
    } catch (err) {
      console.error(err);

      return NextResponse.json(
        { error: "Internal server error" },
        { status: 500 },
      );
    }
  },
);
