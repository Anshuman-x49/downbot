import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getUserController,
  userLoginController,
  userRefreshTokenController,
  userRegisterController,
} from "../controllers/auth.controller.js";
import {
  userLoginValidator,
  userRefreshTokenValidator,
  userRegisterValidator,
} from "../validations/auth.validation.js";

const router = Router();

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

export default router;
