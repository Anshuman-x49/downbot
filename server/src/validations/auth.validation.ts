import { body } from "express-validator";
import { validationMiddleware } from "../middlewares/validation.middleware.js";

/** Validates the name, email, and password in registration requests. */
const userRegisterValidator = [
  body("name")
    .exists()
    .withMessage("Name is required")
    .bail()
    .isLength({ min: 3 })
    .withMessage("Name must be at least 3 characters long"),

  body("email")
    .exists()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Email is invalid")
    .normalizeEmail(),

  body("password")
    .exists()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  validationMiddleware,
];

/** Validates the email and password in login requests. */
const userLoginValidator = [
  body("email")
    .exists()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Email is invalid")
    .normalizeEmail(),

  body("password")
    .exists()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  validationMiddleware,
];

export {
    userRegisterValidator,
    userLoginValidator
}
