// services/auth.service.ts
import { UserRepository } from "../repositories/user.repository";
import { TokenRepository } from "../repositories/token.repository";
import {
  hashPassword,
  generateAccessToken,
  generateRefreshToken,
} from "../utils/auth";
import { withTransaction } from "../db/transaction";
import bcrypt from "bcryptjs";
import { Request, Response } from "express";
const userRepo = new UserRepository();
const tokenRepo = new TokenRepository();

export class AuthService {
  static async signup(data: {
    name: string;
    email: string;
    password: string;
    organization_id: number;
    role?: string;
    user_agent: string;
    ip_address: string;
  }) {
    return await withTransaction(async (conn) => {
      const password_hash = await hashPassword(data.password);
      const userId = await userRepo.createUser(conn, {
        organization_id: data.organization_id,
        name: data.name,
        email: data.email,
        password_hash,
        role: data.role || "doctor",
      });

      return userId;

      // const refreshToken = generateRefreshToken(userId);
      // const accessToken = generateAccessToken(userId);

      // await tokenRepo.saveRefreshToken(conn, {
      //   user_id: userId,
      //   token: refreshToken,
      //   user_agent: data.user_agent,
      //   ip_address: data.ip_address,
      //   expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      // });

      // return { accessToken, refreshToken };
    });
  }

  static async login(data: {
    email: string;
    password: string;
    user_agent: string;
    ip_address: string;
  }) {
    return await withTransaction(async (conn) => {
      const user = await userRepo.getUserByEmail(conn, data.email);
      if (!user) throw new Error("Invalid credentials");

      const isMatch = await bcrypt.compare(data.password, user.password_hash);
      if (!isMatch) throw new Error("Invalid credentials");

      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await tokenRepo.saveRefreshToken(conn, {
        user_id: user.id,
        token: refreshToken,
        user_agent: data.user_agent,
        ip_address: data.ip_address,
        expires_at: expiresAt,
      });

      return {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: 900, // 15 minutes
      };
    });
  }

  static async refreshAccessToken({
    refresh_token,
    user_agent,
    ip_address,
  }: {
    refresh_token: string;
    user_agent: string;
    ip_address: string;
  }) {
    return await withTransaction(async (conn) => {
      // 1. Validate the refresh token
      const tokenRecord = await tokenRepo.findValidToken(conn, refresh_token);
      if (!tokenRecord) throw new Error("Invalid or expired token");

      // 2. Get the user
      const user = await userRepo.findById(conn, tokenRecord.user_id);
      if (!user) throw new Error("User not found");

      // 3. Revoke the old token
      await tokenRepo.revokeToken(conn, refresh_token);

      // 4. Generate new tokens
      const newAccessToken = generateAccessToken(user.id);
      const newRefreshToken = generateRefreshToken(user.id);

      // 5. Save new refresh token
      const expires_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      await tokenRepo.saveRefreshToken(conn, {
        user_id: user.id,
        token: newRefreshToken,
        user_agent,
        ip_address,
        expires_at,
      });

      return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
        expires_in: 900, // 15 minutes
      };
    });
  }

  static async logout(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      res.status(400).json({ message: "Refresh token not found in cookies" });
      return;
    }
    return await withTransaction(async (conn) => {
      // Revoke token from DB
      await tokenRepo.revokeToken(conn, refreshToken);

      // Clear cookies
      res.clearCookie("access_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      res.clearCookie("refresh_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      res.status(200).json({ message: "Logout successful" });
    });
  }
}
