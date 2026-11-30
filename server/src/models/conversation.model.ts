import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      default: "New convertion",
    },
    lastMessage: {
      type: Date,
      default: null,
    },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "lastUpdate" } },
);

conversationSchema.index({ user: 1, lastMessage: 1 });

const conversationModel = mongoose.model("conversation", conversationSchema);

export default conversationModel;
