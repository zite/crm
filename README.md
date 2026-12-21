<p align="center">
  <img alt="CRM: leads, deals, forecasting and outreach" src=".github/assets/hero.png">
</p>

<h3 align="center">CRM</h3>

<p align="center">
  Open-source B2B CRM: leads, deals, pipelines, forecasting and outreach.
  <br/>
  An open alternative to <b>Salesforce Sales Cloud</b> and <b>HubSpot Sales Hub</b>.
</p>

<p align="center">
  <a href="#whats-in-it">Features</a> ·
  <a href="#install-it-in-your-own-workspace">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#local-development">Development</a> ·
  <a href="DESIGN.md">Design</a> ·
  <a href="BRIEF.md">Build brief</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-11151c"></a>
  <a href="https://github.com/zite/crm/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/zite/crm?color=3d72b8"></a>
  <a href="https://www.npmjs.com/package/zitejs"><img alt="Built on Zite" src="https://img.shields.io/badge/built%20on-Zite-1e3a5f"></a>
</p>

---

## What this is

A complete B2B CRM for a sales team of 5 to 100.

This is a **Zite solution**, meaning a workspace you install into your own
[Zite](https://zite.com) account and then edit. Zite provides the Postgres
database, the runtime for server functions and automations, auth and hosting.
Everything above that is the ~62,000 lines of TypeScript in this repository.

Two apps and three automations share one database:

| App | Directory | Who it's for | Access |
| --- | --- | --- | --- |
| **CRM** | `apps/crm` | The sales team: admins, managers, reps and read-only viewers | Internal (organization members) |
| **CRM Pages** | `apps/crm-pages` | Prospects and customers: web forms, meeting booking, quotes, unsubscribe | External (public) |

The automations (`automations/`) send sequence steps, the morning digest and
the stalled-deal trigger on a schedule. See [How it works](#how-it-works).

A fresh install opens empty, with a starter pipeline and pick lists ready for
your own records. To see it with work in it first, an admin can load a sample
organization from the bottom of **Settings → General**: Ashgrove Software, with
36 companies, about 60 contacts, about 70 deals across two pipelines and six
months of activity. **Settings → Sample data** removes it again.

<p align="center">
  <img alt="The deal board, with pipeline totals, weighted forecast and stalled warnings" src=".github/assets/deals.png">
</p>

---

## What's in it

- **Leads.** an inbox of inbound and prospected people, scored and routed to a
  rep, worked through a one-at-a-time review deck, and converted into a
  company, a contact and a deal in one step.

  <img alt="The lead inbox, scored and routed" src=".github/assets/leads.png">
- **Deals.** pipelines with stages you configure, a board you drag deals
  across, a sortable ledger, weighted forecasting, stalled-deal warnings, and a
  next step on every open deal. Every morning at 7:00 (Pacific) the
  `sweep-stalled-deals` automation fires the stalled-deal trigger for deals
  past their stage's rotting days.
- **Companies and contacts.** the records everything hangs off, with a
  timeline of every call, email, meeting and note, duplicate detection and
  merge, and custom fields per object.

  <img alt="Companies, with owner, pipeline and last activity" src=".github/assets/companies.png">
- **Activities and tasks.** log a call in two keystrokes; a task queue that
  opens on what's due today; a meeting agenda; an activity log for the team.
  An optional morning email digest of each teammate's day (the `send-digest`
  automation, 6:30 Pacific), off until an admin turns it on in
  **Settings → General**.
- **Quotes and products.** a price book, line items that set a deal's amount,
  a quote builder, a PDF, and a public link the buyer accepts or declines.
- **Outreach.** email templates with merge fields, multi-step sequences that
  send and create tasks on a schedule (the `run-sequences` automation, every
  30 minutes, or **Run now** on a sequence), web forms that create leads, and
  public meeting links that book straight into the CRM.

  <img alt="Outreach sequences" src=".github/assets/sequences.png">
- **Reports.** pipeline, forecast against quota, activity, lead conversion and
  team attainment, all computed in SQL.

  <img alt="Reports: pipeline, forecast against quota and team attainment" src=".github/assets/reports.png">
- **Automations.** "when this happens, do that" rules over deals, leads,
  forms, meetings and quotes, with a run log.
- **Admin.** teammates and roles, teams, pipelines and stages, custom fields,
  pick lists and tags, lead routing, CSV import with undo, export, and sample
  data you can load into an empty workspace and remove again.
- **AI assists** (optional). A written brief on where a deal stands, email
  drafts, and follow-up tasks pulled out of meeting notes. Every one of them
  falls back to a non-AI version when no Anthropic connection is attached.

## Sample data

Nothing is loaded automatically. The first person to open a fresh install
becomes its Admin and lands in an empty CRM with a starter "Sales" pipeline and
the standard lost, disqualify and lead-source lists, so the first deal can be
created straight away.

While the workspace has no companies, contacts, deals or leads of its own, the
bottom of **Settings → General** offers to load **Ashgrove Software**, a B2B software
seller in Portland: 36 companies, about 60 contacts, about 70 deals across two
pipelines, six months of activity, tasks, leads, quotes, sequences, meeting
links and reports. Everything is generated from a fixed seed and dated relative
to today, and the admin who loads it is given a real slice of the work. It
never overwrites an organization name, address or footer you have already set.

**Settings → Sample data → Remove sample data** (in the nav only while the
sample is loaded) deletes all of it when a real team is ready to start. It keeps everything that was there before the sample
was loaded and anything added since, and once the workspace is empty again the
sample can be loaded again.

## Install it in your own workspace

**From the marketplace.** Start it from
https://www.zite.com/marketplace/customer-relationship-management. It is the
same code, and the listing has a read-only demo. An agent connected to the Zite
MCP can do the same with `use_solution` and the slug
`customer-relationship-management`.

**From this repo, with an agent.** Zite apps are built by pointing a coding
agent at the platform over MCP, and installing one from GitHub works the same way.

**1. Connect the Zite MCP server to your agent.**

```bash
claude mcp add --transport http zite https://mcp.zite.com/mcp
```

(Cursor, VS Code and any other MCP client work the same way. See
[the Zite quickstart](https://developers.zite.com/quickstart).)

**2. Give it this prompt.**

> Install https://github.com/zite/crm into a new Zite workspace.
>
> 1. `create_workspace` named "CRM", then `create_sandbox` on it.
> 2. Read `zite.schema.json` from the repo and create all 33 tables with
>    `create_table`, passing each field's `definition` (`name`, `type`,
>    `template`) straight through. Do this before creating any app:
>    `create_app` and `check_app` refresh `zite.schema.json` from the live database.
> 3. `create_app` "CRM" (internal) and "CRM Pages" (external), and
>    `create_automation` "run-sequences", "send-digest" and "sweep-stalled-deals".
>    Use those names exactly: they produce `apps/crm`, `apps/crm-pages`,
>    `automations/run-sequences`, `automations/send-digest` and
>    `automations/sweep-stalled-deals`, which is what this repo uses.
> 4. Copy the repo's files over `/workspace`. In every `apps/*/zite.config.json`
>    and `automations/*/zite.config.json`, keep the `id` the tool wrote and take
>    everything else from the repo. In the root `zite.config.json`, keep the
>    sandbox's `project` and `runtime` and add the repo's `integrations`
>    (`email-1` and `anthropic-1`).
> 5. `npm install --ignore-scripts --no-audit --no-fund`.
> 6. `check_app`, `commit`, then `publish_app` both apps and all three automations.

**3. Open the CRM.** It opens empty, and you are its Admin. To look around with
records in it first, load the sample organization from the bottom of
**Settings → General**; when you are ready for real data, remove it from
**Settings → Sample data**, which deletes everything the sample created and
keeps anything you have added.

**4. Open CRM Pages once.** The public app records its own URL in
**Settings → General** the first time it is opened, and the CRM needs that URL
to put form, meeting, quote and unsubscribe links in emails.

**5. Optional setup.**

- **AI assists:** connect Anthropic to the workspace's `anthropic-1`
  integration. The key reaches the code as `ZITE_ANTHROPIC_ACCESS_TOKEN`;
  without it every AI feature uses its non-AI version.
- **Morning digest:** off by default. Turn it on in **Settings → General**;
  each teammate can opt out of their own in their profile.
- **Email** goes through Zite's built-in email (`email-1`, provider
  `zite_email`), so there is nothing to connect.

---

## How it works

A Zite workspace is **one database with apps and automations on top of it**.
Each app is a [TanStack Start](https://tanstack.com/start) app on React 19. The
split that matters:

| Part | Where it runs |
| --- | --- |
| `apps/*/src/routes/` | File routes. `__root.tsx` is the document shell and `_app.tsx` the layout. Both apps' layouts are `ssr: 'data-only'`: loaders run on the server and pages render in the browser. |
| `apps/crm/src/features`, `ui`, `records`, … and `apps/crm-pages/src/pages`, `ui` | The browser. React components. |
| `apps/*/src/functions/*.functions.ts` | Server functions, on Zite's runtime. One file, one function: `signedInFn` in the CRM, `publicFn` in CRM Pages. |
| `apps/*/src/server/`, `*.server.ts`, `packages/shared/server/` | Server-only helpers the functions and automations import. |
| `automations/*/src/index.ts` | Scheduled jobs, on Zite's runtime. |
| `packages/*` | Shared TypeScript source. No build step of their own. |
| `.zite/`, `apps/*/.zite/` | Generated: the typed database client and integration clients. Never edited by hand. |

Pages read through TanStack Query: each read is a `queryOptions` factory
(`src/lib/queries.ts` and each feature's `queries.ts`) that calls a server
function, and a route's `loader` prefetches the same keys its components use.
Server functions reach the database through the generated client
(`import { zite } from 'zitejs/db'`). 128 server functions: 116 in the CRM and
12 for the public pages.

```
apps/
  crm/
    src/routes/          41 route files: 33 pages, the shell, a reports layout and redirects
    src/functions/       116 server functions (*.functions.ts)
    src/server/          server-only helpers: input parsing, AI, report SQL
    src/features/        one folder per area: deals, leads, companies, outreach, reports, settings, …
    src/ui, glyphs, pickers, records, timeline, shell/   the kit every screen is built from
    src/seed/            the sample organization
  crm-pages/
    src/routes/          home, /f/:slug, /m/:slug, /m/booking/:token, /q/:token, /u/:token
    src/functions/       12 public server functions
automations/
  run-sequences/         every 30 minutes: send due sequence steps, create the manual ones
  send-digest/           daily 06:30 Pacific: each teammate's morning digest, if turned on
  sweep-stalled-deals/   daily 07:00 Pacific: fire the stalled trigger for deals past rotting days
packages/
  shared/                money, dates, roles, merge fields, deal and quote rules, and the server engine
  components/            a stock shadcn/ui kit; the apps don't import it
scripts/                 check-contrast.mjs, audit.mjs
zite.schema.json         the 33 tables
```

Where to look:

- **[DESIGN.md](DESIGN.md)** is the design language: density, tokens, vocabulary,
  patterns. Read it before touching the UI.
- **[BRIEF.md](BRIEF.md)** is how the code is organised, the platform's runtime
  rules (SQL identifiers, unset text, rate limits) and the server engine.
- **`packages/shared`** holds the rules used by both apps, every server function
  and the automations: money, dates, roles, merge fields, deal and quote
  arithmetic, and the server engine (`server/deals.ts`, `activities.ts`,
  `tasks.ts`, `events.ts`, `notify.ts`, `email.ts`, `automations.ts`,
  `sequences.ts`).
- **`apps/crm/src/ui`**, `glyphs`, `pickers`, `records`, `timeline` are the kit
  every screen is built from.
- **`scripts/check-contrast.mjs`** measures every colour pair in both themes. Run
  it after any palette change.

## Decisions worth knowing before extending it

- **Identity comes from the session.** CRM functions that write, or that depend
  on who is asking, resolve the actor with `getActor(context)` and check a
  capability with `assertCan`; none takes an actor id from its input. Every
  signed-in teammate can read, and Viewers write nothing.
- **Every server function declares its input with `.validator()`**, and Zite
  checks it before the handler runs (outside preview a failure returns only
  "Invalid input"). Most handlers also re-parse with `parseInput` from
  `src/server/input.ts` on the same schema. zod 4 is installed; the functions
  import its `zod/v3` API.
- **Public functions find a record by an unguessable token** and return the same
  "not found" for missing and not-yours.
- **Foreign keys are text columns** holding record ids, and unset text is `''`,
  never `NULL`. Cast the uuid side in joins (`c.id::text = d."companyId"`).
- **Writes go one at a time or in small pools** (`pool`, `withRetry` from
  `@project/shared/server/sql`): the live database rate-limits bursts.
- **Scheduled work is an automation**, and `context.user` is null when one runs
  on its schedule, so automations act as the workspace.
- **AI is optional.** Each AI function returns a rule-based version when no
  Anthropic connection is attached.

---

## Local development

```bash
npm install
npm run check   # zitejs check: route tree, type-check and loader rules for both apps and all automations
npm run build   # vite build of every app and automation
```

Both run offline. There is no local runtime or database: server functions and
automations run on Zite's runtime against a workspace database. To change
behaviour, install the solution into a workspace (above), then edit in a Zite
sandbox over MCP or in the Zite editor, and run `check_app`, `commit` and
`publish_app`.

---

## Tech stack

React 19 · TanStack Start, Router and Query · TypeScript · Vite · Tailwind CSS 3 ·
Radix · Phosphor icons · Recharts · dnd-kit · sonner · zod 4 ·
[zitejs](https://github.com/zite/zitejs) (database, server functions, automations,
auth, email, PDF, uploads) · [Claude](https://www.anthropic.com) for the optional AI assists.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md), and
read [DESIGN.md](DESIGN.md) before changing UI. Anything security-related goes to
[SECURITY.md](SECURITY.md) instead of a public issue.

## License

MIT. See [LICENSE](LICENSE). Third-party notices in [NOTICE](NOTICE).
