/** @file Establishes the application's connection to MongoDB. */
import mongoose from "mongoose";
import env from "./env.js";

/** Attempts to connect Mongoose to the configured MongoDB database. */
const connectDB = async () => {
  try {
    if (typeof env.mongoUri !== "string") {
      throw new Error("MongoDB URI is not configured");
    }
    // Establish the connection before reporting it as successful.
    await mongoose.connect(env.mongoUri);
    console.log("Connected to MongoDB");
  } catch (error) {
    // Keep connection failures visible for startup troubleshooting.
    console.error("Error connecting to MongoDB:", error);
    // Rethrow so the caller (server.ts) can exit instead of serving with a broken DB.
    throw error;
  }
};

export default connectDB;
