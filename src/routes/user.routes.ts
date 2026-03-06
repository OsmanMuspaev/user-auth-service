import { Router } from "express";
import {
  blockUserHandler,
  getUserByIdHandler,
  listUsersHandler
} from "../controllers/user.controller";
import { authenticate, requireAdmin } from "../middleware/auth";

export const userRouter = Router();

// Получение пользователя по ID (сам себя или админ)
userRouter.get("/:id", authenticate(), getUserByIdHandler);

// Получение списка пользователей (только админ)
userRouter.get("/", authenticate(), requireAdmin(), listUsersHandler);

// Блокировка пользователя (сам себя или админ)
userRouter.patch("/:id/block", authenticate(), blockUserHandler);

