import type { Argv } from "yargs"
import { existsSync } from "fs"
import path from "path"
import { Effect } from "effect"
import { effectCmd, fail } from "../effect-cmd"
import { UI } from "../ui"
import { RunCommand } from "./run"

type RoastArgs = {
  path?: string
  diff?: string
  format?: "default" | "json"
  model?: string
  style?: "savage" | "brutal" | "merciful"
  "report-only"?: boolean
}

function roastMessage(args: RoastArgs, piped?: string): string {
  const diff = args.diff ?? (piped?.trim() ? piped : undefined)
  const style = args.style ? `\n\nRoast style: ${args.style}.` : ""

  if (diff) {
    return `Roast this diff and fix all issues in the affected files.${style}\n\n\`\`\`diff\n${diff}\n\`\`\``
  }

  if (args.path) {
    const mode = args["report-only"]
      ? "Roast the attached path. Report only — do not fix anything."
      : "Fix all issues from THE AUTOPSY for the attached path. If no roast exists in this session yet, inspect the code, identify issues, and fix them."
    return `${mode}${style}`
  }

  if (piped?.trim()) {
    return `${piped.trim()}${style}`
  }

  return ""
}

const SETUP_HELP = `roastcode — quick start

1. Set an API key (pick one):
   export OPENROUTER_API_KEY=sk-...     # recommended
   export OPENAI_API_KEY=sk-...
   export ANTHROPIC_API_KEY=sk-...

2. Open the TUI:
   roast                                  # roast agent (review only)

3. Headless from CLI:
   roast fix .                            # fix agent — apply fixes
   roast fix src/foo.ts                   # fix a single file
   roast fix --report-only .              # roast only, no fixes
   git diff | roast fix                   # roast a diff

4. Check providers/models:
   roast providers list
   roast models
`

function resolvePath(input?: string) {
  return input
}

export const RoastCommand = effectCmd({
  command: "fix [path]",
  describe: "Headless: roast code and fix what it finds (use bare `roast` for TUI)",
  builder: (yargs: Argv) =>
    yargs
      .usage("fix [path] [options]\n\n  headless roast — use `roast` alone to open the TUI")
      .example("roast fix .", "roast the current directory")
      .example("roast fix src/index.ts", "roast a single file")
      .example("roast fix --report-only .", "roast without fixing")
      .example("git diff | roast fix", "roast piped diff")
      .positional("path", {
        describe: "file or directory to roast",
        type: "string",
      })
      .option("report-only", {
        describe: "only output the roast report, do not fix",
        type: "boolean",
        default: false,
      })
      .option("diff", {
        describe: "roast a diff string instead of a file",
        type: "string",
      })
      .option("format", {
        type: "string",
        choices: ["default", "json"],
        default: "default",
        describe: "output format: default (terminal) or json",
      })
      .option("model", {
        type: "string",
        alias: ["m"],
        describe: "model in provider/model format",
      })
      .option("style", {
        type: "string",
        choices: ["savage", "brutal", "merciful"],
        describe: "roast intensity",
      }),
  handler: Effect.fn("Cli.roast")(function* (args) {
    const piped = process.stdin.isTTY ? undefined : yield* Effect.promise(() => Bun.stdin.text())
    const target = resolvePath(args.path)
    const roastArgs: RoastArgs = { format: args.format as RoastArgs["format"], path: target, diff: args.diff, style: args.style as RoastArgs["style"], "report-only": args["report-only"] }
    const message = roastMessage(roastArgs, piped)

    if (!message.trim() || !target) {
      UI.println(SETUP_HELP)
      return yield* fail("Nothing to roast — provide a path, --diff, or pipe a diff via stdin")
    }

    const resolved = path.resolve(process.cwd(), target)
    if (!existsSync(resolved)) {
      return yield* fail(`Path not found: ${target}`)
    }

    if (!RunCommand.handler) {
      return yield* fail("internal error: run handler unavailable")
    }

    UI.println(UI.Style.TEXT_HIGHLIGHT_BOLD + "roastcode" + UI.Style.TEXT_NORMAL, `→ ${target}`)
    UI.empty()

    const handlerResult = RunCommand.handler({
      message: [message],
      agent: args["report-only"] ? "roast" : "fix",
      file: [target],
      format: args.format ?? "default",
      model: args.model,
      dangerouslySkipPermissions: true,
      interactive: false,
      replay: true,
    } as never)
    yield* handlerResult ? Effect.promise(() => handlerResult) : Effect.void
  }),
})