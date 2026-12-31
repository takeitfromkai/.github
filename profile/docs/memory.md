[Kai](../README.md) / Shared memory · [Русский](memory.ru.md)

# How a decision reaches the next agent

Every time I switched agents, I had to explain what we’d already decided. If I forgot, the next agent repeated the same mistake.

I now save each decision as a separate note. Claude Code, Codex, Pi, ZCode and Antigravity all get a selection of notes from the same store at startup.

## What the agent sees at startup

A shared startup hook selects active notes by matching the project folder against their text and tags. Approved lessons tagged for all projects come first. The notes have a combined budget of 2,000 characters.

- **Claude Code, Antigravity and Pi** can read and add notes. Their past chats are searchable.
- **Codex and ZCode** have read-only access to shared notes. Their own chats stay out of the index.

Past conversations have a separate search index. The indexer also imports Devin chats. Before indexing text, it masks keys and tokens that match known patterns. SQLite FTS5 searches by word, so paraphrasing a task can make it harder to find.

## How a proposal becomes a lesson

A model can propose a rule for future work, but it cannot approve its own proposal. The indexer skips drafts, and the startup hook selects only active notes.

The check looks for the lesson ID in the user's latest message. The ID alone counts. If the message includes other text, the check looks for words of approval and filters out questions and refusals it recognizes.

A successful check gives the server a one-time confirmation for that lesson. Without it, the server rejects the request. Revising a lesson requires fresh approval.

## What I checked

On December 21, 2026, I compared the text the startup hook returned for all five agents. With the same project folder and the same stored notes, the text matched. Each agent still had its own conversation history.

## Limits

The approval check can misread a refusal. For example, it accepts `I refuse to approve <ID>` because it recognizes `approve` but misses `refuse`. If an agent requests activation, the server may activate a lesson the person rejected. This bug is still open.
