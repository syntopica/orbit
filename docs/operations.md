# Run Orbit on macOS

## First start

[Install and build Orbit](../README.md#install) in a checkout you can keep in
place. Run the commands below at its root. Set the environment variable in the
shell that will run Orbit. Replace the example directory with your instance
directory.

```bash
export SYNTOPICA_DATA=/path/to/instance
```

Check that the directory contains `syntopica.config.json`. Add your
[sources](configuration.md) to `$SYNTOPICA_DATA/orbit/orbit.json`. Keep the
instance private. Orbit creates the state directory with mode `0700` and sets
that mode on an existing directory.

On a new instance, create the admin token once. Store it privately before
closing the terminal.

```bash
node apps/server/dist/orbit.mjs token create
```

Creating another token invalidates the old token. Sessions already signed in
remain active. You can [revoke sessions](#revoke-sessions) separately.

## Check the setup

Review the engine lists before running doctor. It runs configured reads that
have no placeholders. It skips calls that need a query, page ID or job key. It
checks access to the Worker token file. A readable file alone tells you nothing
about whether the service accepts that token.

```bash
node apps/server/dist/orbit.mjs doctor
```

A failure gives exit code 1. Warnings alone give 0. Local access only and a
missing LaunchAgent are expected warnings for a foreground server. A busy port
also gives a warning. Check for an existing server before starting another copy.

```bash
node apps/server/dist/orbit.mjs serve
```

Open the printed address and enter the admin token. Check that the components
you configured appear. A source must be configured before Orbit polls it. Stop
the foreground server with Ctrl+C before you install the LaunchAgent.

## Run at login

The LaunchAgent runs the built server from this checkout. From a shell where
Node.js and the engine tools work, generate the plist in a temporary file. For a
first install, make sure the LaunchAgents directory exists and the destination
is free.

```bash
plist=$(mktemp) && node apps/server/dist/orbit.mjs serve --print-plist > "$plist" &&
  mv -n "$plist" "$HOME/Library/LaunchAgents/com.syntopica.orbit.plist"
```

Check the installed file before loading it. The generator prefers a stable link
to the current Node.js executable. The plist puts its directory first in `PATH`,
followed by the installing shell's entries. The default launchd path can miss
Node.js and the Brain tools. Brain and Clips can then show as down. Doctor fails
if the installed plist has a missing or empty `PATH`.

Keep `Umask` at decimal 63 (octal `077`). launchd opens `orbit.log` before Orbit
starts. The plist makes a new log private (`0600`). Check permissions separately
for an existing log.

```bash
launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/com.syntopica.orbit.plist"
```

## Remote access

Use Tailscale Serve for private HTTPS access. Keep Orbit off the public
internet. Both Orbit listeners bind to `127.0.0.1`. Reserve the HTTPS route for
Orbit and check that nothing else uses it before changing it.

1. Add your machine's full tailnet name to `allowedHosts` and your tailnet login
   to `allowedLogins` in [orbit.json](configuration.md#configuration-reference).
   [Serve preserves the original Host header](measurements/2026-10-03-tailscale-serve.md).
   Orbit checks a Tailscale login header when present. You still need an Orbit
   session.
2. Choose the port before restarting Orbit. With `"remotePort": 8791` and
   `"port": 8790`, publish **only 8791**. Orbit checks the socket's local port.
   Sessions on 8790 can perform disruptive actions without entering the admin
   token again. A client cannot select that exemption with a request header.
3. Restart Orbit and point Serve at the remote listener.

```bash
tailscale serve --bg --https=443 http://127.0.0.1:8791
```

You can omit `remotePort` and point Serve at `port` instead. In that case all
sessions need a fresh admin token check for disruptive actions. The check lasts
five minutes. Revealing secret Worker content requires a fresh check even on a
separate local listener.

Run the [setup check](#check-the-setup) again. With a separate remote port,
doctor fails if it finds Serve forwarding the root route to the local port. If
the Tailscale CLI is unavailable, doctor warns and cannot verify the route.

### Pair a phone

Run this in a private terminal. The QR code and URL use the first entry in
`allowedHosts`.

```bash
node apps/server/dist/orbit.mjs pair
```

Scan the code from a phone on the tailnet. The invitation works once and expires
in five minutes. Keep the URL private.

## Revoke sessions

List sessions first. Replace `PREFIX` in the second command with the eight
hexadecimal characters from the first column. Revocation ends all sessions with
that prefix.

```bash
node apps/server/dist/orbit.mjs sessions list
node apps/server/dist/orbit.mjs sessions revoke PREFIX
```

## Update

Pull the latest changes into the checkout, repeat the
[install and build](../README.md#install) and restart the loaded service.

```bash
launchctl kickstart -k "gui/$(id -u)/com.syntopica.orbit"
```

If the template in `launchd/`, the checkout path, the instance directory or the
tool paths change, regenerate the plist. Check it after a Node.js upgrade too.
Unload the old job with the bootout command below, replace the old plist with
the newly generated one and repeat the bootstrap step. The first-install move
above leaves an existing plist untouched.

## Uninstall

Unload the agent, then move `com.syntopica.orbit.plist` from your user's
Library/LaunchAgents directory to the Trash.

```bash
launchctl bootout "gui/$(id -u)/com.syntopica.orbit"
```

Disable the Serve route only if it serves nothing else.

```bash
tailscale serve --https=443 off
```

Your configuration, sessions, history and log remain in
`$SYNTOPICA_DATA/orbit/`. Keep that directory until you are sure the instance no
longer needs it.

## Development

After building, start the foreground server against a development instance on
port 8790. In another terminal, run the web app from the repository root.

```bash
pnpm --filter @orbit/web dev
```

Vite normally opens its listener at `http://localhost:5173`. It proxies `/api`
to `http://127.0.0.1:8790` and rewrites `Origin` to match the server's allowed
origin. Check which instance owns port 8790 before using the proxy. The
[sample instance](../README.md#try-the-sample-instance) uses 38790 by default.

For full CI coverage, the repository's `pnpm gate` script includes the
Playwright suite. CI installs dependencies with scripts enabled and provides
Gitleaks and Playwright Chromium. The normal install runs Lefthook's Git hook
installer. The README uses a script-free install for the preview.
