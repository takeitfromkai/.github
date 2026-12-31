[Kai](../README.md) / Context · [Русский](context.ru.md)

# What the model sees, and what it costs to change it

A provider caches the start of a request. Change something near the top and everything below it is processed again. So I decide not only what goes into the context, but where it goes and when it leaves.

## The prompt is made of sections

The Pi extension doesn't write one long prompt. It fills named sections: working rules, rules for tool calls, task constraints, verification, memory, notes for this run. Pi compares them with what the model already has and appends a system message with the changed ones only. The beginning stays as it was.

In DeepSeek Harness, a skill picked for the task arrives as a new message at the end, for the same reason.

After compaction the summary can lose the point of the work. The extension keeps a journal outside the conversation and gives back three things on the next turn: the goal, the acceptance criteria and the result of the last check.

## 46 screenshots

An agent that checks its own pages takes a lot of screenshots, and each one goes out again with every request.

| In every request | First token |
|---|---:|
| 46 screenshots, 1.1 MB each | 26 s |
| 10 smaller screenshots | 2 s |

*DeepSeek V4.1 Flash, December 2026. Both count and size differ, so this isn't the effect of the window alone.*

"Keep the last ten" is the obvious fix. It also shifts the window on every new screenshot, and the cached part breaks each time. I remove old screenshots in batches of five.

```ts
const KEEP = 10;
const DROP_AT_ONCE = 5;

const extra = pictures.length - KEEP;
if (extra <= 0) return null;
const dropped = pictures
  .slice(0, Math.ceil(extra / DROP_AT_ONCE) * DROP_AT_ONCE)
  .filter(({ at }) => at < answered);
```
*Condensed from the working code.*

Between six and ten stay. The window moves at the 11th, 16th, 21st screenshot and so on. Pictures the person attached never leave, and neither do ones the model hasn't answered yet.

## Each model gets its own settings

"Maximum effort" isn't one setting. This is part of the map I checked model by model:

| Model | low | medium | high | max |
|---|---|---|---|---|
| DeepSeek V4.1 Flash | `low` | `medium` | `high` | `max` |
| GLM 5.3 | `low` | none | `high` | `max` |
| Grok 4.7 | `low` | `medium` | `high` | `xhigh` |
| Gemini 4 Argon | `low` | `medium` | `high` | none |

A level that isn't in the map is refused before the request is sent.

Gemini had a different problem. It called a tool, got the result, and the next request failed with an empty HTTP 400. Same history, sent directly to the API:

| Request | Answer |
|---|---|
| First tool call | 200, with a thought signature |
| Continue without the signature | 400 |
| Continue with it | 200 |

The adapter between the harness and the API dropped that field while reading the stream. The patch keeps it with its own tool call and sends it back unchanged. It is applied when the module loads, and if the adapter's source has changed, it stops with an error instead of patching blindly.

## Limits

- I haven't measured how much time caching saves.
- Appending a section works for models that accept a system message in the middle of a conversation. For others a change costs one cache miss.
- The screenshot window runs only in the full Pi version. The effort map and the Gemini patch are for DeepSeek Harness.
- Google documents the signature requirement. The work was finding which layer lost it.
