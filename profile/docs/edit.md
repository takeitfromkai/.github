[Kai](../README.md) / Pi extension · [Русский](edit.ru.md)

# The line anchors still match

A worker reads four lines and asks to replace the entire range. A second editor changes the second one. Both anchor hashes still match.

```diff
  start
- m1
+ m1 changed elsewhere
  m2
  end
```

My extension keeps the version seen at read time, even when the worker omits the tag in its edit request. The regression test expects `STALE_TAG`, checks that the middle edit survived, reads again and tries the same replacement successfully.

Pi’s in-process queue orders edits inside a process. For two cooperating processes on macOS I also open the file with `O_EXLOCK`. An editor can replace a file by renaming another one over it. A lock on the old inode then protects the wrong file. This is the check inside the lock loop.

```ts
try {
  const [locked, current] = await Promise.all([handle.stat(), stat(file)])
  if (locked.ino === current.ino) return await use()
} finally {
  await handle.close()
}
```

On a mismatch the loop opens the path again. Inside `use`, the extension rereads the file, checks the tag and the requested range, and writes only if the edit was accepted. With the read-range check enabled, a clipped preview of a very long line does not count as reading it.

**Test contract.** Two processes aim at opposite ends of a file. At least one edit must succeed. Every edit that reported success must still be visible after both processes exit.

**Limits.** Other programs can ignore this lock. The additional lock is skipped on other platforms and when unsupported. A short four-hex-digit tag can collide. An unrelated change elsewhere in the same file can force a reread.
