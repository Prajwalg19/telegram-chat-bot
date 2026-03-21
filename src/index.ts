import { Hono } from "hono";
import { Chat } from "chat";
import { createTelegramAdapter } from "@chat-adapter/telegram";
import { createRedisState } from "@chat-adapter/state-redis";
import { provider } from "./provider";
import { ToolLoopAgent, ToolSet } from "ai";
import { mcpClient } from "./mcp";

const app = new Hono();
// Initialize Chat SDK
const bot = new Chat({
  userName: process.env.TELEGRAM_BOT_USERNAME || "my-telegram-bot",
  adapters: {
    telegram: createTelegramAdapter(),
  },
  state: createRedisState(),
  fallbackStreamingPlaceholderText: "Thinking...",
});

bot.onNewMention(async (thread) => {
  await thread.subscribe();
  await thread.post("Hi, I am hopbox AI.");
});

bot.onSubscribedMessage(async (thread, message) => {
  try {
    await thread.startTyping();
    const mcpC = await mcpClient();
    const tools = (await mcpC.tools()) as unknown as ToolSet;
    const agent = new ToolLoopAgent({
      model: provider("gpt-oss:120b"),
      instructions: "You are a helpful assistant.",
      tools: tools,
    });

    const result = await agent.stream({
      prompt: message.text,
    });

    await thread.post(result.fullStream);
  } catch (error) {
    console.error("Error:", error);
    await thread.post(
      "Sorry, I encountered an error while processing your request.",
    );
  }
});

app.post("/webhook/telegram", async (c) => {
  const handler = bot.webhooks.telegram;
  if (!handler) {
    return c.text("Telegram adapter not configured", 404);
  }

  return handler(c.req.raw, {
    waitUntil: (task) => c.executionCtx?.waitUntil?.(task),
  });
});

export default app;
