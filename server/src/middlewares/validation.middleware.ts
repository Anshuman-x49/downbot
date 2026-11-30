/** @file Converts express-validator results into application validation errors. */
import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { AppError } from "../utils/api/AppError.js";

/** Forwards request validation errors to the shared error handler. */
const validationMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Collect errors produced by the route's express-validator rules.
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError(400, "Validation failed", errors.array()));
  }
  next();
};

export { validationMiddleware };
export default validationMiddleware;