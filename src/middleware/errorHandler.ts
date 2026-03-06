import { NextFunction, Request, Response } from "express";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (res.headersSent) {
    return;
  }

  if (err instanceof Error) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Внутренняя ошибка сервера", error: err.message });
  }

  return res.status(500).json({ message: "Внутренняя ошибка сервера" });
}

