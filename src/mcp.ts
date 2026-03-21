import { createMCPClient } from "@ai-sdk/mcp";

export const mcpClient = async () =>
  await createMCPClient({
    transport: {
      type: "http",
      url: "http://localhost:3001/mcp",

      // optional: configure HTTP headers
      headers: { Authorization: "Bearer my-api-key" },

      // optional: provide an OAuth client provider for automatic authorization
      // authProvider: myOAuthClientProvider,

      // optional: reject redirect responses to prevent SSRF
      redirect: "error",
    },
  });
