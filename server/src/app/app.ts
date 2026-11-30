import express, { type Application } from "express";
import helmet from "helmet";
import cookieParse from "cookie-parser";
import morgan from "morgan";
import { errorHandler } from "../middlewares/error.middleware.js";
import env from "../config/env.js";

const app: Application = express();

/** Register security, request logging, parsing, and cookie middleware. */
app.use(helmet());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParse());

// Route handlers are mounted after the shared request middleware.
import authRoutes from "../routes/auth.routes.js";

// Mount authentication endpoints under the shared API prefix.
app.use("/api/auth", authRoutes);

// Centralized error handling middleware
app.use(errorHandler);

export default app;
