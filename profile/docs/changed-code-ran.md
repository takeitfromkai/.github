[Kai](../README.md) / Verification · [Русский](changed-code-ran.ru.md)

# Did the changed code run?

An agent changes a function, runs the tests, reports success. The tests are green because none of them calls that function.

## What the check does

It takes a snapshot of the tree before the work. Afterwards every function with a changed line has to start **inside a test that passed**. Importing the file doesn't count, and neither does a call from a failing test.

In this example `||` became `&&` in `shouldRetry`, and the only test covers another function:

```text
$ npm test --silent
✔ backoff is capped (0.585ms)
ℹ pass 1
ℹ fail 0

$ node verify.mjs check --repo . --since ./js.json
verification: UNPROVEN (nothing ran some of the change)
  · not run by a passing test: retry.js (shouldRetry (line 3))
  ✓ js syntax (0.1s): node --check 1 files
  ✓ npm test (0.3s): npm test (.)
exit 3
```

Add a test that calls it and the answer becomes `FAIL`: the bug is found. Fix the bug and it becomes `PASS`.

## Making it cheap

In Python 3.12+ `sys.monitoring` can report every function start. The callback returns `DISABLE`, so each function reports once per test, and `restart_events()` turns them back on before the next one:

```python
def _on_start(code, offset):
    _record(code)
    # Once per test is enough
    return sys.monitoring.DISABLE
```

One test, 3 million calls of the changed function, median of five runs, Python 3.13 on one Mac:

| Tracing | Time |
|---|---:|
| off | 0.25 s |
| `sys.monitoring` | 0.25 s |
| `sys.setprofile` | 1.37 s |

For JavaScript and TypeScript it reads raw V8 coverage and maps it back through source maps.

## Tests that were already red

An old failure is forgiven only if the test fails **the same way** on the original files: same phase, same message, ignoring addresses, times and temp paths. The verifier temporarily restores the original files and logs each replacement. If it stops midway, the next run restores the edits first.

## Limits

- It works per function. Change a line inside `if vip:`, test the other branch, and it says `PASS`. [same-line.mjs](../same-line.mjs) runs that case with the original range selector: `node same-line.mjs`, no install, Node 26.
- Running code isn't correct code. A test that calls the function and asserts nothing also gets `PASS`. This only rules out the case where nobody ran it.
- The idea is close to `diff-cover`. The difference is that only passing tests count and old failures are compared by cause.
