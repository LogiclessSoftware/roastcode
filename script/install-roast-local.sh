#!/usr/bin/env bash
set -euo pipefail

ROASTCODE_HOME="$(cd "$(dirname "$0")/.." && pwd)"
INSTALL_DIR="${ROASTCODE_INSTALL_DIR:-$HOME/.roastcode/bin}"
mkdir -p "$INSTALL_DIR"

cat > "$INSTALL_DIR/roast" <<EOF
#!/usr/bin/env bash
set -euo pipefail
ROASTCODE_HOME="$ROASTCODE_HOME"
exec bun run --cwd "\$ROASTCODE_HOME/packages/opencode" --conditions=browser src/index.ts "\$@"
EOF

chmod +x "$INSTALL_DIR/roast"
ln -sf "$INSTALL_DIR/roast" "$INSTALL_DIR/roastcode"

add_to_zshrc() {
  local line="export PATH=\"$INSTALL_DIR:\$PATH\""
  local zshrc="${ZDOTDIR:-$HOME}/.zshrc"
  if [[ -f "$zshrc" ]] && grep -Fq "$INSTALL_DIR" "$zshrc"; then
    echo "PATH already configured in $zshrc"
    return
  fi
  if [[ -f "$zshrc" ]]; then
    {
      echo ""
      echo "# roast code (TheAlxLabs)"
      echo "$line"
    } >> "$zshrc"
    echo "Added to $zshrc"
  else
    echo "Add this to your shell config:"
    echo "  $line"
  fi
}

if [[ ":$PATH:" != *":$INSTALL_DIR:"* ]]; then
  add_to_zshrc
else
  echo "Install dir already on PATH"
fi

echo ""
echo "Installed:"
echo "  $INSTALL_DIR/roast"
echo "  $INSTALL_DIR/roastcode -> roast"
echo ""
echo "Open a new terminal (or run: source ~/.zshrc), then:"
echo "  roast"