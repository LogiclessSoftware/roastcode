# roastcode — continuation handoff

> **For the next agent/session.** Read this first before changing anything.

## What this project is

**roastcode** (by **TheAlxLabs**) is a fork of [anomalyco/opencode](https://github.com/anomalyco/opencode) — a TypeScript/Bun monorepo — rebranded and re-purposed as a CLI that **roasts bad code** and **fixes** what it finds.

| Goal | Command |
|------|---------|
| Interactive TUI | `roast` (no args) |
| Headless fix | `roast fix [path]` |
| Roast only (CLI) | `roast fix --report-only [path]` |

**Repo path:** `/Users/alexanderthegreat/Documents/Dev/code-roaster`

**Not** the old Go scaffold — that was removed. Everything runs through `packages/opencode`.

---

## Architecture (what talks to what)

```
roast (bin) → packages/opencode/src/index.ts (yargs CLI)
            → TUI: packages/tui (home logo, prompts, tips)
            → Agents: packages/opencode/src/agent/agent.ts (v1 — what TUI uses)
            → Config: roastcode.jsonc, ~/.config/roastcode/, .roastcode/
            → Core v2 plugin: packages/core/src/plugin/agent.ts (parallel agent defs)
```

- **V1 agents** (`packages/opencode/src/agent/agent.ts`) drive the TUI and `roast fix`.
- **V2 core plugin** (`packages/core/src/plugin/agent.ts`) mirrors roast/fix for newer session paths — keep both in sync when changing agents.
- App data dir: `roastcode` (`packages/core/src/global.ts`).
- Config files: `roastcode.jsonc`, `.roastcode/` (not `.opencode/`).

---

## What was done (session summary)

### CLI & entry

- `scriptName("roast")` in `packages/opencode/src/index.ts`
- Default command = TUI; headless = `roast fix [path]` (`packages/opencode/src/cli/cmd/roast.ts`)
- Bins: `roast`, `roastcode`, `opencode` in `packages/opencode/package.json`
- Global install: `script/install-roast-local.sh` → `~/.roastcode/bin/roast`

### Agents (important — read this)

Split from one “roast everything” agent into two **visible** primary agents:

| Agent | Role | Permissions | Prompt |
|-------|------|-------------|--------|
| **roast** | THE BURN, THE AUTOPSY, THE SCORE, THE VERDICT — **no edits** | `edit`/`write` denied | `packages/opencode/src/agent/prompt/roast.txt` |
| **fix** | Fix every item from THE AUTOPSY | full edit/write | `packages/opencode/src/agent/prompt/fix.txt` |

- Default agent: `roast` (`roastcode.jsonc`)
- `roast-report` removed; `--report-only` uses `roast` agent
- `build` / `plan` hidden (still in codebase)
- CLI `roast fix` → **fix** agent; `roast fix --report-only` → **roast** agent

Markdown mirrors: `.roastcode/agent/roast.md`, `.roastcode/agent/fix.md`

### System / product context

- `.roastcode/product.md` — ambient instructions (voice, workflow, identity)
- Wired in `roastcode.jsonc`: `"instructions": [".roastcode/product.md"]`
- `packages/opencode/src/session/prompt/default.txt` — fallback says roastcode (for non-roast agents)

### TUI branding

- Home logo: **ROAST** block art only (`packages/tui/src/logo.ts`) — CODE removed
- Logo component skips empty right column (`packages/tui/src/component/logo.tsx`)
- Copy updated: placeholders, tips, footers, terminal title → **roastcode**
- Some upstream strings remain (provider IDs `opencode`, package imports `@opencode-ai/*`) — intentional fork internals

### Config

```jsonc
// roastcode.jsonc (repo root)
{
  "default_agent": "roast",
  "model": "openrouter/google/gemini-2.5-flash-lite",
  "instructions": [".roastcode/product.md"]
}
```

Requires `OPENROUTER_API_KEY` (or connect via TUI `/connect`). Built-in “OpenCode Zen” / “Big Pickle” is upstream free provider metadata — not roastcode UI.

---

## Intended user workflow

### TUI

1. `roast` → home shows **ROAST** ASCII logo
2. Stay on **roast** agent → attach code → get structured roast (no file edits)
3. Tab/cycle to **fix** agent → applies autopsy fixes
4. `/connect` if no model configured

### CLI

```bash
bun install                          # once at repo root
export OPENROUTER_API_KEY=sk-...     # or /connect in TUI
roast                                # TUI
roast fix .                          # headless fix
roast fix --report-only src/foo.ts   # roast only
./script/install-roast-local.sh      # global `roast` on PATH
```

---

## What still needs to be done

### P0 — verify core behavior (needs interactive TUI session)

- [ ] **Restart TUI** and confirm **roast** agent never calls edit/write (only read/grep/glob/list) — perms deny `edit`/`write`/`task:general`; bash not restricted but prompt says NEITHER
- [ ] Confirm **fix** agent fixes autopsy items after switching agents in same session
- [ ] Confirm `roast fix .` headless uses **fix** agent end-to-end
- [x] Deny `task:general` for roast agent (prevents subagent spawning that could edit) — applied to V1 + V2

### P1 — branding cleanup (user-visible opencode leftovers)

- [x] Provider prompts (`gemini.txt`, `beast.txt`, `copilot-gpt-5.txt`, `trinity.txt`, `anthropic.txt`, `kimi.txt`) — all now say "roastcode", URLs updated to TheAlxLabs/roastcode
- [x] `packages/tui/src/app.tsx:799` — help opens `https://github.com/TheAlxLabs/roastcode`
- [x] `packages/tui/src/component/error-component.tsx` — issue URL points to TheAlxLabs/roastcode; param renamed to `roastcode-version`
- [x] `packages/tui/src/context/theme.tsx` — now scans `.roastcode/` AND `.opencode/` for themes; default theme ID kept as `opencode` (it's a real CSS theme name)
- [x] `packages/tui/src/context/editor.ts` — LSP clientInfo `name: "roastcode"`
- [x] Agent plan paths — `agent.ts` plan paths use `.roastcode/plans/`; `session.ts` plan output also uses `.roastcode/plans/`
- [x] `packages/opencode/src/skill/index.ts` — customize-opencode description says "roastcode"
- [x] `packages/opencode/src/cli/cmd/agent.ts` — local agent storage uses `.roastcode/agents`
- [ ] Consider renaming default theme or adding `roastcode` theme JSON

### P2 — polish

- [x] Optional subtitle under ROAST logo: `Wordmark` now rendered below logo on home (`packages/tui/src/routes/home.tsx`)
- [x] `SETUP_HELP` text: `"roast code — quick start"` → `"roastcode — quick start"`
- [x] `tui.ts` default command describe: `"start roast code tui"` → `"start roastcode TUI"`
- [ ] Tune roast voice in `roast.txt` / `.roastcode/product.md` (savage vs constructive)
- [x] `packages/opencode/src/cli/cmd/roast.ts` typecheck errors fixed (`format` cast, handler return)
- [ ] Native binary build: `packages/opencode/script/build.ts` — install script still dev-oriented

### P3 — nice to have

- [ ] Chain headless: auto-run roast then fix in one `roast fix` command (two-phase without TUI agent switch)
- [ ] Publish as standalone npm package `@thealxlabs/roastcode` or similar
- [ ] Desktop app / web app packages in monorepo still say opencode — out of scope unless user wants full rebrand

---

## Key files (edit these for roast work)

| Area | Path |
|------|------|
| V1 agents | `packages/opencode/src/agent/agent.ts` |
| Roast prompt | `packages/opencode/src/agent/prompt/roast.txt` |
| Fix prompt | `packages/opencode/src/agent/prompt/fix.txt` |
| V2 agents | `packages/core/src/plugin/agent.ts` |
| CLI roast/fix | `packages/opencode/src/cli/cmd/roast.ts` |
| CLI entry | `packages/opencode/src/index.ts` |
| TUI logo | `packages/tui/src/logo.ts` |
| TUI home | `packages/tui/src/routes/home.tsx` |
| Product instructions | `.roastcode/product.md` |
| User config | `roastcode.jsonc` |

---

## Commands reference

```bash
bun install
bun run roast                    # from repo root (package.json script)
cd packages/opencode && bun typecheck
cd packages/tui && bun typecheck
cd packages/opencode && bun test   # tests run from package dir, not root
```

**Branch naming (repo rules):** short hyphenated, e.g. `roast-agents`, `fix-tui-logo`  
**Commits:** `feat(tui): ...`, `fix(opencode): ...`

---

## Known issues / gotchas

1. **`opencode` vs fork.** Homebrew `/opt/homebrew/bin/opencode` is stock v1.16.2. Your fork code (native roast/fix agents, branding) runs from source via bun. To keep typing `opencode` while developing roastcode, run `./script/link-opencode-fork.sh` and point your zsh `opencode` function at `~/.roastcode/bin/opencode` (or put that dir first on PATH). Project `.opencode/agent/roast.md` + `fix.md` give Homebrew basic roast agents when cwd is this repo.
2. **`opencode` fails in this repo (fixed)** — was caused by `.opencode/opencode.jsonc` containing `references`, which Homebrew v1.16.2 rejects. Moved to `roastcode.jsonc`; `.opencode/opencode.jsonc` is now minimal.
3. **“BONG code”** — was broken block letters for R; fixed by ROAST-only logo + corrected glyphs.
4. **Roast acting helpful** — was one agent with edit perms + combined prompt; fixed by roast/fix split.
5. **Model not found** — use valid model in `roastcode.jsonc`; current: `gemini-2.5-flash-lite` + `OPENROUTER_API_KEY`.
6. **`database is locked`** — another roast/opencode instance is running; quit other TUI sessions first.
7. **Package names** stay `@opencode-ai/*` internally — user-facing copy should say roastcode.

---

## Success criteria (done when…)

- [ ] TUI home shows **ROAST** ASCII (not CODE, not “bong”, not plain opencode)
- [ ] **roast** agent outputs THE BURN / THE AUTOPSY / SCORE_JSON without editing files
- [ ] **fix** agent edits files from autopsy
- [ ] User sees **roastcode** in title, tips, errors — not OpenCode
- [ ] `roast` and `roast fix` work with user's API key

---

*Last updated: 2026-06-14 — branding cleanup (P1 complete), roast agent hardened (P0.4), roast.ts type errors fixed, Wordmark added to home, SETUP_HELP/tui.ts text fixed. Next: interactive TUI verification (P0.1-3).*