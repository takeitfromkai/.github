[Kai](../README.md) / Agents in a browser · [Русский](browser.ru.md)

# Who decides what to click

A script knows the page in advance. An agent looks at the page it actually got. Both are useful, and the choice depends on what a wrong click costs.

| | Agent decides | Code decides |
|---|---|---|
| Good for | unfamiliar pages, checking an interface, finding out why something broke | publishing, anything that can't be undone |
| Next step comes from | what is on the page now | a fixed order of steps |
| Unexpected screen | reads it and tries another way | stops and calls a person |

## When the agent decides

I tell the agent what to check. It opens a tab, reads the page and chooses what to do next. Then it looks at the page again to see what changed.

Most often it doesn't press one button at a time. It writes a few lines of JavaScript or a short browser script, looks at the answer and writes the next one. For this measurement, I used Ardia. Over 11 days in December 2026, Claude Code sent 432 commands to the browser. Of those, 146 came from a single session about Ardia itself.

## When code decides

You can also publish through a browser. Here’s how to check that a post appeared exactly once on the right X account.

1. A person approves one particular post. The approval is tied to a fingerprint of the account, the text and the files. Change any of them and it no longer counts.
2. Before the click, the code writes down what it is about to do and which posts are already on the page.
3. Before every action it checks that this is the right account and the right window.
4. After the click it looks for a new post on the account's page: same text, later than the click, exactly one. Two matches mean "unclear".
5. "Unclear" is never retried blindly. An agent looks at the page and sorts it out.

## What can go wrong

| Problem | What to try |
|---|---|
| The browser loses track of a background tab just after opening it | Select the tab again by ID before using it |
| X duplicates pasted text that spans several lines | Pass the text through the link that opens the post editor and check it line by line |
| The link adds a space, putting the post one character over the limit | Remove the extra space |
| A “Processing” message stays on screen after saving | Check whether the Save button has disappeared |
| The menu arrow only appears on hover | Move the pointer over the menu before clicking |

## Limits

- The browser and its command-line tool aren't mine. My part is the rules around them.
- This approach is for individual posts. A person approves each one.
- Ordinary Playwright scripts are still in use where a page rarely changes.
