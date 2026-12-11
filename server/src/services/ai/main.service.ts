/** @file Configures the chat model used to generate conversation responses. */
import env from "../../config/env.js";
import { ChatOpenAI } from "@langchain/openai";
import { createAgent } from "langchain";
import { mcpAdapter } from "./mcp.service.js";
import { getUserContext, setUserContext } from "./memory.service.js";

const model = new ChatOpenAI({
  model: "command-a-plus-05-2026",
  apiKey: env.cohereApiKey,
  configuration: {
    baseURL: "https://api.cohere.ai/compatibility/v1",
  },
});

const tools = await mcpAdapter.listTools();

export const agent = createAgent({
  model,
  tools: [getUserContext, setUserContext, ...tools],
});
