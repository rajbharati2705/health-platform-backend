// utils/auth.ts
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { config } from "../config/config";

const ACCESS_SECRET = config.jwtSecret.jwt_secret;
const REFRESH_SECRET = config.jwtSecret.jwt_refresh_token!;

export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, 10);
};

export const comparePassword = async (raw: string, hash: string) => {
  return await bcrypt.compare(raw, hash);
};

export const generateAccessToken = (userId: number) => {
  return jwt.sign({ userId }, ACCESS_SECRET, { expiresIn: "15m" });
};

export const generateRefreshToken = (userId: number) => {
  return jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: "7d" });
};
