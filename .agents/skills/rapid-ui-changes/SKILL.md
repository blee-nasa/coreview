---
name: rapid-ui-changes
description: 'Use when the user invokes rapid UI changes mode, asks for rapid-fire UI changes, or says to stop rapid changes mode. Defer browser checks, automated tests, typechecks, and other verification until the mode ends.'
---

# Rapid UI Changes

When invoked, enable rapid changes mode for the rest of the current session, until the user says to stop or otherwise changes the instruction. Acknowledge that the mode is active.

## While Active

- Make requested changes promptly, with only the investigation needed to implement them.
- Do not run browser checks, smoke tests, automated tests, typechecks, lint, builds, or other verification commands. Do not start a browser or development server solely for verification.
- Keep track of changed areas and useful deferred checks across turns. Report changes as unverified; do not imply that they were tested.
- Continue to follow applicable coding conventions and safety requirements. If an explicit request or higher-priority instruction requires a particular check, explain the conflict and perform that check without treating the whole mode as ended.

## Ending the Mode

When the user says to stop rapid changes mode or otherwise ends it, acknowledge that it is off and resume the normal workflow. Summarize the deferred checks and offer to run them, including a browser smoke test and fixes for any problems found. Wait for the user's approval before running those checks unless the user already requested them.