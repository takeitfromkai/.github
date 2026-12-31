<p><a href="https://github.com/takeitfromkai/.github/blob/main/profile/README.ru.md"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/language_en_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/language_en.svg" width="27%" alt="English · Русский (switch to Russian)" /></picture></a><a href="https://t.me/whybabyfvce"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_en_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_en.svg" width="41%" alt="Message me on Telegram" /></picture></a><a href="https://x.com/whybabyface"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_en_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_en.svg" width="32%" alt="Contact on X" /></picture></a></p>

<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/stack_en_mobile.png">
  <img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/stack_en.png" alt="On Kai’s card “Your agent’s slop is your setup”, a king holds his hand beneath the Python logo as Kai explains how he sets up AI agents so you get verified results, not slop, checks that tests call the changed function, limits subagents’ writes to assigned folders and uses shared memory so Codex, Pi and ZCode can read decisions saved in Claude Code, alongside TypeScript, Blood, C++, Rust, Swift, Node.js, React, FastAPI, Docker, Redis, SQLite and TanStack, DeepSeek Harness plugins and evals, a custom ZCode fork, Claude Code hooks and /swarm, Hermes guardrail plugins, Codex memory and Git hooks, ACP, LSP, MCP and Claude Agent SDK for integration, agent-browser, Browser Use, Cua Driver, Ardia, Playwright and Accessibility API for browser and macOS window control on Mac, Blender, FFmpeg, Remotion, Metal, DaVinci Resolve and OpenCV for video and graphics, pytest, Vitest, V8 coverage and git patch-id for verification, plus Zig and Anthropic’s Rattle, which he’s learning.">
</picture>

**If your team has to double-check every change an agent makes, show me one it got wrong.** I'll help you decide which checks to automate and which need human judgment.

<p align="center"><a href="https://t.me/whybabyfvce"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_en_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_en.svg" width="41%" alt="Message me on Telegram" /></picture></a><a href="https://x.com/whybabyface"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_en_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_en.svg" width="32%" alt="Contact on X" /></picture></a></p>

## What went wrong and how I fixed it

- **The agent said “done” after testing the wrong functions.** My harness marks a fix as unproven unless every changed function runs in a passing test. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/changed-code-ran.md)
- **I’d settle a question with one agent, then another would follow the old rule.** Claude Code, Codex, Pi, ZCode and Antigravity now read the same project notes at startup. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/memory.md)
- **A cleanup command could delete files outside the project.** My guard checks commands before they run and blocks those deletions when it detects them. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/shell-guard.md)
- **Two agents could overwrite each other's edits.** If a file changes after an agent reads it, my Pi extension makes the agent reread it before editing. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/edit.md)
- **What if the server crashes while launching an agent?** Each launch has an ID. Before retrying, the system checks whether the job already started. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/launch.md)
- **In a long chat, replies took 26 seconds to start.** Each request included 46 large screenshots. With 10 smaller ones, the wait fell to 2 seconds. My extension removes old screenshots in batches. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/context.md)
- **A subagent could edit unrelated files.** In my Pi extension, the macOS sandbox limits writes by the subagent and its scripts to approved folders. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/sandbox.md)
- **Gemini failed after a tool call.** I fixed the adapter that was dropping a field Gemini needed in the next request. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/context.md#each-model-gets-its-own-settings)

## Who decides what to click?

I set the goal. The agent chooses its next step based on what it sees. It can use agent-browser or Browser Use on the web and Cua Driver in Mac apps.

