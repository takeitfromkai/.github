[Kai](../README.md) / Rust port · [Русский](rust-port.ru.md)

# Green tests, damaged notes

Every agent session starts its own copy of a notes server, [obsidian-mcp](https://github.com/StevenStavrakis/obsidian-mcp) by Steven Stavrakis. With several sessions open that adds up, so I ported it from Node to Rust. Idle on 2,000 synthetic notes: 3 MB against 84 MB, one run, one Mac. The design of the tools is his.

## What the tests missed

The original rebuilds the whole document when it adds a tag. The port cuts out the tag block and leaves every other byte alone. That's gentler, but its YAML parser accepts documents the original rejects. Every listed test was green when an independent review ran the port on copies of real notes. This is an early build and the released one on a synthetic note containing `links: [[Alpha]] [[Beta]]`:

```text
Node original   INVALID_FRONTMATTER   unchanged
early Rust      succeeded             links destroyed
released Rust   INVALID_FRONTMATTER   unchanged
```

Now a strict check runs before every write. If it can't show the document is valid, nothing is written.

## Can the old server undo the new one?

A migration needs a way back. One version performs a move, creates a folder or trashes a file. The other restores it from the journal. Then they swap:

```text
Node writes → Rust restores   move  mkdir  trash  ok
Rust writes → Node restores   move  mkdir  trash  ok
```

A separate test sends `kill -9` at four points of a move. The source comes back and the journal is rolled back each time. During recovery a file that matches neither the old nor the planned contents stops the rollback: someone else has edited it.

## Is it the same?

Not byte for byte. In the comparison suite all 826 responses match. Of 1,456 file entries 1,290 are identical, and 166 are on a list of known formatting differences.

Then 1,200 notes with random YAML went through both. Of the 262 files that were rewritten, 115 differ. In 111 only the formatting does. In four, the port changed the meaning of a neighbouring field, for example an indented second list item. **That one is still open.**
