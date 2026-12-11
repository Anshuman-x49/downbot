import { contextModel } from "../models/context.model.js";

export async function upsertContext({
    context, userId,
}: {
    context: string;
    userId: string;
}): Promise<void> {
  return await contextModel.findOneAndUpdate(
    { user: userId },
    { context },
    { upsert: true, new: true },
  );
}

export async function getUserContextById({
  userId,
}: {
  userId: string;
}): Promise<string | null> {
  return await contextModel.findOne({ user: userId });
}
