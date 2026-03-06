import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import {
  blockUser,
  getUserById,
  listUsers
} from "../services/user.service";

export async function getUserByIdHandler(req: AuthenticatedRequest, res: Response) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "Некорректный ID" });
  }

  if (!req.user) {
    return res.status(401).json({ message: "Не авторизован" });
  }

  const isSelf = req.user.userId === id;
  const isAdmin = req.user.role === "ADMIN";

  if (!isSelf && !isAdmin) {
    return res.status(403).json({ message: "Можно получать только свои данные или будучи админом" });
  }

  const user = await getUserById(id);
  if (!user) {
    return res.status(404).json({ message: "Пользователь не найден" });
  }

  return res.json(user);
}

export async function listUsersHandler(_req: AuthenticatedRequest, res: Response) {
  const users = await listUsers();
  return res.json(users);
}

export async function blockUserHandler(req: AuthenticatedRequest, res: Response) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "Некорректный ID" });
  }

  if (!req.user) {
    return res.status(401).json({ message: "Не авторизован" });
  }

  const isSelf = req.user.userId === id;
  const isAdmin = req.user.role === "ADMIN";

  if (!isSelf && !isAdmin) {
    return res.status(403).json({
      message: "Заблокировать пользователя может только он сам или админ"
    });
  }

  try {
    const user = await blockUser(id);
    return res.json(user);
  } catch {
    return res.status(404).json({ message: "Пользователь не найден" });
  }
}

