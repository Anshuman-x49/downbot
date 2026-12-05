/** @file Configures the chat model used to generate conversation responses. */
import { ChatGroq } from "@langchain/groq";
import env from "../../config/env.js";
import { createAgent } from "langchain";
import { mcpAdapter } from "./mcp.service.js";
import { getUserContext, setUserContext } from "./memory.service.js";

const model = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: env.groqApiKey,
});

const tools = await mcpAdapter.listTools();

export const agent = createAgent({
  model,
  tools: [getUserContext, setUserContext, ...tools],
});
