import type { Request, Response } from "express";
import AppError from "../utils/api/AppError.js";
import { createUser, findUserByEmail } from "../dao/user.dao.js";
import { hash, verify } from "../utils/auth/Hash.js";
import generateAuthToken from "../utils/auth/generateTokens.js";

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

export { userRegisterController, userLoginController };
