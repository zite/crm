# CRM: build brief for contributors

A complete B2B CRM built as a Zite template: a working alternative to
Salesforce Sales Cloud and HubSpot Sales Hub for a sales team of 5–100. The bar
is **Linear-level UX at business-app density**: fast, keyboard-friendly,
optimistic, beautiful in light and dark, and with nothing that looks finished
but doesn't work.

**Read [DESIGN.md](DESIGN.md) first, it is the source of truth for how every
screen looks and reads.** Then this file, then the files it points at.

---

## 1. The product

| App | Dir | Who | Access |
| --- | --- | --- | --- |
| **CRM** `apps/crm` | staff | Admins, managers, reps, viewers | Internal |
| **CRM Pages** `apps/crm-pages` | public | Prospects and customers: forms, meeting links, quotes, unsubscribe | External, no sign-in |

A fresh install starts empty: the first person to open it becomes the Admin,
and bootstrap adds a starter "Sales" pipeline and the standard pick lists.
Sample organization (loaded by an Admin from the bottom of Settings → General, only while
the workspace has no companies, contacts, deals or leads): **Ashgrove
Software**, Portland, a B2B SaaS seller with 36 companies, about 60 contacts,
about 70 deals across two pipelines, activities, tasks, 34 leads, products,
quotas and an inbox. Everything is generated from a fixed seed and dated
relative to today. The admin who loads it owns a real slice of the work. Seed
code: `apps/crm/src/seed/*`, server function `seedWorkspace`; removal:
`packages/shared/server/demo.ts`, server function `clearDemoData`.

Three automations run on a schedule (timezone America/Los_Angeles):
`automations/run-sequences` every 30 minutes, `automations/send-digest` daily at
06:30 (only when the digest is on in Settings → General), and
`automations/sweep-stalled-deals` daily at 07:00 (fires `deal.stalled`).

---

## 2. What runs where, and how to test

- Each app is a TanStack Start app on React 19. Pages are file routes in
  `apps/<app>/src/routes/` (`__root.tsx` is the document shell, `_app.tsx` the
  layout, `ssr: 'data-only'` in both apps): loaders run on the server, pages
  render in the browser.
- Server functions (`apps/<app>/src/functions/*.functions.ts`, built with
  `signedInFn` / `publicFn` from `zitejs/start`) and automations
  (`automations/<name>/src/index.ts`) run on Zite's runtime against the
  workspace database, **so a server change does nothing until the workspace is
  committed and published.**
- There is no local runtime or database. Locally:

```bash
npm install
npm run check   # zitejs check: route tree, type-check, loader rules for every app and automation
npm run build   # vite build of every app and automation
```

- Develop against a workspace of your own: install the solution (README,
  "Install it in your own workspace"), load the sample from Settings → General,
  then edit in a Zite sandbox over MCP or in the Zite editor and run
  `check_app`, `commit` and `publish_app`. Check the workspace logs for server
  errors.
- **Test other roles with a second account.** The sample teammates are made up
  and can't sign in. Invite another Zite account from Settings → Teammates, give
  it the role you want to test (Manager, Rep or Viewer), and sign in as it in a
  separate browser profile. CRM Pages is public: open it signed out.

---

## 3. Data and SQL rules (runtime failures a type-check can't see)

- Tables: SDK accessor camelCase (`zite.deals`), SQL PascalCase quoted
  (`"Deals"`); fields camelCase quoted (`"closeDate"`). System columns `id`,
  `created_at`, `updated_at` are lowercase and unquoted. **Read `.zite/db.ts`**.
- **Foreign keys are text columns** holding record ids. Join with the uuid side
  cast: `c.id::text = d."companyId"`, never `d."companyId"::uuid`.
- **Unset text is `''`, never NULL**: "unassigned" is
  `COALESCE(d."ownerId", '') = ''`. Dates, numbers and checkboxes *are* null
  when unset (`COALESCE("archived", false)`).
