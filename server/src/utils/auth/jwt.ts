/** @file Creates and verifies the application's access and refresh JWTs. */
import jwt from "jsonwebtoken";
import env from "../../config/env.js";
import type { Types } from "mongoose";

/** Cookie settings used when sending the refresh token to the client. */
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

/** Creates a short-lived access token for a user. */
async function generateAccessToken({
  userId,
}: {
  userId: Types.ObjectId | string;
}): Promise<string> {
  const secret = env.accessTokenSecret;
  if (secret === undefined) {
    throw new Error("Access token secret is not configured");
  }
  // Keep access tokens short-lived to limit exposure if one is leaked.
  return jwt.sign({ userId }, secret, { expiresIn: "15m" });
}

/** Creates a refresh token that can be used to renew authentication. */
async function generateRefreshToken({
  userId,
}: {
  userId: Types.ObjectId | string;
}): Promise<string> {
  const secret = env.refreshTokenSecret;
  if (secret === undefined) {
    throw new Error("Refresh token secret is not configured");
  }
  // Include the user ID as a claim for later refresh-token verification.
  return jwt.sign({ userId }, secret, { expiresIn: "7d" });
}

/** Verifies an access token and returns its user ID. */
async function verifyAccessToken({
  token,
}: {
  token: string;
}): Promise<{ userId: string }> {
  const secret = env.accessTokenSecret;
  if (secret === undefined) {
    throw new Error("Access token secret is not configured");
  }
  // Verify the signature and expiry before reading token claims.
  const decoded = jwt.verify(token, secret);
  if (
    typeof decoded === "object" &&
    decoded !== null &&
    typeof decoded.userId === "string"
  ) {
    return { userId: decoded.userId };
  } else {
    throw new Error("Invalid access token");
  }
}

/** Verifies a refresh token and returns its user ID. */
async function verifyRefreshToken({
  token,
}: {
  token: string;
}): Promise<{ userId: string }> {
  const secret = env.refreshTokenSecret;
  if (secret === undefined) {
    throw new Error("Refresh token secret is not configured");
  }
  // Verify the signature and expiry before reading token claims.
  const decoded = jwt.verify(token, secret);
  if (
    typeof decoded === "object" &&
    decoded !== null &&
    typeof decoded.userId === "string"
  ) {
    return { userId: decoded.userId };
  } else {
    throw new Error("Invalid refresh token");
  }
}

export {
  COOKIE_OPTIONS,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
