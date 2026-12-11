/** @file Configures and exports the Express application and its request pipeline. */
import express, { type Application } from "express";
import helmet from "helmet";
import env from "../config/env.js";
import cookieParse from "cookie-parser";
import morgan from "morgan";
import authRoutes from "../routes/auth.routes.js";
import conversationRoutes from "../routes/convesation.routes.js";
import { notFoundMiddleware } from "../middlewares/notFound.middleware.js";
import { errorHandler } from "../middlewares/error.middleware.js";

const app: Application = express();

/** Register security, request logging, parsing, and cookie middleware. */
app.use(helmet());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParse());

// Keep this dependency-free so uptime pings still succeed when the DB or AI services are down.
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", message: "all good" });
});

// Mount authentication and conversation endpoints under the shared API prefix.
app.use("/api/auth", authRoutes);
app.use("/api/conversation", conversationRoutes);

// Handle unmatched routes before forwarding errors to the centralized handler.
app.use(notFoundMiddleware);

// Centralized error handling middleware
app.use(errorHandler);

export default app;
