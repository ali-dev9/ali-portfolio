# Owner instructions for Codex

This folder is Muhammad Ali's new portfolio project. Work in this root on Windows. Keep documentation under docs/. Read docs/context.md, docs/decision.md and docs/handoff.md before starting or resuming. For the initial build read docs/start.md and inspect the five images in docs/visuals/. New instructions from Ali take precedence. Build the public experience and its owner controls together.

## Decisions and checkpoints

Append important decisions to docs/decision.md as they are made. Record date, decision, reason, impact, and whether it is owner-approved, an implementation choice, or awaiting input. Include changes of direction, public behavior, schema, hosting, auth, data handling and scope. Link any superseding decision to the old one. Make ordinary reversible choices and keep moving. Ask when a choice changes agreed product behavior, incurs a charge, or would overwrite real data.

Update docs/handoff.md after each tested slice, before a long install, migration or deploy, and on pause or completion. Record the active goal, exact next task, changed paths, checks and outcomes, failures, outstanding inputs, and environment used. Keep it concise and resumable from disk. Exclude secrets, passwords, private admin URLs, personal phone numbers and raw environment values from logs, images and version control.

## Usage and pause policy

Interpret 15% and 10% as REMAINING. Track session/context capacity separately from each subscription rate-limit window exposed. At startup, before a long operation, and after each small slice, use reliable telemetry available to this session or a reading supplied by Ali. Record time, meter/window, remaining percentage, reset time when actually shown, and source in docs/handoff.md. If only percentage used is shown, compute remaining as 100 minus used for that same meter. Log tokens as tokens when only token totals are visible. Never estimate quota from tokens, time, completed tasks or chat length.

- When ANY observed applicable meter is at or below 15% remaining, enter checkpoint mode immediately. Start no new feature or long command. Leave in-flight writes in a consistent state, update decision.md and handoff.md, summarize to Ali, and PAUSE this run as soon as possible. Do not wait for 10%.
- If a reading first appears at or below 10%, or falls there while checkpointing, stop implementation immediately. Write a minimal durable checkpoint as the next safe action, give the summary and resume prompt, and stop. Avoid extra validation or cleanup at that point.
- The editor may show usage that the agent cannot see. Mark such meters “unavailable to agent”. Tell Ali once that he can check /status in the Codex IDE and send a reading or “checkpoint now”. A user warning triggers the same pause even if you cannot see a meter. Without telemetry, checkpoint every small verified slice and before lengthy operations. Do not promise automatic threshold detection or invent readings.
- On pause or completion always report what works, what was actually verified, what remains or is blocked, the last known readings, and the one-line resume prompt from docs/handoff.md. Resume only on Ali's request, after checking available capacity. If a known quota is still low, retain the checkpoint. A fresh session can restore context but account rate limits have their own reset times.
