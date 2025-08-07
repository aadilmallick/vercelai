import ora from "npm:ora";
import { pastel } from "npm:gradient-string";
import figlet from "npm:figlet";
import inquirer from "npm:inquirer";
import { input, confirm as confirmPrompt } from "npm:@inquirer/prompts";
import process from "node:process";
import { z } from "npm:zod";

export async function showQuickPick<T extends readonly string[]>(
  choices: T,
  message?: string,
  defaultChoice?: T[number]
) {
  const result = await inquirer.prompt({
    name: "selection",
    type: "list",
    message: message ?? "Choose an option:",
    choices,
    default: () => {
      return defaultChoice ?? choices[0];
    },
  });
  return result.selection as T[number];
}

// Multi-select checkbox
export async function showMultiSelect<T extends readonly string[]>(
  choices: T,
  message?: string,
  defaultChoices?: T[number][]
) {
  const result = await inquirer.prompt({
    name: "selections",
    type: "checkbox",
    message: message ?? "Select options (use space to select):",
    choices,
    default: defaultChoices ?? [],
  });
  return result.selections as T[number][];
}

// Text input with validation
export async function showTextInput(
  message?: string,
  defaultValue?: string,
  validator?: (input: string) => boolean | string
) {
  const result = await inquirer.prompt({
    name: "input",
    type: "input",
    message: message ?? "Enter text:",
    default: defaultValue,
    validate: validator
      ? (input: string) => {
          const validation = validator(input);
          return validation === true ? true : validation || "Invalid input";
        }
      : undefined,
  });
  return result.input as string;
}

// Password input (hidden)
export async function showPasswordInput(
  message?: string,
  validator?: (input: string) => boolean | string
) {
  const result = await inquirer.prompt({
    name: "password",
    type: "password",
    message: message ?? "Enter password:",
    mask: "*",
    validate: validator
      ? (input: string) => {
          const validation = validator(input);
          return validation === true ? true : validation || "Invalid password";
        }
      : undefined,
  });
  return result.password as string;
}

// Yes/No confirmation
export async function showConfirm(
  message?: string,
  defaultValue: boolean = false
) {
  const result = await inquirer.prompt({
    name: "confirmed",
    type: "confirm",
    message: message ?? "Continue?",
    default: defaultValue,
  });
  return result.confirmed as boolean;
}

// Number input with validation
export async function showNumberInput(message?: string, defaultValue?: number) {
  const result = await inquirer.prompt({
    name: "number",
    type: "number",
    message: message ?? "Enter a number:",
    default: defaultValue,
  });
  return result.number as number;
}

// Editor input (opens system editor)
export async function showEditor(message?: string, defaultValue?: string) {
  const result = await inquirer.prompt({
    name: "content",
    type: "editor",
    message: message ?? "Enter content (will open editor):",
    default: defaultValue,
  });
  return result.content as string;
}

// Raw list (numbered options)
export async function showNumberedList<T extends readonly string[]>(
  choices: T,
  message?: string,
  defaultChoice?: T[number]
) {
  const result = await inquirer.prompt({
    name: "selection",
    type: "rawlist",
    message: message ?? "Choose an option:",
    choices,
    default: () => {
      return defaultChoice ?? choices[0];
    },
  });
  return result.selection as T[number];
}

// Complex form builder
export async function showForm<T extends Record<string, any>>(
  fields: Array<{
    name: keyof T;
    type: "input" | "password" | "confirm" | "list" | "checkbox" | "number";
    message: string;
    choices?: readonly string[];
    default?: any;
    validate?: (input: any) => boolean | string;
  }>
) {
  const questions = fields.map((field) => ({
    name: field.name as string,
    type: field.type,
    message: field.message,
    choices: field.choices,
    default: field.default,
    validate: field.validate
      ? (input: any) => {
          const validation = field.validate!(input);
          return validation === true ? true : validation || "Invalid input";
        }
      : undefined,
  }));

  const result = await inquirer.prompt(questions);
  return result as T;
}

// Utility: Conditional questions
export async function showConditional<T>(
  condition: () => Promise<boolean>,
  questionIfTrue: () => Promise<T>,
  questionIfFalse?: () => Promise<T>
): Promise<T | undefined> {
  const shouldAsk = await condition();
  if (shouldAsk) {
    return await questionIfTrue();
  } else if (questionIfFalse) {
    return await questionIfFalse();
  }
  return undefined;
}

export async function getConfirm(message: string) {
  const result = await confirmPrompt({
    message,
  });
  return result;
}

export async function getInput(
  message: string,
  { required = true, schema }: { required?: boolean; schema?: z.ZodString }
) {
  const result = await input({
    message,
    validate: (input) => {
      if (!required && input.trim() === "") {
        return true;
      }
      if (!schema) {
        return true;
      }
      const parsed = schema?.safeParse(input);
      if (parsed.success) {
        return true;
      }
      return false;
    },
    required,
  });
  return result;
}

export const showLoader = (text: string) => {
  const spinner = ora({
    text,
    color: "cyan",
  }).start();

  return {
    stop: () => spinner.stop(),
    succeed: (text?: string) => spinner.succeed(text),
    fail: (text?: string) => spinner.fail(text),
    update: (text: string) => (spinner.text = text),
  };
};

export function gradientText(text: string) {
  return new Promise((resolve, reject) => {
    figlet(text, (err: unknown, data: string) => {
      console.log(pastel.multiline(data));
      resolve(data);
    });
  });
}

export const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export function* getTextChunks(text: string, chunkSize: number) {
  let startIndex = 0;
  const stopIndex = text.length;
  while (startIndex < stopIndex) {
    yield text.slice(startIndex, startIndex + chunkSize);
    startIndex += chunkSize;
  }
  return;
}

export class TextStreamer {
  constructor(private delayMs: number, private chunkSize = 1) {}

  async stream(text: string) {
    // let startIndex = 0;
    // const stopIndex = text.length;
    const generator = getTextChunks(text, this.chunkSize);

    for (const chunk of generator) {
      process.stdout.write(chunk);
      await delay(this.delayMs);
    }
    console.log();
  }
}
