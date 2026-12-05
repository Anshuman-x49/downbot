import { upsertContext, getUserContextById } from "../../DAO/context.dao.js";
import * as z from "zod";
import { tool } from "langchain";

export const getUserContext = tool(
  async (_state, config) => {
    const userId: string = config.configurable.userId;
    return await getUserContextById({ userId });
  },
  {
    name: "getUserContext",
    description: `Use this to get the current user context.`,
    schema: z.object({}),
  },
);

export const setUserContext = tool(
  async ({ context }, config) => {
    const userId: string = config.configurable.userId;
    return await upsertContext({ context, userId });
  },
  {
    name: "setUserContext",
    description: `
        Use this to create or update the current user context.
        use this tool:
        - When you know something new about the user that will last long for days/weeks/months/years.
        - When you want to persist user-specific information across sessions.
        `,
    schema: z.object({ context: z.string() }),
  },
);
