import type { Types } from "mongoose";
import { type IUser, userModel } from "../models/user.model.js";

interface createUserData {
  name: string;
  email: string;
  password?: string;
}

/** Creates a user document from registration data. */
async function createUser(userData: createUserData): Promise<IUser> {
  // Use Mongoose to validate the input and persist the new document.
  return await userModel.create(userData);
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

async function getUserById({
  userId,
  select,
}: {
  userId: Types.ObjectId | string;
  select?: string;
}) {
  const query = userModel.findById(userId);
  if (select) {
    query.select(select);
  }
  return await query.exec();
}

export { createUser, findUserByEmail, updateRefreshToken, getUserById };
