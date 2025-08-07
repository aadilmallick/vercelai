import { z } from "npm:zod";
import { OpenAiChat, OpenAiModel, OpenAITool } from "./OpenAIModel.ts";

// const ollamaModel = OpenAiModel.createOllamaAI("llama3.2");
const openAi = OpenAiModel.createBasicOpenAI(Deno.env.get("OPENAI_API_KEY")!);
// const response = await ollamaModel.prompt("how are you?", []);
// console.log(response);

const weatherTool = new OpenAITool(
  "weather_tool",
  "gets the current weather in a specific city",
  z.object({
    city: z.string().describe("the city to get the weather for"),
  }),
  async (args) => {
    return {
      weatherResult: `the weather in ${args.city} is super sunny!`,
    };
  }
);

const chat = new OpenAiChat(openAi.openai, openAi.modelName);
chat.setMetadata(() => ({
  createdAt: new Date().toISOString(),
}));

chat.addSystemMessage(`you are a friendly assisant who has access to these tools: weather_tool. 
    Based on the chat history, which may include tool calls & results, answer the prompts appropriately`);
const response = await chat.promptWithTools(
  "what is the current weather in chicago?",
  [weatherTool]
);
console.log(response.content);
await chat.saveToFile("chat.json");
