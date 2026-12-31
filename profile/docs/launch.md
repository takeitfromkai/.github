[Kai](../README.md) / Recovery · [Русский](launch.ru.md)

# What if a retry comes before launch confirmation?

My dashboard sends a revision request to T3 Code. The command can outlive the dashboard. When the dashboard comes back, a second start could assign the same work twice.

## A test schedule

The HTTP server is a real process. A separate local program stands in for the T3 commands. It records starts and can hide a thread from the list. Two HTTP clients represent two windows. This is the expected sequence from the test, with identifiers removed.

| Step | What the dashboard can see | Decision |
| --- | --- | --- |
| Save the request and mark it `starting` | Local attempt ID | Send one start command |
| Kill the server during start | The command finishes separately | Launch confirmation is lost |
| Restart and check | No matching thread visible yet | `unknown`, retry disabled |
| Two clients retry | The thread is still hidden | No new start |
| Reveal the thread and check again | The attempt ID matches | Attach to the existing thread |

The test counts start commands and saved instructions separately. Both counts must equal one. Other schedules kill the server before the intent, after the intent, after saving the instruction and after the start returns but before saving its result.

## Five crash points

Agents running after the server is killed, restarted and asked to retry from two windows. "Naive" is the same code with one line changed: not in the list means it failed.

```text
killed at      journal    retry    naive   mine
before intent  none       yes      1       1
after intent   intent     yes      1       1
after note     intent     yes      1       1
during start   starting   no       2       1
after start    starting   no       1       1
```

The retry column is what my version allows right after the restart. The check also passed in 400 scenarios with randomized event order and crashes.

## Why a minute matters

For an unresolved attempt without a thread ID, a successful lookup with no match records the time. A later successful lookup that still finds nothing at least 60 seconds later can enable retry. A failed lookup disables it. If a thread ID is already known, its absence from the list keeps retry disabled.

A retry request must have permission **before and after** its own lookup. An old window can cause the option to become available without starting anything. Before writing the next attempt, the dashboard takes a lock, rereads the journal and compares both the state and the attempt ID. This prevents a stale snapshot from replacing a newer attempt at that step.

The trade-off is waiting and sometimes another click. A remote thread that stays invisible through all those checks can still lead to a duplicate. The attempt ID in the thread title helps match records. It cannot make the remote service enforce uniqueness.

[Try the two-file version of the permission check.](retry-test.md)

## Render queue

My co-founder and I build a separate YouTube production pipeline. In the render queue, a local process is the thing to find. The queue saves the project ID and launch state before spawning. During recovery it checks the project and, when relying on a saved process number, compares process birth time with the record. A reused number can point to a different job.

| Recovery evidence | Action |
| --- | --- |
| Process information inconclusive | Leave the job as it is |
| Matching live process | Adopt it |
| Interrupted launch, no live process and no launch traces | Put the same project back in the queue |
| No live process, other cases | Check completion evidence and mark done or failed |
