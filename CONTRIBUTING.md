# Contributing

Thanks for taking the time. This is a **Zite solution** (a database plus 2 apps), so
contributing to it is a little different from a library, and mostly easier.

## What we're looking for

- **Bug fixes**, especially in forecasting, the deal board, sequences or reports SQL.
- **Columns, filters, custom field types and report cuts.** Additive work that fits
  the existing shapes.
- **Accessibility and keyboard** fixes. These tools are meant to be usable
  without a mouse; anywhere they are not is a bug.
- **Copy and clarity.** This template is read by people who just installed it. If
  a label or empty state confused you, it will confuse them.

Please open an issue before a large change, so we can agree the shape first.

## Getting a workspace to develop against

Server functions (`src/functions/*.functions.ts`) and automations run on Zite's
runtime, not on your machine, so you need a workspace of your own before the app
will load data. Install the solution into one by following
[Install it in your own workspace](README.md#install-it-in-your-own-workspace).
It takes a few minutes. The workspace starts empty; load the sample organization
from the bottom of **Settings → General** if you want records to work against.

Then make your changes in a Zite sandbox on that workspace, over MCP or in the
Zite editor, and run `check_app`, `commit` and `publish_app` to try them. There is
no local runtime or database. Locally you can install, check and build:

```bash
npm install
npm run check
npm run build
```

## Before you open a pull request

```bash
npm run check   # zitejs check: route tree, type-check, loader rules for every app and automation
npm run build   # vite build of every app and automation
```

CI runs the same two commands after `npm ci`.

**A clean check is not proof.** SQL identifier mistakes and bad joins only
surface at runtime, because `zite.sql()` takes strings. Exercise the server
functions you touched against a real workspace and check the logs before calling
it done.

## House rules for the code

These are load-bearing. See
[Decisions worth knowing](README.md#decisions-worth-knowing-before-extending-it)
for the why.

- **Never trust an id for who is acting.** Server functions resolve the actor
  from the session, never from an id in the request.
- **Validate input on the server.** Every server function declares its input with
  `.validator()`, using the `zod/v3` API of the installed zod 4.
- **Foreign keys are text.** Cast the uuid side in joins
  (`a.id::text = b."aId"`), and remember unset text is `''`, never `NULL`, so
  `IS NULL` matches nothing.
- **Write in small batches.** The live database rejects write bursts.
- **Match the surrounding style.** No formatter is enforced; the existing code is
  the spec.

## Licence

By contributing you agree your work is licensed under the [MIT Licence](LICENSE).
