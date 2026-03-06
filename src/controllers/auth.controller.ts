import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import {
  createUser,
  validateUserCredentials
} from "../services/user.service";

const registerSchema = z.object({
  fullName: z.string().min(1),
  dateOfBirth: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "Некорректная дата"
  }),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Некорректные данные", errors: parsed.error.issues });
  }

  try {
    const user = await createUser(parsed.data);
    return res.status(201).json(user);
  } catch (err) {
    if (err instanceof Error) {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: "Не удалось создать пользователя" });
  }
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Некорректные данные", errors: parsed.error.issues });
  }

  const { email, password } = parsed.data;

  const user = await validateUserCredentials(email, password);
  if (!user) {
    return res.status(401).json({ message: "Неверный email или пароль" });
  }

  const token = jwt.sign(
    {
      userId: user.id,
      role: user.role,
      status: user.status
    },
    env.jwtSecret,
    { expiresIn: "1h" }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
}

