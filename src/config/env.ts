import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT ? Number(process.env.PORT) : 3000,
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  databaseUrl:
    process.env.DATABASE_URL || "file:./dev.db"
};

