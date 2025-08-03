import { AuthService } from "../services/auth.service";
import { Request, Response } from "express";
import { TokenRepository } from "../repositories/token.repository";

const tokenRepo = new TokenRepository();

export const signupController = async (req: Request, res: Response) => {
  try {
    const { name, email, password, organization_id, role } = req.body;
    const user_agent = req.headers["user-agent"] || "";
    const ip_address = req.ip || "";

    const userId = await AuthService.signup({
      name,
      email,
      password,
      organization_id: organization_id || 1,
      role,
      user_agent,
      ip_address,
    });

    res.status(201).json({ user_id: userId }); // optionally use HttpOnly cookies
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Signup failed" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user_agent = req.headers["user-agent"] || "unknown";
    const ip_address = req.ip || "";

    const result = await AuthService.login({
      email,
      password,
      user_agent,
      ip_address,
    });
    return res
      .status(200)
      .cookie("access_token", result.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000, // 15 mins
      })
      .cookie("refresh_token", result.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .status(200)
      .json({ message: "Login successful" });
  } catch (error) {
    // logError("authController", "login", { error });
    return res.status(401).json({ message: "Invalid email or password" });
  }
};

export const refreshTokenController = async (req: Request, res: Response) => {
  try {
    const refresh_token = req.cookies.refresh_token;
    const user_agent = req.headers["user-agent"] || "";
    const ip_address = req.ip || "";
    if (!refresh_token) {
      return res.status(400).json({ error: "Refresh token is required" });
    }
    const tokens = await AuthService.refreshAccessToken({
      refresh_token,
      user_agent,
      ip_address,
    });

    res
      .status(200)
      .cookie("access_token", tokens.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000, // 15 mins
      })
      .cookie("refresh_token", tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .status(200)
      .json({ message: "Token refreshed" });
  } catch (err: any) {
    console.error(err);
    res.status(401).json({ error: "Invalid or expired refresh token" });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    await AuthService.logout(req, res);
  } catch (error) {
    console.error("Logout Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const user = req.user; // set by authenticateJWT middleware
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user info" });
  }
};
