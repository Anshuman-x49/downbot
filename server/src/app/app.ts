import express from "express";
import type { Application, Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cookieParse from "cookie-parser";
import morgan from "morgan";
import AppError from "../utils/api/AppError.js";

const app: Application = express();

/** Register security, request logging, parsing, and cookie middleware. */
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParse());

// Route handlers are mounted after the shared request middleware.
import authRoutes from "../routes/auth.routes.js";

// Mount authentication endpoints under the shared API prefix.
app.use("/api/auth", authRoutes);

// Centralized error handling middleware
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    // Keep the status and details defined by the application error.
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.errors.length > 0 && { errors: err.errors }),
    });
  }

  // Handle Mongoose CastError (invalid ObjectId format)
  if (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    err.name === "CastError"
  ) {
    return res.status(400).json({
      message: "Invalid resource identifier format",
    });
  }

  // Log the original error without exposing its details to the client.
  console.error("Unhandled error:", err);
  // Send a generic response so internal exception details stay private.
  return res.status(500).json({
    message: "Internal server error",
  });
});

export default app;
