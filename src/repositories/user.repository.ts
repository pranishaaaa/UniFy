import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type {
  RegisterUserDto,
  LoginUserDto,
} from "@/lib/validators/user.validator";
import { PASSWORD_HASH_COST } from "@/lib/password";
import { StudentProfile, University, User } from "@/generated/prisma/client";

type SafeUser = Omit<User, "passwordHash">;

type UserWithProfile = SafeUser & {
  studentProfile: StudentProfile | null;
  university: University | null;
};

async function register(registerUserDto: RegisterUserDto): Promise<SafeUser> {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email: registerUserDto.email },
        { username: registerUserDto.username },
        ...(registerUserDto.phone ? [{ phone: registerUserDto.phone }] : []),
      ],
    },
  });

  if (existing) {
    throw new Error("Username, email or phone already in use");
  }

  const passwordHash = await bcrypt.hash(
    registerUserDto.password,
    PASSWORD_HASH_COST,
  );

  const createdUser = await prisma.user.create({
    data: {
      username: registerUserDto.username,
      email: registerUserDto.email,
      phone: registerUserDto.phone ?? null,
      avatar: registerUserDto.avatar ?? "",
      passwordHash,
      role: registerUserDto.role,
    },
  });

  if (
    registerUserDto.role === "Student" &&
    registerUserDto.firstName &&
    registerUserDto.lastName &&
    registerUserDto.dateOfBirth
  ) {
    await prisma.studentProfile.create({
      data: {
        userId: createdUser.id,
        firstName: registerUserDto.firstName,
        lastName: registerUserDto.lastName,
        dateOfBirth: registerUserDto.dateOfBirth,
      },
    });
  } else if (
    registerUserDto.role === "University" &&
    registerUserDto.universityName
  ) {
    await prisma.university.create({
      data: {
        userId: createdUser.id,
        name: registerUserDto.universityName,
        description: registerUserDto.universityDescription ?? "",
        location: registerUserDto.universityLocation ?? "",
        photos: [],
      },
    });
  }

  return createdUser;
}

async function login(loginDto: LoginUserDto): Promise<SafeUser> {
  const found = await prisma.user.findUnique({
    where: { email: loginDto.email },
    omit: { passwordHash: false },
  });

  if (!found) throw new Error("Invalid credentials");

  const { passwordHash, ...user } = found;
  const ok = await bcrypt.compare(loginDto.password, passwordHash);
  if (!ok) throw new Error("Invalid credentials");

  if (!user.isActive) throw new Error("Account is deactivated");

  return user;
}

async function getUsers(): Promise<SafeUser[]> {
  const users = await prisma.user.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return users;
}

async function getUserById(userId: string): Promise<UserWithProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      studentProfile: true,
      university: true,
    },
  });
  return user;
}

const UserRepository = {
  register,
  login,
  getUsers,
  getUserById,
};

export default UserRepository;
