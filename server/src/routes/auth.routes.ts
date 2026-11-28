import { Router } from "express";
import {
  userLoginController,
  userRegisterController,
} from "../controllers/auth.controller.js";
import {
  userLoginValidator,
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

export default router;