- `zite.sql` returns numbers/COUNT/SUM as **strings** (`num()`), date fields as
  ISO timestamps (`day()`), datetimes as ISO (`iso()`), selects as their label.
  Helpers: `@project/shared/server/sql` (`str, ref, num, numOrNull, day, iso,
  bool, json, Params, chunked, withRetry, pool, isBlank, isSet`).
- **Date arithmetic**: date fields are timestamps live. Cast before subtracting
  (`$1::date - s."rottingDays"::int`); comparisons (`"closeDate" <= $1::date`)
  are fine. Never use `CURRENT_DATE`; bind the day (the client sends `today`).
- **Never name a CTE after a table** (`WITH deals AS` breaks `"Deals"` live).
  Use `deal_counts`, `ranked`.
- `findAll` ignores `sort` and caps at 500/2000; order and aggregate in SQL.
  `zite.sql` caps at 2000 rows. `bulkCreate` takes ≤100 records (`chunked`).
  A filter value of `undefined` throws.
- **Live Zite rate-limits bursts**: never `Promise.all` a loop of writes. Write
  sequentially, or use `pool(items, 2, fn)`, and wrap retryable writes in
  `withRetry`.
- Single-select values must be one of the options in
  `@project/shared/constants`, which mirrors the live schema. **If you need a
  new option, stop**: it has to be added to the live database first.
- Money: never add dollars as floats; use `@project/shared/money` (`toCents`,
  `fromCents`, `sumMoney`, `formatMoney`). Dates: `@project/shared/dates`.

## 4. Server rules

- **Declare the input with `.validator(schema)`** (zod, imported from
  `zod/v3`); Zite checks it before the handler runs. The existing functions also
  re-parse with `parseInput(schema, data)` from `../server/input` (both apps and
  the automations have one). Throw `new ZiteError('A sentence a person can read.', 'BAD_REQUEST' |
  'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT')`.
- **Identity comes from the session**: `const actor = await getActor(context)`
  then `assertCan(actor, '<capability>')`
  (`@project/shared/server/actor`, matrix in `@project/shared/roles`). Never
  trust an actor id from input. Viewers can read everything and write nothing.
