[Kai](../README.md) / Shell guard · [Русский](shell-guard.ru.md)

# What will this shell command delete?

An agent types shell commands on my machine. The guard has to stop `rm -rf ~` and stay out of the way of `rm -rf dist`.

## Why not regexes

I had nine of them. I took every bash call from 70 agent sessions, 9,461 commands, and ran the text through the old guard and the new one. Nothing was executed.

| | Regexes | Parser |
|---|---:|---:|
| Alerts | 13 | 13 |
| False | 13 | 0 |

The regexes caught division signs in Python heredocs (8 times) and the word "shutdown" in `srv.shutdown()` or `grep` (5 times). The parser found 12 recursive deletions outside the project and one over uncommitted edits. The two lists have nothing in common: the regexes saw none of these 13.

What this doesn't show: "false" is judged against the rule. None of the 13 was a disaster, most were the agent's own folders on another disk. Paths were checked against today's disk. Deletions the parser can't see aren't counted. The log is private, so you can repeat the method but not the number.

## Two decisions

**An unknown value might be empty.** An unset variable can change the deletion target. The guard checks what the command would do in that case. `rm -rf "$X/"` becomes `rm -rf /` and is blocked. `rm -rf "$X"` deletes nothing and passes. `"${X:?}/"` can't be empty: the shell stops first.

The price is a known hole. If X was set earlier, outside the command, and holds your home folder, `rm -rf "$X"` passes too. `rm -rf "$HOME"` is blocked, because the guard knows `HOME`. A value assigned in the same command is read too, as in the examples below.

```ts
judge(target: string): Verdict | null {
  // rm -rf "$X" with an empty X does nothing
  if (target.replaceAll(UNKNOWN, "") === "") return null;
  if (!target.includes(UNKNOWN)) return this.judgePath(target);
  const whenSet = target.startsWith(UNKNOWN)
    ? null
    : this.judgePath(target.replaceAll(UNKNOWN, SOMETHING));
  if (whenSet) return whenSet;
  // "${X:?}" never gets here
  return this.judgePath(target.replaceAll(UNKNOWN, ""));
}
```
*Condensed from the working code.*

**The shell operators `;` and `&&` handle failure differently.** If `cd` fails, a deletion command after `;` runs in the current directory. With `&&`, the shell skips it.

It also follows `eval`, `xargs`, `find -exec`, `$()`, loops, functions, heredocs and `env -S`:

```text
$ find ~ -name '*.log' -print0 | xargs -0 rm
  runs  rm ~/<something>/*.log
  =>    BLOCK: outside the project

$ D=~/Documents.bak; rm -rf "${D%.bak}"
  runs  rm -rf ~/Documents
  =>    BLOCK: outside the project

$ rm -rf src
  runs  rm -rf src
  =>    BLOCK: tracked files with uncommitted edits (src/a.ts)
```

## What gets through

Of 60 deletion commands written to fool it, 27 got through. Some of them:

```text
set -- ~/Documents; rm -rf "$1"
D=~/Documents bash -c 'rm -rf $D'
source <(echo 'rm -rf ~/Documents')
python3 -c "import shutil; shutil.rmtree('/home/me')"
echo 'rm -rf ~/Documents' > x.sh; bash x.sh
git -C ~/Documents clean -fdx
alias r='rm -rf'; r ~/Documents
rsync -a --delete empty/ ~/Documents/
```

This guard catches accidents, not an attacker. That's why subagents in the full Pi extension run in the macOS sandbox.

The parser is 1,330 lines; the regexes were about twenty. Median 0.04 ms per command, 99th percentile 0.45 ms, on an M4 Pro.
