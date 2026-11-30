/** @file Authenticates requests that provide a valid Bearer access token. */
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

/** Verifies a Bearer access token and attaches the decoded user ID to the request. */
const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  // Read the authorization scheme and token from the request header.
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return next(new AppError(401, "Unauthorized"));
  }

  try {
    // Reject invalid signatures, malformed claims, and expired access tokens.
    const decoded = await verifyAccessToken({ token });

    // Make the verified user available to protected controllers.
    req.user = decoded;
    
    next();
  } catch {
    next(new AppError(401, "Invalid or expired access token"));
  }
};

export default authMiddleware;
