<p align="center"><img src="https://raw.githubusercontent.com/syntopica/orbit/main/docs/images/hero.png" width="100%" alt="A white robot connects a tangle of status displays to one dashboard for a Syntopica instance"></p>

# orbit

**Monitor failed jobs, agent memory and pending work in one dashboard.**

[![CI](https://github.com/syntopica/orbit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/syntopica/orbit/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](https://github.com/syntopica/orbit/blob/main/LICENSE)
[![Node.js 26](https://img.shields.io/badge/Node.js-26-339933)](https://github.com/syntopica/orbit/blob/main/.github/workflows/ci.yml)

Orbit needs a [Syntopica](https://github.com/syntopica/syntopica) instance on
macOS. Try the sample below if you do not have one yet.

Your agent cannot find a decision from yesterday. You check the nightly job's
exit code in one window, the worker queue in another and the search index in a
third.

Orbit shows these checks together. Open **Memory** to see how sessions move from
the archive to the search index. Select **Index** to see how many records are
missing. Open **System** to check the nightly job's history and last exit code.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/syntopica/orbit/main/docs/images/panel-dark.png">
  <img src="https://raw.githubusercontent.com/syntopica/orbit/main/docs/images/panel-light.png" alt="Orbit with sample data. One scheduled job is failing, two Atrium records are missing from the index and one task is blocked.">
</picture>

<p align="center"><img src="https://raw.githubusercontent.com/syntopica/orbit/main/docs/images/how-it-works.png" width="100%" alt="Read each component's status, show it in one panel, act on it"></p>

## Install

Use macOS, Node.js 26 and pnpm 12.28.0. In a fresh
[checkout](https://github.com/syntopica/orbit) run these commands from the
repository root. Skipping install scripts leaves your Git hooks alone.

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
```

## Try the sample instance

Orbit's
[Playwright setup](https://github.com/syntopica/orbit/blob/main/e2e/globalSetup.ts)
starts the built server with fake engines, a mock worker, two task lists and
simulated macOS jobs. Use a disposable checkout. The setup **deletes and
recreates `e2e/.tmp`** on each run. You do not need to run the test suite or
supply service credentials.

```bash
(
  cd apps/server || exit 1
  umask 077
  node --input-type=module <<'JS'
import { createJiti } from 'jiti'
const load = createJiti(import.meta.url)
const setup = load('../../e2e/globalSetup.ts').default
const { E2E } = load('../../e2e/support/paths.ts')
const stop = await setup()
console.log('Open', E2E.baseURL)
console.log('Use the token in e2e/.tmp/token')
await new Promise(resolve => process.once('SIGINT', resolve))
await stop()
JS
)
```

```text
Open http://127.0.0.1:38790
Use the token in e2e/.tmp/token
```

If you already use Orbit on this host, use a separate browser profile. Open the
address in Chromium. Copy the file's contents into **Admin token** and choose
**Sign in**. Wait for **Live**. In the example above, **Scheduled jobs** shows
`1 failing` and **Atrium** shows `2 not indexed`. Open **Memory**, then
**Index**, to see `2 records not indexed`.

Press Ctrl+C in the terminal to stop the server and worker. The sample data and
token stay in `e2e/.tmp` until the next run.

## Use your own instance

[Set the instance path and create an admin token](https://github.com/syntopica/orbit/blob/main/docs/operations.md#first-start).
[Choose your sources](https://github.com/syntopica/orbit/blob/main/docs/configuration.md)
in `$SYNTOPICA_DATA/orbit/orbit.json`. Review the engine commands first. The
doctor check runs configured reads that need no input.

```bash
node apps/server/dist/orbit.mjs doctor && node apps/server/dist/orbit.mjs serve
```

A test instance on a custom port printed these lines.

```text
...
ok    admin token  present
ok    port  38792 free
warn  tailnet  no allowedHosts: local access only
...
orbit listening on http://127.0.0.1:38792
```

Sign in at the address Orbit prints. The default port is 8790.

## What you get

- **Live status.** Open a component from the home screen. If a check fails, you
  can still see its last good readings and their age.
- **A map of agent memory.** Check when the archive and index last changed. Try
  a query in Atrium to see which notes and session excerpts an agent could
  retrieve.
- **A job history.** Filter Worker jobs by queue or state. Open a failed job to
  see each attempt, its error and the model that ran it.
- **One list of pending work.** Search tasks, failed Worker jobs, clips waiting
  for review and Brain link errors. Filter by source or state.
- **Actions you can confirm.** Retry or cancel a Worker job. If you enable the
  controls in the configuration, you can also run a scheduled job or restart a
  service.

## Status and limits

Orbit is in early development (0.1.0). Build it from source on macOS. The
service controls use launchd. CI tests Chromium at desktop and phone widths on
macOS only.

One operator can use several devices. There is no settings editor. If you need
separate roles, use a monitoring system with per-user access. For a task board
alone, use [tadu](https://github.com/syntopica/tadu) directly.

The map shows counts and times. It cannot trace one decision through every step.
The session-stop hook says **Not measured**. Use job logs to investigate
individual failures.

## Privacy and safety

Orbit reads the status files, task lists and service tokens you configure. It
runs local engine commands. It stores session and token hashes, sign-in events
and metric history in SQLite under `$SYNTOPICA_DATA/orbit/`. The browser
remembers the last Brain page ID.

The server listens on loopback. It sends authenticated requests to the Worker
and Capture addresses you set. Engine commands can also contact other services.
An authenticated browser can receive note text, session excerpts and job inputs
and outputs. A retry can run real work again. Keep the panel private. For
another device, use the
[Tailscale Serve guide](https://github.com/syntopica/orbit/blob/main/docs/operations.md#remote-access).

## Where it fits in Syntopica

Orbit needs an instance and reads each component you connect at run time.
[Atrium](https://github.com/syntopica/atrium) supplies index status and search
results, [Brain](https://github.com/syntopica/brain) supplies linked notes and
[Worker](https://github.com/syntopica/worker) supplies job details. Orbit can
also read a [tadu](https://github.com/syntopica/tadu) backlog from disk.

## Documentation

| Guide                                                                                                                       | What it covers                                                     |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [Configuration](https://github.com/syntopica/orbit/blob/main/docs/configuration.md)                                         | Add sources, set time limits and choose which actions to allow     |
| [Operations](https://github.com/syntopica/orbit/blob/main/docs/operations.md)                                               | Check an instance, run at login, pair a phone, update or uninstall |
| [Development](https://github.com/syntopica/orbit/blob/main/docs/operations.md#development)                                  | Run the web app with the API server and check changes              |
| [Tailscale Serve measurement](https://github.com/syntopica/orbit/blob/main/docs/measurements/2026-10-03-tailscale-serve.md) | Why the host name matters for remote access                        |

## Contributing

Start with
[CONTRIBUTING.md](https://github.com/syntopica/.github/blob/main/CONTRIBUTING.md)
and report bugs with sample data in
[Issues](https://github.com/syntopica/orbit/issues). For security problems,
follow the
[security policy](https://github.com/syntopica/.github/blob/main/SECURITY.md)
and use the
[private report form](https://github.com/syntopica/orbit/security/advisories/new).

## License

[MIT](https://github.com/syntopica/orbit/blob/main/LICENSE)
