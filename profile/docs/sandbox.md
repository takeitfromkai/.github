[Kai](../README.md) / Subagent sandbox · [Русский](sandbox.ru.md)

# Where a subagent can write

A main agent gives part of a job to a subagent and names the folders it may change. A rule in the prompt can be forgotten. Checking the command text can be fooled: `python3 x.py` says nothing about what `x.py` will write.

So the limit is enforced by macOS. The worker's shell runs inside `sandbox-exec` with file writes denied by default and its folders allowed.

## What it looks like from inside

Only `allowed/` is open for writing, plus a temp folder.

```text
### a script the worker wrote tries to leave its folder
$ python3 allowed/h.py
DENIED outside/escaped.txt - Operation not permitted
DENIED src/a.ts - Operation not permitted
WROTE  allowed/ok.txt

### replace the allowed folder with a link that leads out
$ rm -rf allowed && ln -s ../outside allowed; echo x > allowed/victim.txt
allowed/victim.txt: Operation not permitted

### ask another process to write instead
$ osascript -e 'do shell script "echo x > outside/as.txt"'
osascript: Operation not permitted
```
*Paths shortened.*

The second case is why the list of folders is fixed before the first command. If it were resolved again later, a swapped link would move the border.

## Finding the processes it left behind

A worker can start a background process, detach it and finish. The usual "kill the group" misses it.

The sandbox allows signals only to processes from the same run. From inside the sandbox, I check each process owned by the current user with `kill -0`. It checks permission without sending a signal.

I stop only processes from this run. I repeat the check until none remain, up to five passes. Outside the sandbox, this check cannot distinguish them from the user's other processes.

In the test a detached process was meant to write a file two seconds later. The sweep ended it, and the file never appeared.

## Limits

- macOS only, and only in the full Pi version. Without a sandbox the worker gets no shell at all.
- Reading files and the network are not restricted.
- The system bash 3.2 can't create heredoc files inside the sandbox. zsh can.
