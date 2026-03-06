import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type AuthRole = "ADMIN" | "USER";

export interface AuthPayload {
  userId: number;
  role: AuthRole;
  status: "ACTIVE" | "BLOCKED";
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export const authenticate =
  () => (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Отсутствует токен авторизации" });
    }

    const token = authHeader.substring("Bearer ".length);

    try {
      const payload = jwt.verify(token, env.jwtSecret) as AuthPayload;

      if (payload.status !== "ACTIVE") {
        return res.status(403).json({ message: "Пользователь заблокирован" });
      }

      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ message: "Неверный или просроченный токен" });
    }
  };

export const requireAdmin =
  () => (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Не авторизован" });
    }
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Доступ только для администратора" });
    }
    next();
  };

