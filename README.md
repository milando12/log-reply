# log-reply

Log-style labels for Claude Code replies.

Claude starts each part of a reply with a label, like a log line starts with a level.
You scan the labels and see at once what needs you and what is done.

```
BLOCKED     My next step waits for your answer.
NEEDS YOU   Your decision or step; nothing of mine waits.
CORRECTION  Something I said earlier was wrong.
DONE        I changed something real, and how I checked.
NOT DONE    Skipped, failed or still running.
INFO        Findings or facts you asked for.
RISK        Something can go wrong; no action needed now.
HOW SURE    High/medium/low, how I know, what I did not check.
SUGGESTION  Optional extra. Claude does it only if you say so.
```

## What is in it

- **An output style** (`output-styles/log-reply.md`). It tells Claude which labels to use and when.
  It turns on when you enable the plugin.
- **A render mod** (`hooks/register.tsx`). It draws each label as a colored badge in the terminal.
  Only the drawing changes. The stored reply keeps its plain text.

If your Claude Code version does not load the mod, you still get the labels as plain text.

## Install

In Claude Code, run:

```
/plugin marketplace add milando12/log-reply
/plugin install log-reply@log-reply
```

Then start a new session.

## Change the colors

Edit the `COLORS` map at the top of `plugins/log-reply/hooks/register.tsx`.

## Credits

Parts of the code use patterns from these MIT-licensed projects:

- [claude-gfm-render](https://github.com/briangtn/claude-gfm-render) by briangtn: the code fence logic in `hooks/parse.ts`.
- [status-blocks](https://github.com/Eugeene1337/status-blocks) by Eugeene1337: the render mod pattern.

## License

MIT. See [LICENSE](LICENSE).
