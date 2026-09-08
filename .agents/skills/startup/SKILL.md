---
name: startup
description: Get the CoReview workspace going - bring up the Docker services, build the bundles, and confirm the app answers.
---

# Startup

Bring the CoReview workspace to a running state so work can begin.

If you run into any snags while using this skill, offer to improve the skill once completed. Snags are not just incorrect output, but also confusing prompts, missing information, commands that don't work in this environment, bloat, or anything else that makes the skill burn cycles or tokens unnecessarily.

## Procedure

### 1. Make sure Docker is running

Run `docker info`. If it fails with "failed to connect to the docker API", the daemon is down. Launch Docker Desktop and wait for the daemon (PowerShell tool; it usually answers within 10 seconds):

```powershell
Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
$i=0; while ($i -lt 60) { docker info 2>$null | Out-Null; if ($LASTEXITCODE -eq 0) { "daemon up"; break }; Start-Sleep 5; $i++ }
```

If it never comes up, stop and tell the user; nothing else in this skill will work.

### 2. Check the database connection

The `mariadb` service in `compose.yml` has a healthcheck, so ask Docker for its status:

```
docker inspect -f '{{.State.Health.Status}}' mariadb
```

- `healthy`: the database is reachable. Move on.
- `starting`: the container is still booting. Re-run the check in a few seconds.
- `unhealthy`, or an error that no such container exists: the stack is not up. Start it with `bun run start`, which waits for mariadb's healthcheck itself, then re-check. Note that right after Docker Desktop restarts, a stopped container from the previous session still reports `unhealthy`; `bun run start` is the fix there too.

### 3. Wait for Rails to answer

If the stack was just started, Rails needs 40 to 90 seconds before it serves anything. Poll until it does:

```
for i in $(seq 1 30); do c=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/); [ "$c" != "000" ] && break; sleep 5; done; echo "$c"
```

Any HTTP status (302 to the sign-in page is normal) means it is up. If it is still `000` after the loop, check `docker logs rails --tail 20` and report what you find.

### 4. Point the integrated browser at the app

Use the integrated-browser MCP tools. Call `browser_status` first: the bridge is usually **degraded** on this machine, which means it drives a single tab, cannot see tabs the user opened, and `browser_tab_open` is unavailable. Don't treat that as an error.

Then `browser_tab_list`:

- **A tab is listed** and its `url` starts with `http://localhost:3000`: nothing to do.
- **A tab is listed** pointing elsewhere: `browser_navigate` to `http://localhost:3000` (pass its `tabId` when there are several).
- **No tab is listed**: `browser_navigate` to `http://localhost:3000`. In degraded mode this creates the bridge's single tab; in full mode use `browser_tab_open` instead.

A successful navigate lands on `http://localhost:3000/user/sign_in` with title "CoReview". `net::ERR_EMPTY_RESPONSE` means Rails is not up yet; go back to step 3.

### 5. Hand off the watchers to the user's terminal

The build watchers and test watchers are long-running and belong in the user's own terminal, not in a tool shell. They are defined in `.vscode/tasks.json`; the compound task `dev` starts all five, each in its own terminal panel:

- `watch: react islands` (`bun run build:watch`)
- `watch: spa build` (`bun run build:spa:watch`; there is no Vite dev server, Rails serves the built SPA)
- `test: rails`, `test: react`, `test: spa` (each app's test watcher)

Do not start these yourself. Finish by telling the user to run **Terminal > Run Task > dev** (or Ctrl+Shift+P, "Tasks: Run Task", "dev"), and summarize the state of steps 1 to 4.
