/** @file Provides database operations for user accounts and refresh-token state. */
import type { Types } from "mongoose";
import { type IUser, userModel } from "../models/user.model.js";

/** Data accepted when creating a user account. */
interface createUserData {
  name: string;
  email: string;
  password?: string;
  authProvider?: "local" | "google";
  googleId?: string;
}

/** Creates a user document from registration data. */
async function createUser(userData: createUserData): Promise<IUser> {
  // Use Mongoose to validate the input and persist the new document.
  return await userModel.create(userData);
}

/** Finds a user by their Google ID. */
async function findUserByGoogleId(googleId: string): Promise<IUser | null> {
  const query = userModel.findOne({ googleId });
  return await query.exec();
}

/** Finds a user by email, optionally selecting additional fields. */
async function findUserByEmail({
  email,
  select,
}: {
  email: string;
  select?: string;
}): Promise<IUser | null> {
  const query = userModel.findOne({ email });
  if (select) {
    // Allow callers to opt in to fields hidden by the schema, such as passwords.
    query.select(select);
  }
  // Execute the query here so the DAO returns its result rather than a query builder.
  return await query.exec();
}

/** Saves the current refresh-token hash for a user. */
async function updateRefreshToken({
  userId,
  refreshTokenHash,
}: {
  userId: Types.ObjectId | string;
  refreshTokenHash: string | null;
}): Promise<IUser | null> {
  // Return the updated document so callers can work with its current values.
  return await userModel
    .findByIdAndUpdate(
      userId,
      { refreshTokenHash },
      { returnDocument: "after" },
    )
    .exec();
}

/** Finds a user by ID, optionally selecting fields hidden by the schema. */
async function getUserById({
  userId,
  select,
}: {
  userId: Types.ObjectId | string;
  select?: string;
}) {
  // Look up the account identified by the refresh token's user ID.
  const query = userModel.findById(userId);
  if (select) {
    // Select the hidden refresh-token hash so the controller can compare it.
    query.select(select);
  }
  // Execute the query and return the user document, or null if it is missing.
  return await query.exec();
}

export { createUser, findUserByEmail, findUserByGoogleId, updateRefreshToken, getUserById };
