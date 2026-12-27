# Choose what Orbit monitors

Set `SYNTOPICA_DATA` to the absolute path of your Syntopica instance. Orbit
reads `syntopica.config.json` there and applies engine overrides from
`syntopica.local.json` if present. The checkout contains the panel and test
fixtures. Your instance supplies the data.

Create `orbit/orbit.json` inside the instance. Without that file the server
listens on `127.0.0.1:8790` and has no sources to monitor. Restart Orbit after
editing the file.

## Start with one source

For a project board, replace the path below with the absolute path to your
project's backlog. The example adds no service credentials or actions.

```json
{
  "pending": {
    "todoFiles": [{ "name": "project", "path": "/path/to/project/.tadu" }]
  }
}
```

Open **Pending** and filter by the source name. Each entry needs a unique
identifier and an absolute path. Orbit reads a directory named `.tadu` as a
format 2 backlog. It treats any other path as a Markdown file. You can list up
to 50 sources. Omit `pending.todoFiles` to leave project tasks out of the board.
Other sources, such as Worker failures, can still appear.

If any task source becomes unreadable, the Pending component goes down. It keeps
the last good counts and skips that history sample. A drop in the chart would
look like tasks had closed.

## Configuration reference

This example shows how the pieces fit together. Copy only the sections you use.
Replace all paths, service addresses, the tailnet name and the login. Leave out
`remotePort`, `allowedHosts` and `allowedLogins` for local use. Read
[Remote access](operations.md#remote-access) before enabling them. The example
restart button can interrupt a running service.

```json
{
  "port": 8790,
  "remotePort": 8791,
  "allowedHosts": ["machine.example.ts.net"],
  "allowedLogins": ["replace-with-your-tailnet-login"],
  "worker": {
    "url": "http://127.0.0.1:8765",
    "tokenFile": "/path/to/instance/worker/state/tokens/admin.token"
  },
  "atrium": { "statusDir": "/path/to/instance/atrium/status" },
  "capture": {
    "url": "https://capture.example",
    "tokenFile": "/path/to/instance/capture.token"
  },
  "pending": {
    "todoFiles": [{ "name": "project", "path": "/path/to/project/TODO.md" }]
  },
  "engines": {
    "atrium": {
      "command": "bin/atrium",
      "subcommands": [
        ["context", "--json", "--lane", "words", "--", "{query}"],
        ["synthesis", "passes", "--json", "--limit", "20"],
        ["synthesis", "recent", "--json", "--limit", "50", "--days", "14"],
        ["synthesis", "show", "--json", "--job-key", "{jobKey}"]
      ]
    },
    "brain": {
      "command": "bin/brain",
      "timeoutMs": 20000,
      "subcommands": [
        ["lint", "--json"],
        ["doctor", "--json"],
        ["graph", "--json", "--no-html"],
        ["graph", "--json", "--related", "--limit", "50"],
        ["page", "--json", "--id", "{pageId}"]
      ]
    },
    "clips": {
      "command": "bin/clips",
      "timeoutMs": 20000,
      "subcommands": [
        ["status", "--json", "--items"],
        ["doctor", "--json"]
      ]
    }
  },
  "launchd": {
    "labels": [
      {
        "component": "worker",
        "label": "com.example.worker.serve",
        "role": "keepalive",
        "actions": ["restart"],
        "plist": "/path/to/LaunchAgents/com.example.worker.serve.plist"
      }
    ]
  }
}
```

## Service addresses and tokens

Use origins for `worker.url` and `capture.url`. Orbit ignores path prefixes.
Worker requests start at `/v1/`, including `/v1/status` and `/v1/admin/jobs`.
Capture uses `/api/captures/count`. Each request sends the token from the
corresponding file as a bearer token. Use absolute file paths and keep the files
private. Use HTTPS for services outside loopback.

Connecting Worker gives the panel access to job content and controls such as
retry and cancel. Omitting the launchd and engine action lists does not disable
Worker controls.

## Engine reads

For each engine, `engines.<name>.path` in the instance configuration identifies
its checkout. Orbit resolves relative checkout paths from the instance
directory. It resolves a relative `command` from that checkout and also accepts
an absolute executable path. Even an absolute command needs an engine entry in
the instance configuration.

Orbit requests fixed argument lists. A unique matching prefix can select a
longer list, so the Clips status request can include `--items` for individual
clips. For counts alone, the shorter list `["status", "--json"]` works. Brain
needs the first two lists for checks. Add the graph and page lists to explore
links and read pages.

The default read timeout is 10000 milliseconds. You can set `timeoutMs` from
1000 to 60000. On a busy machine, Clips status and Brain lint can exceed ten
seconds. Try 20000 for those engines. Some calls set their own limits, and a
poll can time out before all its reads finish.

### Atrium

Point `atrium.statusDir` at the directory containing `refresh.json`. Orbit also
reads `synthesis.json` and `doctor.json` there when available. The Doctor panel
needs no engine command. Atrium writes the file when you run its doctor with the
`--publish` option.

The context inspector needs the exact argument order in the example. The words
lane keeps the query within a short time budget. The `--` separator lets a query
begin with a dash. Orbit trims the text, rejects control characters and passes 1
to 500 characters as one argument in place of `{query}`. It supplies no
`--project`, so results can come from several projects.

The three synthesis entries serve different parts of the Atrium screen.

| Entry    | When Orbit reads it                                                       | What you see                    |
| -------- | ------------------------------------------------------------------------- | ------------------------------- |
| `passes` | On the Atrium polling interval, by default once a minute                  | Last pass and exit code         |
| `recent` | When you open the screen, with a five-minute cache                        | Recent records and daily totals |
| `show`   | When you reveal a record, with its 32-digit hexadecimal key in `{jobKey}` | Title and summary               |

Without these entries the screen can report an unreadable pass log or registry
even when the status files are healthy.

## Actions

For each launchd label, allow `run` for a scheduled job or `restart` for a
keepalive service. Omit `actions` to offer neither control.

For Brain and Clips you can add an `actions` object inside the engine entry. The
example below shows the format only. Replace the sample argument with a command
your engine supports before enabling it. Keep secrets out of the argument list.
The panel receives the action definitions.

```json
{
  "actions": {
    "example": {
      "args": ["example-action"],
      "label": "Example action",
      "timeoutS": 600
    }
  }
}
```

Each key names one fixed action. Choose a button label and fixed arguments
without placeholders. The timeout defaults to 600 seconds and has a maximum
of 1800. Orbit asks you to confirm the action. The
[listener settings](operations.md#remote-access) determine when you must enter
the admin token again.
