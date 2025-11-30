import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type {
  RegisterUserDto,
  LoginUserDto,
} from "@/lib/validators/user.validator";
import { User } from "@/generated/prisma/client";

async function register(registerUserDto: RegisterUserDto): Promise<User> {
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

  const passwordHash = await bcrypt.hash(registerUserDto.password, 16);

  const createdUser = await prisma.user.create({
    data: {
      username: registerUserDto.username,
      email: registerUserDto.email,
      phone: registerUserDto.phone ?? null,
      avatar: registerUserDto.avatar ?? "",
      passwordHash,
    },
  });

  return createdUser;
}

async function login(loginDto: LoginUserDto): Promise<User> {
  const user = await prisma.user.findUnique({
    where: { email: loginDto.email },
  });

  if (!user) throw new Error("Invalid credentials");

  const ok = await bcrypt.compare(loginDto.password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials");

  if (user.isDeactivated) throw new Error("Account is deactivated");

  return user;
}

async function getUsers(): Promise<User[]> {
  const users = await prisma.user.findMany({
    where: { isDeactivated: false },
    orderBy: { createdAt: "desc" },
  });

  return users;
}

async function getUserById(userId: string): Promise<User | null> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user ? user : null;
}

const UserRepository = {
  register,
  login,
  getUsers,
  getUserById,
};

export default UserRepository;
