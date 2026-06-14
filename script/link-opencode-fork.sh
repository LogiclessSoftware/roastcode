#!/usr/bin/env bash
set -euo pipefail

# Point the `opencode` command at this roastcode fork (live from source via bun).
# Use this when you want to keep typing `opencode` while developing roastcode.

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
ln -sf "$INSTALL_DIR/roast" "$INSTALL_DIR/opencode"

add_to_zshrc() {
  local path_line="export PATH=\"$INSTALL_DIR:\$PATH\""
  local zshrc="${ZDOTDIR:-$HOME}/.zshrc"
  if [[ -f "$zshrc" ]] && grep -Fq "$INSTALL_DIR" "$zshrc"; then
    echo "PATH already configured in $zshrc"
    return
  fi
  if [[ -f "$zshrc" ]]; then
    {
      echo ""
      echo "# roastcode fork — opencode/roast from source"
      echo "$path_line"
    } >> "$zshrc"
    echo "Added to $zshrc"
  else
    echo "Add this to your shell config:"
    echo "  $path_line"
  fi
}

if [[ ":$PATH:" != *":$INSTALL_DIR:"* ]]; then
  add_to_zshrc
fi

echo ""
echo "Linked fork binaries:"
echo "  $INSTALL_DIR/opencode   -> roastcode source (bun)"
echo "  $INSTALL_DIR/roast"
echo "  $INSTALL_DIR/roastcode"
echo ""
echo "If you have a zsh 'opencode' function that calls /opt/homebrew/bin/opencode,"
echo "update it to use the fork, for example:"
echo ""
echo "  opencode() {"
echo "    $INSTALL_DIR/opencode \"\$@\""
echo "  }"
echo ""
echo "Or remove the function and rely on PATH (after: source ~/.zshrc)."
echo ""
echo "Stock Homebrew opencode remains at: /opt/homebrew/bin/opencode"
echo "Fork opencode (this repo):          $INSTALL_DIR/opencode"