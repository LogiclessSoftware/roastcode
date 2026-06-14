<p align="center">
  <pre align="center">
                        ▄
█▀▀▄ █▀▀█ █▀▀█ ▄▀▀█ ▀▀█▀
█ ▀█ █  █ █  █ ▀▀▀█  ▄█▄
▀▀▀▀ ▀▀▀▀ ▀▀▀▀ ▀▀▀▀   ▀
  </pre>
</p>
<p align="center"><strong>roastcode</strong> — brutally honest code review, CLI native.</p>
<p align="center">
  <a href="#quick-start"><img alt="Quick start" src="https://img.shields.io/badge/quick--start-%23e8ff47?style=flat-square" /></a>
  <a href="#agents"><img alt="Agents" src="https://img.shields.io/badge/agents-%23f97316?style=flat-square" /></a>
  <a href="#usage"><img alt="Usage" src="https://img.shields.io/badge/usage-%2322c55e?style=flat-square" /></a>
</p>

---

**roastcode** is a CLI that roasts bad code and fixes what it finds. Fork of [opencode](https://github.com/anomalyco/opencode), rebuilt around two agents: **roast** (read-only review) and **fix** (applies the autopsy).

## Quick start

```bash
bun install
export OPENROUTER_API_KEY=sk-...
roast                          # TUI — roast agent
roast fix .                    # headless — fix agent
roast fix --report-only src/   # roast only, no edits
```

## Agents

| Agent | Role | Permissions |
|-------|------|-------------|
| **roast** | THE BURN, THE AUTOPSY, THE SCORE, THE VERDICT | read-only — edit/write/task denied |
| **fix** | Apply every issue from THE AUTOPSY | full edit/write |

Switch agents in the TUI with `<tab>` or run headless with `roast fix`.

## Usage

### TUI

```bash
roast
```

Connects via the built-in provider system. Run `/connect` if no API key is configured.

### Headless

```bash
roast fix .                         # review + fix everything
roast fix src/foo.ts                # single file
roast fix --report-only .           # review only, no fixes
git diff | roast fix                # review a diff
```

### Options

| Flag | Description |
|------|-------------|
| `--report-only` | Roast without fixing |
| `--format` | `default` (terminal) or `json` |
| `--style` | `savage`, `brutal`, or `merciful` |
| `-m, --model` | Model in `provider/model` format |

## Configuration

Config lives in `roastcode.jsonc` at the project root. Default model is `openrouter/google/gemini-2.5-flash-lite`.

```jsonc
{
  "default_agent": "roast",
  "model": "openrouter/google/gemini-2.5-flash-lite",
  "instructions": [".roastcode/product.md"]
}
```

## Development

```bash
bun install
bun run roast                          # from repo root
cd packages/opencode && bun typecheck
cd packages/tui && bun typecheck
```

## License

Apache 2.0 — see [LICENSE](LICENSE).
