import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/auth/jwt.js";
import AppError from "../utils/api/AppError.js";
import type { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      user?: { // Awaited<ReturnType<typeof verifyAccessToken>>;
        userId: Types.ObjectId | string;
      };
    }
  }
}

const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  // get token from header
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return next(new AppError(401, "Unauthorized"));
  }

  try {
    const decoded = await verifyAccessToken({ token });

    req.user = decoded;
    
    next();
  } catch {
    next(new AppError(401, "Invalid or expired access token"));
  }
};

export default authMiddleware;