- **Public server functions (`apps/crm-pages/src/functions/*`, `publicFn`) are
  unauthenticated and some of them write.** Every one must: validate input strictly, find its record by
  an unguessable token (`randomToken` from `@project/shared/tokens`), return the
  same NOT_FOUND for "missing" and "not yours", never return staff-only fields
  (owner notes, internal amounts, other people's data), and rate-limit by
  refusing obvious abuse (honeypot field, absurd payload sizes).
- Shared engine, **use it rather than re-implementing it**:
  - `server/deals.ts`: `createDeal`, `updateDeal` (the only writer of stage,
    status, close dates, stage history, won/lost side effects), `loadPipelines`.
  - `server/activities.ts`: `createActivity` (the only writer of Activities:
    it keeps last-activity dates, speed-to-lead, @mentions and sequence exits).
  - `server/tasks.ts`: `createTask`, `ensureTask(systemKey)`, `completeTask`,
    `nextStepsFor`.
  - `server/events.ts`: `logEvent({ kind, entity, actorId, summary, … })` for
    history. Summaries read after the actor's name: "moved the deal to Proposal".
  - `server/notify.ts`: `notify({ recipientIds, kind, title, body, link, … })`;
    never notifies the actor about their own action.
  - `server/email.ts`: `sendEmail`, `mergeContext`, `unsubscribeUrl`,
    `hasConsent`, `isDeliverable`. Reserved demo domains are never emailed; a
    send that can't be delivered is recorded as `Not Sent` with a reason.
  - `server/settings.ts`: `getSettings`, `updateSettings`, `appLink`, `pagesLink`.
  - `server/customFields.ts`: `loadFieldDefs`, `mergeCustomValues`.
  - `server/leadRouting.ts`: `nextLeadOwner`.
  - `server/automations.ts`: `runTrigger(trigger, payload)` after your writes.
  - `server/sequences.ts`: `enrollContacts`, `exitEnrollments`, `runDueSteps`.
- Scheduled work is an automation: `automations/<name>/src/index.ts` exports
  `createAutomation({ description, on: { type: 'schedule', frequency: 'daily',
  times: ['06:30'], timezone: 'America/Los_Angeles' }, run })`. There is no user
  on a scheduled run, so an automation acts as the workspace.

## 5. Frontend rules

- Data: `@tanstack/react-query`. Each read is a `queryOptions` factory that calls
  a server function imported from `src/functions/*.functions.ts`; a route's
  `loader` prefetches the same keys its components use (`src/lib/recordLoaders.ts`,
  `reportLoaders.ts`). Writes are in `src/lib/mutations.ts` and the features.
  Keys: `qk` in `src/lib/queries.ts`, each area owns a first segment; invalidate by prefix
  (`invalidate(qc, 'deals', 'timeline')`). **Every input that changes the result
  belongs in the key.** Frequent actions (stage moves, toggles, assignment,
  drags) are optimistic with rollback + `toast.error(errorMessage(e, '…'))`.
- The kit is in `src/ui` (see DESIGN.md §5–7), with `src/glyphs`,
  `src/pickers`, `src/records` (list state, keyboard nav, ledger, toolbar, bulk
  bar, save view), `src/timeline` (timeline, composer, email dialog, mentions)
  and `src/shell`. **Don't modify kit files from a feature**, if you need a
  primitive that doesn't exist, build it inside your feature folder and say so in
  the pull request.
- Copy the reference feature: **Deals** (`src/features/deals/*`,
  `src/functions/listDeals.functions.ts`, `getDeal`, `createDeal`, `updateDeals`,
  `src/routes/_app/deals/`). Open `/deals` and match its density, keyboard model, empty states and copy.
- Never a spinner for a page load, skeletons shaped like the content. Every
  list has a designed empty state *and* a filtered-empty state with "Clear
  filters". Every destructive action confirms (`useAppActions().confirm`).
- Light and dark must both look intentional; use tokens only. Responsive to
  390px: tables scroll inside their container, the page never does.
- Copy: plain, specific, human, sentence case. No "Successfully", no
  exclamation marks. Money always through `<Money>`; dates through
  `lib/format.ts`.
- **The build transform cannot parse generic JSX type arguments**
  (`<OptionPicker<Status> …>`): let inference do it, or cast in the handler.
- Relative imports for your own files. `@project/shared/*` for shared code.
  **Never** `@project/components/*` or `@project/ui`, and never `lucide-react`.

## 6. Quality bar: check every item before you report done

- [ ] Every button does something real, end to end, verified in a workspace
      (server function called, DB changed, UI updated, toast shown).
- [ ] Loading skeleton, empty state, filtered-empty state, error state.
- [ ] Keyboard: Tab order sane, Enter submits, Esc closes, focus returns to the
      trigger. Lists: J/K, X, Enter, Space, Esc via `useListNav`.
- [ ] Optimistic updates for frequent actions; no double-submit.
- [ ] Long content: a 60-character name, a 5-line note, $1,234,567.89, zero
      items, 200 items.
- [ ] Light, dark and 390px screenshots reviewed **by eye**.
- [ ] Permissions: try a write signed in as a Viewer (a second account, see §2):
      the server refuses with a readable message and the UI doesn't offer it.
- [ ] No console errors. No `undefined`, `NaN` or `[object Object]` rendered.
- [ ] `npm run check` and `npm run build` pass.

## 7. Adding an area

New server functions go in their own file, `src/functions/<name>.functions.ts`,
exporting a function of the same name; names must be unique and specific
(`listCompanyContacts`, not `list`). Check `apps/<app>/src/functions/` for
collisions first.

Extension points that do not require touching shared files:

- `src/seed/<area>.ts`: export your `*_PHASES` and register them in
  `src/seed/index.ts`.
- `src/shell/CreateDialogs.tsx` is a registry; add the kind and the file path.
- Routes are files in `src/routes/_app/`. `src/routeTree.gen.ts` is generated
  from them; never edit it by hand. Build pages so they work at the routes DESIGN.md §3 lists.

If you need a change in shared code (a kit bug, a new shared helper, a new
select option), say so in the pull request rather than working around it
locally, so the fix lands once.
