/** @file Defines request validation for conversation messages. */
import { body } from "express-validator";
import validationMiddleware from "../middlewares/validation.middleware.js";

/** Validates the message content and optional conversation ID. */
const conversationValidator = [
  body("content")
    .exists()
    .withMessage("Content is required")
    .bail()
    .isString()
    .withMessage("Content must be string")
    .bail()
    .custom((value) => value.trim().length > 0)
    .withMessage("Message content cannot be empty"),

  body("conversation")
    .optional({ values: "null" })
    .isMongoId()
    .withMessage("Conversation must be a valid id"),

  validationMiddleware,
];

export { conversationValidator };
