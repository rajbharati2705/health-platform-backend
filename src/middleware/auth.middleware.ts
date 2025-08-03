// middleware/auth.middleware.ts
import { NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Request, Response } from "express";

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const token = req?.cookies["access_token"];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
