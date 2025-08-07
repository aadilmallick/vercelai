import {
  embeddingModels,
  models,
  VercelAI,
  VercelAIEmbedding,
  VercelAIFileCompletions,
} from "./VercelAI.ts";
import { Buffer } from "node:buffer";

// const { model, modelOptions } = models.get_lmstudio("google/gemma-3-12b");
// const localModel = new VercelAI(model, {
//   ...modelOptions,
//   hideThinking: true,
// });

// const { model: embeddingModel, modelOptions: embeddingModelOptions } =
//   embeddingModels.get_lmstudio("text-embedding-nomic-embed-text-v1.5");
// const lmStudioEmbeddings = new VercelAIEmbedding(embeddingModel, {
//   ...embeddingModelOptions,
// });

const { model: ollamaModel, modelOptions: ollamaModelOptions } =
  models.get_ollama("llama3.2:latest");
const ollama = new VercelAI(ollamaModel, {
  ...ollamaModelOptions,
});

async function generateText() {
  const text = await ollama.generateText("Hello, how are you?");
  console.log(text);
}

await generateText();

// async function getNearestNeighbors() {
//   const { createVectorStore, embeddings } = await lmStudioEmbeddings.embedMany([
//     "dog",
//     "cat",
//     "bird",
//     "fish",
//     "horse",
//     "rabbit",
//     "snake",
//     "tiger",
//   ]);
//   const vectorDatabase = createVectorStore();
//   const nearestNeighbors = await lmStudioEmbeddings.getNearestNeighbors(
//     "eagle",
//     3,
//     vectorDatabase
//   );
//   console.log(nearestNeighbors);
// }

// await getNearestNeighbors();

// const text = await localModel.generateText("Hello, how are you? /nothink");
// console.log(text);

// takes in a zod schema and returns a structured output object
// async function structuredOutputObjectGeneration() {
//   const systemPrompt = Deno.readTextFileSync("./structuredoutput.txt");
//   const prompt = `
//   z.Object({ name: z.string(), age: z.number() }) /nothink
//   `;
//   const response = await localModel.generateText(prompt, systemPrompt);
//   const parsedResponse = response
//     .replace("```json", "")
//     .replace("```", "")
//     .trim();
//   console.log(JSON.parse(parsedResponse));
// }

// await structuredOutputObjectGeneration();

// export const describeImage = async (imageUrl: string) => {
//   const base64 = await fetch(imageUrl)
//     .then((res) => res.arrayBuffer())
//     .then((buffer) => Buffer.from(buffer).toString("base64"));
//   const { text } = await generateText({
//     model: localModel.model,
//     system:
//       `You will receive an image. ` +
//       `Please create an alt text for the image. ` +
//       `Be concise. ` +
//       `Use adjectives only when necessary. ` +
//       `Do not pass 160 characters. ` +
//       `Use simple language. `,
//     messages: [
//       {
//         role: "user",
//         content: [
//           {
//             type: "image",
//             image: base64,
//           },
//         ],
//       },
//     ],
//   });

//   return text;
// };
