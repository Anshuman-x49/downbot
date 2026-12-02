/** @file Defines and exports the Mongoose user document model. */
import mongoose from "mongoose";

/** Fields stored for each application user. */
interface IUser extends mongoose.Document {
  name: string;
  email: string;
  password?: string;
  refreshTokenHash?: string | null;
  authProvider: "local" | "google";
  googleId?: string;
}

/** Mongoose schema defining user fields and their validation rules. */
const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },
    password: {
      type: String,
      minlength: 6,
      select: false,
    },
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
    },
  },
  { timestamps: true },
);

const userModel = mongoose.model<IUser>("user", userSchema);

export { userModel };
export type { IUser };
