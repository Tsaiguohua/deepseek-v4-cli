#!/usr/bin/env node

import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const DEFAULT_BASE_URL = "https://api.deepseek.com";
const MODEL_ALIASES = new Map([
  ["pro", "deepseek-v4-pro"],
  ["v4pro", "deepseek-v4-pro"],
  ["v4-pro", "deepseek-v4-pro"],
  ["deepseek-v4-pro", "deepseek-v4-pro"],
  ["flash", "deepseek-v4-flash"],
  ["v4flash", "deepseek-v4-flash"],
  ["v4-flash", "deepseek-v4-flash"],
  ["deepseek-v4-flash", "deepseek-v4-flash"],
]);

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  gray: "\x1b[90m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
};

const BANNER = [
  "██████╗ ███████╗███████╗██████╗ ███████╗███████╗███████╗██╗  ██╗",
  "██╔══██╗██╔════╝██╔════╝██╔══██╗██╔════╝██╔════╝██╔════╝██║ ██╔╝",
  "██║  ██║█████╗  █████╗  ██████╔╝███████╗█████╗  █████╗  █████╔╝ ",
  "██║  ██║██╔══╝  ██╔══╝  ██╔═══╝ ╚════██║██╔══╝  ██╔══╝  ██╔═██╗ ",
  "██████╔╝███████╗███████╗██║     ███████║███████╗███████╗██║  ██╗",
  "╚═════╝ ╚══════╝╚══════╝╚═╝     ╚══════╝╚══════╝╚══════╝╚═╝  ╚═╝",
];

function color(text, value) {
  return `${value}${text}${ANSI.reset}`;
}

function terminalSupportsColor() {
  return process.stdout.isTTY && process.env.NO_COLOR === undefined;
}

function paintBannerLine(line, index) {
  if (!terminalSupportsColor()) return line;
  const palette = [ANSI.cyan, ANSI.blue, ANSI.magenta];
  return color(line, palette[index % palette.length]);
}

function usage() {
  return `DeepSeek V4 CLI

Usage:
  ds chat
  ds pro "Explain async/await in JavaScript"
  ds flash --thinking "Compare DeepSeek and Gemini"
  ds --model pro --no-thinking "Write a PowerShell script"

Options:
  --model <pro|flash|model-id>   Model to use. Default: pro
  --thinking                     Enable thinking mode. Default: enabled
  --no-thinking                  Disable thinking mode
  --effort <high|max>            Reasoning effort for thinking mode. Default: high
  --max-tokens <number>          Max output tokens. Default: 4096
  --show-reasoning               Print reasoning_content before the final answer
  --base-url <url>               DeepSeek base URL. Default: https://api.deepseek.com
  --help                         Show this help

Environment:
  DEEPSEEK_API_KEY               Required API key
  DEEPSEEK_BASE_URL              Optional base URL override
`;
}

function normalizeModel(value) {
  const key = String(value || "pro").trim().toLowerCase();
  return MODEL_ALIASES.get(key) || value;
}

function parseArgs(argv) {
  const config = {
    mode: "once",
    model: "deepseek-v4-pro",
    thinking: true,
    effort: "high",
    maxTokens: 4096,
    showReasoning: false,
    baseUrl: process.env.DEEPSEEK_BASE_URL || DEFAULT_BASE_URL,
    prompt: [],
  };

  const args = [...argv];
  if (args[0] === "chat") {
    config.mode = "chat";
    args.shift();
  } else if (args[0] && MODEL_ALIASES.has(args[0].toLowerCase())) {
    config.model = normalizeModel(args.shift());
  }

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") {
      config.help = true;
    } else if (arg === "--model" || arg === "-m") {
      config.model = normalizeModel(args[++i]);
    } else if (arg === "--thinking") {
      config.thinking = true;
    } else if (arg === "--no-thinking") {
      config.thinking = false;
    } else if (arg === "--effort") {
      config.effort = args[++i] || "high";
    } else if (arg === "--max-tokens") {
      const value = Number.parseInt(args[++i], 10);
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error("--max-tokens must be a positive number.");
      }
      config.maxTokens = value;
    } else if (arg === "--show-reasoning") {
      config.showReasoning = true;
    } else if (arg === "--base-url") {
      config.baseUrl = (args[++i] || "").replace(/\/+$/, "");
    } else {
      config.prompt.push(arg);
    }
  }

  config.model = normalizeModel(config.model);
  config.effort = normalizeEffort(config.effort);
  config.prompt = config.prompt.join(" ").trim();
  return config;
}

function normalizeEffort(value) {
  const effort = String(value || "high").toLowerCase();
  if (effort === "max" || effort === "xhigh") return "max";
  if (effort === "high" || effort === "medium" || effort === "low") return "high";
  throw new Error("--effort must be high or max.");
}

function apiKey() {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) {
    throw new Error(
      "DEEPSEEK_API_KEY is not set. In PowerShell, run:\n" +
        '[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")\n' +
        "Then open a new PowerShell window."
    );
  }
  return key;
}

function makeRequestBody(config, messages) {
  const body = {
    model: config.model,
    messages,
    stream: false,
    thinking: { type: config.thinking ? "enabled" : "disabled" },
  };

  if (config.thinking) {
    body.reasoning_effort = config.effort;
  }

  if (config.maxTokens) {
    body.max_tokens = config.maxTokens;
  }

  return body;
}

