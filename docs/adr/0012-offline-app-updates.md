# ADR-0012 — Deliver verified app updates during a working day

- **Status** Accepted
- **Date** 2026-12-13
- **Phase** Trust the System, Phase 2

## Context

Cache-first startup keeps a register usable offline. Waiting for every window to
close can leave an owner on yesterday's interface. Clearing site data to recover
also removes the primary copy of the salon.

## Decision

Keep cache-first startup. Activate the next worker after its complete static
build passes validation. Preserve the previous build's hashed files for tools
an older tab has yet to open. Compare the page's build with its controller.
Refresh an untouched launch once, or offer a refresh after the owner has
started working. Check again on return and reconnection. Leave salon storage,
authentication callbacks and requests for business records out of this process.

## Consequences

An update temporarily uses more disk space. An older tab can finish a bill
while new tabs use the latest installed version. A failed download leaves the
previous version active. Windows starts always use localhost on port 3000
because a different address would show a different browser workspace.

## Alternatives considered

Reloading every open window risks losing unfinished forms. Requiring an online
check before opening the app delays checkout on slow connections.

## Links

[Offline-first architecture](ADR-0001-offline-first-architecture.md) and
[data flow](../DATA-FLOW.md).
