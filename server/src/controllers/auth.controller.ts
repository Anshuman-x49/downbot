import type { CookieOptions, Request, Response } from "express";
import AppError from "../utils/api/AppError.js";
import {
  createUser,
  findUserByEmail,
  getUserById,
  updateRefreshToken,
} from "../dao/user.dao.js";
import { hash, verify } from "../utils/auth/Hash.js";
import generateAuthToken from "../utils/auth/generateTokens.js";
import type { Types } from "mongoose";
import { COOKIE_OPTIONS, verifyRefreshToken } from "../utils/auth/jwt.js";
import sendSuccess from "../utils/api/ApiResponse.js";

/** Checks for an existing account, stores the new user, and returns auth tokens. */
const userRegisterController = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  // Reject duplicate email addresses before creating an account.
  const isUserExists = await findUserByEmail({ email });
  if (isUserExists) {
    throw new AppError(400, "User already exist", [
      {
        path: "email",
        msg: "Email is already registered",
      },
    ]);
  }

  // Persist only the password hash, never the submitted password.
  const hashedPassword = await hash({ input: password });

  const user = await createUser({
    name,
    email,
    password: hashedPassword,
  });

  return generateAuthToken(user, res, 201, "User registered successfully");
};

/** Placeholder for the login flow. */
const userLoginController = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Explicitly select the password because the model hides it by default.
  const user = await findUserByEmail({ email, select: "+password" });
  if (!user || !user.password) {
    throw new AppError(400, "Invalid credentials", [
      {
        path: "email",
        msg: "Email not found",
      },
    ]);
  }

  // Compare the submitted password against the stored bcrypt hash.
  const isPasswordValid = await verify({
    userInput: password,
    userData: user.password,
  });

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid credentials", [
      {
        path: "password",
        msg: "Invalid email or password",
      },
    ]);
  }

  return generateAuthToken(user, res, 200, "User logged in successfully");
};

/** Validates the refresh cookie, checks its stored hash, and rotates both tokens. */
const userRefreshTokenController = async (req: Request, res: Response) => {
  const refreshToken: string = req.cookies?.refreshToken;

  let userId: Types.ObjectId | string;
  try {
    // Verify the token signature and expiry before trusting its user ID.
    ({ userId } = await verifyRefreshToken({ token: refreshToken }));
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError")
    ) {
      throw new AppError(401, "Invalid or expired refresh token", [
        {
          path: "refreshToken",
          msg: error.message,
        },
      ]);
    }
    throw error;
  }

  // Get the user from the database and check if the refresh token matches
  const user = await getUserById({ userId, select: "+refreshTokenHash" });
  if (!user || !user.refreshTokenHash) {
    throw new AppError(401, "Invalid refresh token", [
      {
        path: "refreshToken",
        msg: "Session expired or user not found",
      },
    ]);
  }

  const isTokenValid = await verify({
    userInput: refreshToken,
    userData: user.refreshTokenHash,
  });

  if (!isTokenValid) {
    // Invalidate refresh token in database
    await updateRefreshToken({ userId: user._id, refreshTokenHash: null });

    // Clear refresh token cookie
    res.clearCookie("refreshToken", COOKIE_OPTIONS as CookieOptions);

    throw new AppError(401, "Invalid refresh token", [
      {
        path: "refreshToken",
        msg: "Refresh token does not match active session",
      },
    ]);
  }

  // Reissue both tokens to rotate the refresh-token cookie and access token.
  return generateAuthToken(user, res, 200, "Refresh token rotate successfully");
};

const getUserController = async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) {
    throw new AppError(401, "Unauthorized");
  }

  const user = await getUserById({ userId });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return sendSuccess({
    res,
    statusCode: 200,
    message: "User details retrieved successfully",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    },
  });
};

const userLogoutController = async (req: Request, res: Response) => {
  const refreshToken: string = req.cookies?.refreshToken;

  let userId: Types.ObjectId | string;
  try {
    // Verify the token signature and expiry before trusting its user ID.
    ({ userId } = await verifyRefreshToken({ token: refreshToken }));
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError")
    ) {
      throw new AppError(401, "Invalid or expired refresh token", [
        {
          path: "refreshToken",
          msg: error.message,
        },
      ]);
    }
    throw error;
  }

  // Get the user from the database and check if the refresh token matches
  const user = await getUserById({ userId, select: "+refreshTokenHash" });
  if (!user || !user.refreshTokenHash) {
    throw new AppError(401, "Invalid refresh token", [
      {
        path: "refreshToken",
        msg: "Session expired or user not found",
      },
    ]);
  }

  const isTokenValid = await verify({
    userInput: refreshToken,
    userData: user.refreshTokenHash,
  });

  if (!isTokenValid) {
    // Invalidate refresh token in database
    await updateRefreshToken({ userId: user._id, refreshTokenHash: null });

    // Clear refresh token cookie
    res.clearCookie("refreshToken", COOKIE_OPTIONS as CookieOptions);

    throw new AppError(401, "Invalid refresh token", [
      {
        path: "refreshToken",
        msg: "Refresh token does not match active session",
      },
    ]);
  }

  // Invalidate refresh token in database
  await updateRefreshToken({ userId: user._id, refreshTokenHash: null });

  // Clear refresh token cookie
  res.clearCookie("refreshToken", COOKIE_OPTIONS as CookieOptions);

  sendSuccess({
    res,
    statusCode: 200,
    message: "User logged out successfully",
  });
};

export {
  userRegisterController,
  userLoginController,
  getUserController,
  userRefreshTokenController,
  userLogoutController,
};
