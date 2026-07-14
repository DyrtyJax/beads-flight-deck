# Beads Flight Deck

A read-only, spatial roadmap for projects tracked with [Beads](https://github.com/steveyegge/beads).

The flight deck derives its epic map, child planets, dependencies, status, complexity, categories, tracks, and semantic gravity from a Beads workspace. It includes horizontal focal zoom, track focus, full-text bead inspection, and automatic local refresh when the tracker changes.

Plain-language filters turn the same constellation into different steering questions:

- **Ready** surfaces programs with active or unblocked open work.
- **Decision Needed** surfaces explicit decision beads and owner/human decision markers.
- **Blocked** surfaces programs waiting on unresolved blocking dependencies.
- **Incomplete** surfaces active work missing a description or acceptance criteria. It measures specification readiness, not runtime or PR proof.

Hover a filter for its definition. Select it again to return to the full portfolio.

Root epics roll up active, blocked, and decision counts from their descendants. Nonmatching programs remain faintly visible for context, and a ranked steering queue explains why each highlighted program needs attention.

## Run locally

Requires Node.js 22.13+ and `bd` 1.0.4+.

```bash
npm install
npm run dev -- /absolute/path/to/beads-workspace
```

Connecting is always explicit: pass a workspace path or set `BEADS_WORKSPACE`. The development process refreshes an ignored, read-only projection every five seconds and only reloads the page when Beads data changes.

## Read-only connection model

Flight Deck reads the selected workspace through one allowlisted command:

```bash
bd list --all -n 0 --json
```

That command reads the workspace's local Dolt-backed Beads database. Flight Deck has no create, update, close, import, pull, push, or SQL-write path. It writes only `app/beads-data.local.json` inside this repository; that disposable projection is gitignored and never belongs in a commit. Production and test builds always use the synthetic sample, so connected workspace data cannot be bundled accidentally.

For a friendlier project name in the header:

```bash
BEADS_PROJECT_NAME="My project" npm run dev -- /absolute/path/to/workspace
```

## Commands

```bash
npm run sync:beads -- /absolute/path/to/beads-workspace
npm run build
npm test
```

The local Dolt database remains the tracker source of truth. Fresh clones build against a small synthetic sample; connected workspace data is local-only.

## Layout model

- Horizontal position combines lifecycle progress, active work, deferral, and icebox pressure.
- Vertical position groups root epics by their `area:*` label; unlabeled roots remain visible in an `Uncategorized` lane.
- Dependency and semantic similarity create attraction.
- Collision forces preserve readability.
- Star size represents epic complexity; star color represents status.
- Any `track:*` or `track-*` labels become focus overlays rather than spatial categories.

## License

Apache-2.0. See `LICENSE`.
