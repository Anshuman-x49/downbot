import mongoose from "mongoose";

const contextSchema = new mongoose.Schema(
  {
    context: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const contextModel = mongoose.model("context", contextSchema);
