/** @file Converts unmatched requests into a standard not-found application error. */
import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/api/AppError.js";

/** Forwards a 404 error for requests that do not match a registered route. */
export function notFoundMiddleware(
  _req: Request,
  _res: Response,
  _next: NextFunction,
) {
  throw new AppError(404, "Route not found");
}
