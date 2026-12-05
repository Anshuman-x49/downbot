import { MCPAdapter } from "@langchain/mcp-adapters";
import env from "../../config/env.js";

export const mcpAdapter = new MCPAdapter({
    servers: {
        tavily: {
            url: `https://mcp.tavily.com/mcp/?tavilyApiKey=${env.tavilyApiKey}`,
        }
    }
})