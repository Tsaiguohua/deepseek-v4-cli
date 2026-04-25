# DeepSeek V4 CLI

English | [中文](#中文)

A small local command line client for DeepSeek V4. It supports:

- `deepseek-v4-pro`
- `deepseek-v4-flash`
- thinking mode on/off
- reasoning effort `high` and `max`
- interactive chat and one-shot prompts
- a visible thinking indicator with elapsed time

It does not include or store any API key. Each user provides their own
`DEEPSEEK_API_KEY`.

## Requirements

- Node.js 20 or newer
- npm, which is installed together with Node.js
- Git, only needed if you install from a cloned GitHub repo
- A DeepSeek API key

Check Node.js and npm:

```powershell
node --version
npm --version
```

If either command is missing, install Node.js from <https://nodejs.org/>.

## Install From A Cloned Repo

You do not need an npm account for this.

```powershell
git clone https://github.com/YOUR_NAME/deepseek-v4-cli.git
cd deepseek-v4-cli
npm install -g .
```

Then set your API key:

```powershell
[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")
```

Close and reopen the terminal so the new environment variable is loaded.

Verify the installation:

```powershell
ds --help
ds chat
```

## Install From A Local Package File

If someone sends you a `.tgz` package file, you still do not need an npm
account. Open PowerShell in the folder containing the `.tgz` file and run:

```powershell
npm install -g .\deepseek-v4-cli-0.1.0.tgz
```

Then set your API key:

```powershell
[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")
```

Close and reopen the terminal, then run:

```powershell
ds --help
ds chat
```

## API Key

The CLI reads your API key from `DEEPSEEK_API_KEY`.

PowerShell, persistent user setting:

```powershell
[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")
```

PowerShell, current terminal only:

```powershell
$env:DEEPSEEK_API_KEY="sk-your-key"
```

If VS Code terminal cannot find the key, restart all VS Code windows after
setting the user environment variable.

## Usage

Interactive chat, defaulting to `deepseek-v4-pro` with thinking mode enabled:

```powershell
ds chat
```

One-shot prompts:

```powershell
ds pro "Explain async/await in JavaScript"
ds flash "Write a Python hello world"
ds pro --thinking "Compare DeepSeek and Gemini"
ds pro --no-thinking "Quickly explain HTTP 404"
ds flash --thinking --max-tokens 8192 "Write a longer architecture plan"
```

Show full help:

```powershell
ds --help
```

## Chat Commands

Use these commands inside `ds chat`:

```text
/model pro
/model flash
/thinking on
/thinking off
/effort high
/effort max
/reasoning on
/reasoning off
/clear
/status
/help
/exit
```

Command meanings:

- `/model pro` switches to `deepseek-v4-pro`.
- `/model flash` switches to `deepseek-v4-flash`.
- `/thinking on` enables thinking mode.
- `/thinking off` disables thinking mode for faster normal answers.
- `/effort high` uses normal high thinking effort.
- `/effort max` uses maximum thinking effort.
- `/reasoning on` shows returned `reasoning_content` before the final answer.
- `/reasoning off` hides `reasoning_content` and prints only the final answer.
- `/clear` clears the current conversation history.
- `/status` shows the current model, thinking mode, endpoint, and reasoning view.
- `/help` shows the chat command list.
- `/exit` exits chat.

## Defaults

```text
model = deepseek-v4-pro
thinking = on
effort = high
max_tokens = 4096
reasoning view = hidden
endpoint = https://api.deepseek.com
```

By default, the CLI prints only the final answer. Use `--show-reasoning` or
`/reasoning on` if you explicitly want to inspect DeepSeek's returned
`reasoning_content`.

While a request is running, the CLI shows a small thinking indicator with the
active model, thinking effort, and elapsed time.

## npm Account?

You only need an npm account if you want to publish this package to the public
npm registry so other people can install it with:

```powershell
npm install -g deepseek-v4-cli
```

For GitHub clone installs or local `.tgz` package installs, nobody needs an npm
account.

## Uninstall

If installed globally with npm:

```powershell
npm uninstall -g deepseek-v4-cli
```

If you installed from a local package whose name was changed, check the package
name first:

```powershell
npm list -g --depth=0
```

## Safety

This CLI only reads `DEEPSEEK_API_KEY` and sends requests to DeepSeek's
`/chat/completions` endpoint. It does not modify OpenAI Codex, x-cmd, shell
profiles, or system configuration.

---

# 中文

[English](#deepseek-v4-cli) | 中文

这是一个轻量的本地 DeepSeek V4 命令行客户端，支持：

- `deepseek-v4-pro`
- `deepseek-v4-flash`
- thinking 模式开启/关闭
- reasoning effort：`high` 和 `max`
- 交互式聊天和单次提问
- 带耗时显示的 thinking 状态提示

本工具不会内置或保存任何 API key。每个用户都需要使用自己的
`DEEPSEEK_API_KEY`。

## 环境要求

- Node.js 20 或更新版本
- npm，安装 Node.js 时会一起安装
- Git，只有从 GitHub clone 安装时才需要
- DeepSeek API key

检查 Node.js 和 npm：

```powershell
node --version
npm --version
```

如果命令不存在，请先从 <https://nodejs.org/> 安装 Node.js。

## 从 GitHub Clone 后安装

这种方式不需要 npm 账号。

```powershell
git clone https://github.com/YOUR_NAME/deepseek-v4-cli.git
cd deepseek-v4-cli
npm install -g .
```

然后设置你的 API key：

```powershell
[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")
```

关闭并重新打开终端，让新的环境变量生效。

验证安装：

```powershell
ds --help
ds chat
```

## 从本地安装包安装

如果别人把 `.tgz` 安装包发给你，也不需要 npm 账号。打开 `.tgz`
所在目录的 PowerShell，然后运行：

```powershell
npm install -g .\deepseek-v4-cli-0.1.0.tgz
```

然后设置你的 API key：

```powershell
[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")
```

关闭并重新打开终端，然后运行：

```powershell
ds --help
ds chat
```

## API Key

CLI 会从 `DEEPSEEK_API_KEY` 读取你的 API key。

PowerShell，用户级持久设置：

```powershell
[Environment]::SetEnvironmentVariable("DEEPSEEK_API_KEY", "sk-your-key", "User")
```

PowerShell，仅当前终端有效：

```powershell
$env:DEEPSEEK_API_KEY="sk-your-key"
```

如果 VS Code 终端读不到 key，在设置用户级环境变量后，关闭所有 VS Code
窗口并重新打开。

## 使用方法

交互式聊天默认使用 `deepseek-v4-pro`，并开启 thinking 模式：

```powershell
ds chat
```

单次提问：

```powershell
ds pro "Explain async/await in JavaScript"
ds flash "Write a Python hello world"
ds pro --thinking "Compare DeepSeek and Gemini"
ds pro --no-thinking "Quickly explain HTTP 404"
ds flash --thinking --max-tokens 8192 "Write a longer architecture plan"
```

查看完整帮助：

```powershell
ds --help
```

## 聊天内命令

在 `ds chat` 里可以使用这些命令：

```text
/model pro
/model flash
/thinking on
/thinking off
/effort high
/effort max
/reasoning on
/reasoning off
/clear
/status
/help
/exit
```

命令说明：

- `/model pro` 切换到 `deepseek-v4-pro`。
- `/model flash` 切换到 `deepseek-v4-flash`。
- `/thinking on` 开启 thinking 模式。
- `/thinking off` 关闭 thinking 模式，适合更快的普通回答。
- `/effort high` 使用常规高强度 thinking。
- `/effort max` 使用最高强度 thinking。
- `/reasoning on` 在最终回答前显示返回的 `reasoning_content`。
- `/reasoning off` 隐藏 `reasoning_content`，只显示最终回答。
- `/clear` 清空当前对话上下文。
- `/status` 显示当前模型、thinking 状态、endpoint 和 reasoning 显示状态。
- `/help` 显示聊天命令列表。
- `/exit` 退出聊天。

## 默认配置

```text
model = deepseek-v4-pro
thinking = on
effort = high
max_tokens = 4096
reasoning view = hidden
endpoint = https://api.deepseek.com
```

默认情况下，CLI 只显示最终回答。如果你明确想查看 DeepSeek 返回的
`reasoning_content`，可以使用 `--show-reasoning` 或在聊天里输入
`/reasoning on`。

请求运行时，CLI 会显示一个小型 thinking 指示器，包括当前模型、thinking
强度和等待耗时，方便判断它是在思考还是卡住了。

## 需要 npm 账号吗？

只有当你想把这个包发布到 npm 官方仓库，让别人这样安装时，才需要 npm 账号：

```powershell
npm install -g deepseek-v4-cli
```

如果只是从 GitHub clone 后安装，或者把 `.tgz` 文件发给别人本地安装，都不需要
npm 账号。

## 卸载

如果是通过 npm 全局安装：

```powershell
npm uninstall -g deepseek-v4-cli
```

如果你改过包名，可以先查看全局安装列表：

```powershell
npm list -g --depth=0
```

## 安全说明

这个 CLI 只读取 `DEEPSEEK_API_KEY`，并向 DeepSeek 的 `/chat/completions`
接口发送请求。它不会修改 OpenAI Codex、x-cmd、shell profile 或系统配置。
