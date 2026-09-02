---
name: react-debug
description: Toggle REACT_DEBUG in apps/react/.env (on ↔ off), rebuild the React bundle so the islands pick it up, and verify in the browser that the blue island outlines appear or disappear. Use when the user says "/react-debug" or wants to see where the React islands are.
---

# React Debug Toggle

Flip the blue outline around every React island, then prove in the browser that it took effect.

If you run into any snags while using this skill, offer to improve the skill once completed. Snags are not just incorrect output, but also confusing prompts, missing information, commands that don't work in this environment, bloat, or anything else that makes the skill burn cycles or tokens unnecessarily.

## How it works

`apps/react/scripts/build.mjs` bakes `REACT_DEBUG` from `apps/react/.env` into the bundle as a string, and `ReactComponent` draws the outline whenever that string is non-empty. So `REACT_DEBUG=false` turns it **on**. Off is the empty value: `REACT_DEBUG=`.

## Procedure

1. Read `apps/react/.env` (copy `apps/react/.env.example` if it is missing). Debug is **on** only if the file has an uncommented `REACT_DEBUG=true`; anything else is off.
2. Write the opposite state by replacing the existing `REACT_DEBUG` line, commented or not:
   - turning on: `REACT_DEBUG=true`
   - turning off: `REACT_DEBUG=`
3. Rebuild from the repo root: `bun run build`. The bundle is volume-mounted into the Rails container, so no restart is needed.
4. Hard-load http://localhost:3000 with `browser_navigate` (a Turbolinks link click keeps the old bundle). The sign-in page is enough: its header and footer are islands, so no login is needed. If the app is down, start it with `bun run start` first.
5. Verify with a screenshot plus this check in `browser_eval`:

   ```js
   document.querySelectorAll('[style*="--bs-info-rgb"]').length
   ```

   Non-zero with visible blue outlines around the header and footer means on. Zero with no outlines means off. If the result does not match the state you just wrote, the build did not take: confirm `bun run build` exited 0, then reload.
6. Report the new state (on or off) and what the browser showed.