async function callDeepSeek(config, messages) {
  const url = `${config.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(makeRequestBody(config, messages)),
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`DeepSeek returned non-JSON response (${response.status}): ${text}`);
  }

  if (!response.ok) {
    const message = data?.error?.message || JSON.stringify(data);
    throw new Error(`DeepSeek API error (${response.status}): ${message}`);
  }

  const message = data?.choices?.[0]?.message;
  if (!message) {
    throw new Error(`Unexpected DeepSeek response: ${JSON.stringify(data)}`);
  }

  return {
    reasoning: message.reasoning_content || "",
    content: message.content || "",
    usage: data.usage,
  };
}

function printHeader(config) {
  const thinkingLabel = config.thinking ? `${config.model} (${config.effort})` : "disabled";
  const thinkingColor = config.thinking ? ANSI.green : ANSI.yellow;
  const lines = [
    "",
    ...BANNER.map(paintBannerLine),
    "",
    `${color("Model", ANSI.bold)}          ${config.model}`,
    `${color("Thinking model", ANSI.bold)} ${color(thinkingLabel, thinkingColor)}`,
    `${color("Endpoint", ANSI.bold)}       ${config.baseUrl}`,
    `${color("Reasoning view", ANSI.bold)} ${config.showReasoning ? "shown" : "hidden"}`,
    "",
    `${color("Tips", ANSI.bold)} ${color("/model pro", ANSI.cyan)}  ${color("/model flash", ANSI.cyan)}  ${color("/thinking on|off", ANSI.cyan)}  ${color("/help", ANSI.cyan)}`,
    "",
  ];
  console.log(lines.join("\n"));
}

function printResponse(result, config) {
  if (config.showReasoning && result.reasoning) {
    console.log("\n[reasoning_content]");
    console.log(result.reasoning.trim());
    console.log("\n[final]");
  }
  console.log((result.content || "").trim());
  if (result.usage) {
    const total = result.usage.total_tokens ?? "?";
    console.error(`\n[tokens: ${total}]`);
  }
}

function formatElapsed(startedAt) {
  const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${seconds % 60}s`;
}

function clearLine() {
  if (!process.stderr.isTTY) return;
  process.stderr.write("\r\x1b[2K");
}

async function withThinkingIndicator(config, work) {
  const startedAt = Date.now();
  const label = config.thinking ? "thinking" : "waiting";
  const detail = config.thinking ? `${config.model} ${config.effort}` : config.model;
  const frames = ["·", "✦", "✧", "✶"];
  let frameIndex = 0;

  if (!process.stderr.isTTY) {
    process.stderr.write(`${label} with ${detail}...\n`);
    return await work();
  }

  const render = () => {
    const frame = frames[frameIndex % frames.length];
    frameIndex += 1;
    const text = `${frame} ${label} with ${detail}  ${formatElapsed(startedAt)}`;
    process.stderr.write(`\r${color(text, ANSI.gray)}`);
  };

  render();
  const timer = setInterval(render, 140);
  try {
    return await work();
  } finally {
    clearInterval(timer);
    clearLine();
  }
}

async function runOnce(config) {
  if (!config.prompt) {
    console.log(usage());
    return;
  }
  const messages = [{ role: "user", content: config.prompt }];
  apiKey();
  const result = await withThinkingIndicator(config, () => callDeepSeek(config, messages));
  printResponse(result, config);
}

function setConfigFromCommand(config, line) {
  const [command, ...parts] = line.slice(1).trim().split(/\s+/);
  const value = parts.join(" ");

  if (command === "model") {
    config.model = normalizeModel(value || "pro");
    printHeader(config);
  } else if (command === "thinking") {
    const enabled = /^(on|true|enabled|yes|1)$/i.test(value);
    const disabled = /^(off|false|disabled|no|0)$/i.test(value);
    if (!enabled && !disabled) {
      console.log("Use /thinking on or /thinking off");
      return false;
    }
    config.thinking = enabled;
    printHeader(config);
  } else if (command === "effort") {
    config.effort = normalizeEffort(value);
    printHeader(config);
  } else if (command === "reasoning") {
    const enabled = /^(on|true|show|yes|1)$/i.test(value);
    const disabled = /^(off|false|hide|no|0)$/i.test(value);
    if (!enabled && !disabled) {
      console.log("Use /reasoning on or /reasoning off");
      return false;
    }
    config.showReasoning = enabled;
    printHeader(config);
  } else if (command === "status") {
    printHeader(config);
  } else if (command === "help") {
    console.log(`Commands:
  /model pro|flash|deepseek-v4-pro|deepseek-v4-flash
  /thinking on|off
  /effort high|max
  /reasoning on|off
  /clear
  /status
  /exit`);
  } else {
    console.log(`Unknown command: /${command}. Try /help.`);
  }
  return false;
}

async function runChat(config) {
  printHeader(config);
  console.log("Type /help for commands, /exit to quit.\n");

  const rl = readline.createInterface({ input, output });
  let messages = [];

  try {
    while (true) {
      const line = (await rl.question("> ")).trim();
      if (!line) continue;
      if (line === "/exit" || line === "/quit") break;
      if (line === "/clear") {
        messages = [];
        console.log("conversation cleared");
        continue;
      }
      if (line.startsWith("/")) {
        setConfigFromCommand(config, line);
        continue;
      }

      messages.push({ role: "user", content: line });
      apiKey();
      const result = await withThinkingIndicator(config, () => callDeepSeek(config, messages));
      printResponse(result, config);

      // For normal multi-turn chat, DeepSeek recommends keeping only final content
      // from prior assistant turns and not carrying previous reasoning_content forward.
      messages.push({ role: "assistant", content: result.content });
      console.log("");
    }
  } finally {
    rl.close();
  }
}

async function main() {
  const config = parseArgs(process.argv.slice(2));
  if (config.help) {
    console.log(usage());
    return;
  }
  if (config.mode === "chat") {
    await runChat(config);
  } else {
    await runOnce(config);
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
