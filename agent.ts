import { z } from "npm:zod";
import {
  OpenAiChat,
  OpenAiModel,
  OpenAITool,
  WindowSlidingStrategy,
} from "./OpenAIModel.ts";
import { $ } from "npm:zx";
import { getInput, showConfirm, showLoader } from "./api/cliUtils.ts";

const model = OpenAiModel.createBasicOpenAI(
  Deno.env.get("OPENAI_API_KEY")!,
  "gpt-4o-mini"
);
const chat = new OpenAiChat(model.openai, model.modelName);

const getReposTool = new OpenAITool(
  "getRepos",
  "Get a list of all repositories of the user",
  z.object({}),
  async (_args) => {
    const repos = await $`gh repo list --limit 200 --source`.text();
    return { repos };
  }
);
getReposTool.setNeedsPermission(true);

const tools = [getReposTool] as const;

chat.addSystemMessage(
  `You are a helpful assistant that has access to these tools: ${getReposTool.name}.`
);

chat.setStrategy(new WindowSlidingStrategy(5));

const chatFilepath = await getInput("enter file to load from", {
  required: false,
});

if (chatFilepath) {
  const loader = showLoader("Loading chat history...");
  await chat.loadFromFile(chatFilepath);
  loader.succeed("successfully loaded chat history");
}

while (true) {
  const userPrompt = await getInput("Enter your prompt (q to quit)", {
    required: true,
  });
  if (userPrompt.trim().toLowerCase() === "q") {
    break;
  }
  if (!userPrompt) {
    console.log("no prompt provided");
    continue;
  }
  const response = await chat.promptWithTools(
    userPrompt,
    tools,
    async (tool) => {
      const permission = await showConfirm(
        `Do you want to use the ${tool.name} tool?`
      );
      return permission;
    }
  );

  console.log(response);
}

if (chatFilepath) {
  await chat.saveToFile(chatFilepath);
} else {
  const saveToFilepath = await getInput("enter file to save to", {
    required: true,
    schema: z.string().regex(/^[a-zA-Z0-9_-]+\.json$/),
  });
  await chat.saveToFile(saveToFilepath);
}
