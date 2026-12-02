/** @file Creates access and refresh tokens and returns the authentication response. */
import type { CookieOptions, Response } from "express";
import type { IUser } from "../../models/user.model.js";
import {
  COOKIE_OPTIONS,
  generateAccessToken,
  generateRefreshToken,
} from "./jwt.js";
import type { Types } from "mongoose";
import AppError from "../api/AppError.js";
import { hash } from "./Hash.js";
import { updateRefreshToken } from "../../DAO/user.dao.js";
import sendSuccess from "../api/ApiResponse.js";

/** User document shape required by the token-issuing helper. */
interface IUserWithObject extends IUser {
  _id: Types.ObjectId;
}

/** Stores a hashed refresh token and sends the raw token in a secure cookie. */
async function setRefreshToken({
  userId,
  res,
}: {
  userId: Types.ObjectId;
  res: Response;
}) {
  // Generate refresh token
  const refreshToken = await generateRefreshToken({ userId });

  // Hash the refresh token before storing it in the database
  const hashedRefreshToken = await hash({ input: refreshToken });

  // Update refresh token in the database
  await updateRefreshToken({ userId, refreshTokenHash: hashedRefreshToken });

  // Set refresh token in HTTP-only cookie
  res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS as CookieOptions);
}

/** Issues authentication tokens and returns the registered user's details. */
async function generateAuthToken(
  user: IUserWithObject,
  res: Response,
  statusCode: number,
  message: string,
) {
  if (!user) {
    // Do not issue credentials when there is no persisted user to associate them with.
    throw new AppError(500, "Cannot issue auth tokens without a user");
  }

  // Create the access token; the refresh token is sent separately in a cookie.
  const accessToken = await generateAccessToken({ userId: user._id });
  await setRefreshToken({ userId: user._id, res });

  return sendSuccess({
    res,
    statusCode,
    message,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      accessToken,
    },
  });
}

export { setRefreshToken, generateAuthToken };