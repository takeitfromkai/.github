[Kai](../README.md) / Agent evaluation · [Русский](retry-test.ru.md)

# What would make this test fail?

An agent submits two fixes and a regression test. I keep the test unchanged, make two fresh copies of the project and put one original file back in each. In this evaluation, both copies have to fail an assertion. A syntax error or a timeout earns no credit.

## Try it

Save [replay.mjs](../replay.mjs) in a writable directory. The example uses only Node’s built-in modules. It creates a temporary directory for each run, reads V8 coverage and removes the directory afterward. Tested with Node 26.

```sh
node replay.mjs
```

```text
cases   fixed   undo snapshot   undo decision   verdict
2       PASS    PASS            FAIL            REJECT
3       PASS    FAIL            FAIL            ACCEPT
```

Run `node replay.mjs --weak` to keep only the first suite. It exits with status 1. The default run checks both rows and exits with status 0 if the experiment matches the table.

## The one case that matters

This public example takes a rule from my [launch dashboard](launch.md) and puts it into a two-file exercise. The real dashboard is Python. The JavaScript exercise isolates a single unresolved attempt, with no competing writes and no known thread. The only input that can change during a click is permission to retry.

| Before the click | After refresh | May this click proceed? | Reason |
| --- | --- | --- | --- |
| Yes | Yes | Yes | Permission held throughout |
| Yes | No | No | The refresh revoked permission |
| No | Yes | No | This click can expose the option for the next click |
| No | No | No | Permission is still absent |

The first two rows are the weak suite. The third is the extra test. The fourth follows from the rule and is deliberately outside this three-case fixture.

```diff
// snapshot.mjs
- return { prior: after, current: after }
+ return { prior: before, current: after }

// decide.mjs
- return prior
+ return prior && current
```

Undo the first fix. The decision becomes `after && after`. On both original inputs, `before` is true, so `after` gives exactly the expected answer. Calling both functions tells us nothing about that mistake.

The new case supplies `false, true`. With the snapshot fix removed, the decision sees `true, true` and allows an immediate retry. With the fix present, permission first becomes available for a **later** click. That extra click is the cost of the policy.

## How I run agent evals

This is the loop from my two-file coding benchmark. The candidate has already passed the ordinary regression run at this point. `INTAKE` and `VIEW` are the two implementation paths. `TEST` stays in both copies.

```python
problems.extend(runner.hidden(task))
for path, label in [(INTAKE, "intake"), (VIEW, "view")]:
    mutant = Copy(root / label, task, {k: v for k, v in patch.items() if k != path})
    if not mutant.tests("regression", [TEST], failure=True):
        problems.append(f"weak-test-{label}")
return problems
```

Each copy starts from the original files and receives the remaining patch. The grader checks the exit status and TAP counts, rejects skipped or cancelled tests and looks for an assertion failure. In a separate check it runs hidden inputs forward and backward, comparing both intermediate and final values with expected results. Before using a task, I check that a deliberately wrong solution passes its visible examples and fails a hidden check.

The download recreates the two reversions on a new example. It contains no private evaluation inputs. The function counters in the download are an extra observation. They show why [execution coverage](changed-code-ran.md) and a regression test answer different questions.

## Where I would stop using this rule

It works here because each half of the patch has a defined behavior on its own. If one file changes an interface and the other updates its caller, reverting either can break the build before an assertion runs. For that change I would keep the interface intact and alter one behavior at a time. Even here the result covers just the two faults I put back.
