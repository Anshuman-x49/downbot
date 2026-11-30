/** @file Translates application and framework errors into consistent HTTP responses. */
import type { Request, Response, NextFunction } from "express";
import env from "../config/env.js";
import AppError from "../utils/api/AppError.js";

/** Error properties inspected by the centralized error handler. */
interface ErrorLike {
  name?: unknown;
  code?: unknown;
  path?: unknown;
  type?: unknown;
  stack?: unknown;
}

/** JSON body returned when a request fails. */
interface ErrorResponseBody {
  success: false;
  message: string;
  errors: unknown[];
  stack?: string;
}

/** Centralized Express error-handling middleware. */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  let status = 500;
  let message = "Internal server error";
  let errors: unknown[] = [];

  const errObj: ErrorLike =
    typeof error === "object" && error !== null ? (error as ErrorLike) : {};

  if (error instanceof AppError) {
    status = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (errObj.code === 11000 || errObj.code === "11000") {
    status = 409;
    message = "An account with this email already exists";
    errors = [{ field: "email", message }];
  } else if (errObj.name === "CastError") {
    status = 400;
    message = "Invalid value";
    errors = [{ field: errObj.path, message }];
  } else if (
    typeof errObj.name === "string" &&
    ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(
      errObj.name,
    )
  ) {
    status = 401;
    message = "Invalid or expired token";
  } else if (errObj.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body";
  } else if (errObj.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large";
  } else {
    console.error("Unhandled request error:", error);
  }

  const body: ErrorResponseBody = { success: false, message, errors };
  if (env.nodeEnv !== "production" && typeof errObj.stack === "string") {
    body.stack = errObj.stack;
  }

  res.status(status).json(body);
}
