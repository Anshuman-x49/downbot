/** @file Declares the public and protected authentication API endpoints. */
import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getUserController,
  userLoginController,
  userLogoutController,
  userRefreshTokenController,
  userRegisterController,
} from "../controllers/auth.controller.js";
import {
  userLoginValidator,
  userRefreshTokenValidator,
  userRegisterValidator,
} from "../validations/auth.validation.js";
import passport from "../config/passport.js";
import { setRefreshToken } from "../utils/auth/generateTokens.js";
import env from "../config/env.js";
import type { IUser } from "../models/user.model.js";

const router = Router();

/**
 * Starts Google OAuth and requests the user's profile and email.
 * @route GET /api/auth/google
 * @access public
 */
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
    session: false,
  }),
);

/**
 * Completes Google OAuth, sets the refresh-token cookie, and redirects the client.
 * @route GET /api/auth/google/callback
 * @access public
 */
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${env.clientUrl}/signin?error=google`,
  }),
  async (req, res) => {
    try {
      // Resolve the authenticated user ID from the Passport user object.
      const authenticatedUser = req.user as
        | (Pick<IUser, "_id"> & { userId?: IUser["_id"] })
        | undefined;
      const resolvedUserId =
        authenticatedUser?._id ?? authenticatedUser?.userId;

      if (!resolvedUserId) {
        throw new Error("Google authentication did not provide a user ID");
      }

      // Establish the refresh session; the client rebuilds its session from this cookie.
      await setRefreshToken({
        userId: resolvedUserId,
        res,
      });
      res.redirect(`${env.clientUrl}/conversation`);
    } catch (error) {
      // Send the user back to sign-in if session setup or the redirect fails.
      console.error(error);
      res.redirect(`${env.clientUrl}/signin?error=google`);
    }
  },
);

/**
 * Registers a new user.
 * @route POST /api/auth/register
 * @access public
 */
router.post("/register", userRegisterValidator, userRegisterController);

/**
 * Passes a validated login request to the login controller.
 * @route POST /api/auth/login
 * @access public
 */
router.post("/login", userLoginValidator, userLoginController);

/**
 * Returns the currently authenticated user.
 * @route GET /api/auth/getMe
 * @access private
 */
router.get("/getMe", authMiddleware, getUserController);

/**
 * Rotates the access and refresh tokens using the refresh-token cookie.
 * @route POST /api/auth/refreshToken
 * @access public
 */
router.post(
  "/refreshToken",
  userRefreshTokenValidator,
  userRefreshTokenController,
);

/**
 * Revokes the refresh session and clears the refresh-token cookie.
 * @route POST /api/auth/logout
 * @access private
 */
router.post("/logout", userLogoutController);

export default router;
