import { TextAttributes } from "@opentui/core"
import { useTheme } from "../context/theme"

export function Wordmark() {
  const { theme } = useTheme()

  return (
    <box flexDirection="column" alignItems="center" gap={0}>
      <text fg={theme.text} attributes={TextAttributes.BOLD}>
        roastcode
      </text>
      <text fg={theme.textMuted}>brutally honest code review · TheAlxLabs</text>
    </box>
  )
}