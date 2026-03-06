import { Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma/client";

export interface CreateUserInput {
  fullName: string;
  dateOfBirth: string;
  email: string;
  password: string;
}

export async function createUser(data: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new Error("Пользователь с таким email уже существует");
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      fullName: data.fullName,
      dateOfBirth: new Date(data.dateOfBirth),
      email: data.email,
      passwordHash,
      role: Role.USER,
      status: UserStatus.ACTIVE
    }
  });

  return sanitizeUser(user);
}

export async function validateUserCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  return user;
}

export async function getUserById(id: number) {
  const user = await prisma.user.findUnique({ where: { id } });
  return user ? sanitizeUser(user) : null;
}

export async function listUsers() {
  const users = await prisma.user.findMany();
  return users.map(sanitizeUser);
}

export async function blockUser(id: number) {
  const user = await prisma.user.update({
    where: { id },
    data: { status: UserStatus.BLOCKED }
  });
  return sanitizeUser(user);
}

function sanitizeUser(user: {
  id: number;
  fullName: string;
  dateOfBirth: Date;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}) {
  const { passwordHash, ...rest } = user as any;
  // passwordHash отбрасываем; тип any чтобы не усложнять типизацию
  return rest;
}