Once a person approves a post, a script can publish it on X. It checks the account, clicks Publish and looks for the post. If the result is unclear, it stops to avoid a duplicate. [How it works](https://github.com/takeitfromkai/.github/blob/main/profile/docs/browser.md)

## Systems I've worked on

**Video production.** My platform helps find ideas, produce videos and track results. It recorded 327 posts by December 2026.

**YouTube.** My co-founder and I work on video production together. I built the dashboard, worked on narration and added render queue recovery. I match drops in audience retention to lines in the transcript.

**Notes.** I ported an open-source notes server to Rust. In one test, [idle memory fell from 84 MB to 3 MB](https://github.com/takeitfromkai/.github/blob/main/profile/docs/rust-port.md).

**Window management.** On my Mac, four desktop-switch handlers took about 163 ms combined. After the rewrite, a single call took 12 ms.

## For engineers

A failed `cd` can turn a cleanup into a deletion in the wrong directory. Here’s how my shell guard treats these commands.

```text
BLOCK  cd build; rm -rf *
allow  cd build && rm -rf *
BLOCK  rm -rf "$DIR/"
allow  rm -rf "${DIR:?}/"
BLOCK  bash -c 'rm -rf ~'
allow  git commit -m "rm -rf ~"
```

If `build` is missing, the first command still runs `rm` in the current directory. In the second, `&&` stops it from running.

I fed 9,461 commands from my agents' logs to both versions of the guard without executing the commands again.

| | Old regexes | Parser |
|---|---:|---:|
| Alerts | 13 | 13 |
| False positives under the rule | 13 | 0 |

All 13 commands the parser flagged violated the rule. Most targeted the agent's own folders outside the project. The regexes missed them all.

The parser takes 1,330 lines of code instead of twenty, yet it still can't see what the script in `python3 x.py` does. In a separate test, 27 of 60 commands designed to fool the guard got through. That's why I also sandbox subagents in Pi. [Method, code and limitations](https://github.com/takeitfromkai/.github/blob/main/profile/docs/shell-guard.md)

| Technology | What it solves |
|---|---|
| `sys.monitoring`, V8 coverage | [Which functions each test actually called](https://github.com/takeitfromkai/.github/blob/main/profile/docs/changed-code-ran.md) · [Example code](https://github.com/takeitfromkai/.github/blob/main/profile/same-line.mjs) |
| Reverting fixes one at a time | [Will the agent's test fail if the bug returns?](https://github.com/takeitfromkai/.github/blob/main/profile/docs/retry-test.md) · [Example code](https://github.com/takeitfromkai/.github/blob/main/profile/replay.mjs) |
| SQLite FTS5, `SessionStart` | [How drafts stay out of search and startup notes](https://github.com/takeitfromkai/.github/blob/main/profile/docs/memory.md) |
| Prompt caching | [Why I drop old screenshots five at a time](https://github.com/takeitfromkai/.github/blob/main/profile/docs/context.md) |
| macOS sandbox, `kill -0` | [How I limit writes and find processes a subagent left running](https://github.com/takeitfromkai/.github/blob/main/profile/docs/sandbox.md) |
| `O_EXLOCK`, inodes | [Two agents editing one file](https://github.com/takeitfromkai/.github/blob/main/profile/docs/edit.md) |
| `flock`, `fsync`, process start time | [After a crash: which agent is still running?](https://github.com/takeitfromkai/.github/blob/main/profile/docs/launch.md) |
| CDP, `flock` | [When to stop instead of clicking Publish again](https://github.com/takeitfromkai/.github/blob/main/profile/docs/browser.md) |
| MCP, Rust | [How the old server can undo changes made by the new one](https://github.com/takeitfromkai/.github/blob/main/profile/docs/rust-port.md) |
| Stratified exact test | [How I account for differences between accounts](https://github.com/takeitfromkai/.github/blob/main/profile/docs/rule-statistics.md) |
| Character timestamps | [Why speech cut off despite HTTP 200](https://github.com/takeitfromkai/.github/blob/main/profile/docs/voice.md) |

My ZCode fork and Pi extension share checks for tool calls and completed work. In Pi, I could add them through the public API without maintaining a fork.

## Open source

[shrink-claude-chats](https://github.com/takeitfromkai/shrink-claude-chats) removes images from old Claude Code chats. In a test on copies of 60 chats, their total size fell from 638 MB to 290 MB.

[Icon credits and licenses](https://github.com/takeitfromkai/.github/blob/main/profile/docs/credits.md)
