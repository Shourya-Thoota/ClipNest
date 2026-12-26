#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

APP="$PWD/build/Clipboard Shelf.app"
BIN="$APP/Contents/MacOS/Clipboard Shelf"
WORK="$PWD/build/.arch"
CACHE="$PWD/build/module-cache"
SOURCES=(Sources/main.swift Sources/History.swift Sources/ContentView.swift)
FRAMEWORKS=(-framework AppKit -framework SwiftUI -framework ApplicationServices -framework Carbon)

rm -rf "$APP" "$WORK"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$WORK"

# Intel Macs: macOS 10.15 Catalina and later. Apple silicon: macOS 11.0 and later.
X86_TARGET="x86_64-apple-macos10.15"
ARM_TARGET="arm64-apple-macos11.0"

set +e
swiftc -module-cache-path "$CACHE" -target "$X86_TARGET" -O "${SOURCES[@]}" \
  -o "$WORK/x86_64" "${FRAMEWORKS[@]}" >"$WORK/x86_64.log" 2>&1
X86_STATUS=$?
swiftc -module-cache-path "$CACHE" -target "$ARM_TARGET" -O "${SOURCES[@]}" \
  -o "$WORK/arm64" "${FRAMEWORKS[@]}" >"$WORK/arm64.log" 2>&1
ARM_STATUS=$?
set -e

if [ "$X86_STATUS" -ne 0 ] && [ "$ARM_STATUS" -ne 0 ]; then
  echo "Build failed." >&2
  echo "--- x86_64 (macOS 10.15+) ---" >&2
  cat "$WORK/x86_64.log" >&2
  echo "--- arm64 (macOS 11.0+) ---" >&2
  cat "$WORK/arm64.log" >&2
  exit 1
fi

if [ "$X86_STATUS" -eq 0 ] && [ "$ARM_STATUS" -eq 0 ]; then
  lipo -create "$WORK/x86_64" "$WORK/arm64" -output "$BIN"
  echo "Built universal binary (x86_64 for macOS 10.15+, arm64 for macOS 11.0+)"
elif [ "$X86_STATUS" -eq 0 ]; then
  cp "$WORK/x86_64" "$BIN"
  echo "Built x86_64 binary for macOS 10.15+ (this toolchain could not build the arm64 slice)"
else
  cp "$WORK/arm64" "$BIN"
  echo "Built arm64 binary for macOS 11.0+ (this toolchain could not build the x86_64 slice)"
fi
chmod +x "$BIN"

cp Resources/AppIcon.icns "$APP/Contents/Resources/AppIcon.icns"

cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Clipboard Shelf</string>
<key>CFBundleDisplayName</key><string>Clipboard Shelf</string>
<key>CFBundleIdentifier</key><string>local.clipboardshelf.app</string>
<key>CFBundleVersion</key><string>2</string>
<key>CFBundleShortVersionString</key><string>1.1</string>
<key>CFBundleExecutable</key><string>Clipboard Shelf</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>LSMinimumSystemVersion</key><string>10.15</string>
<key>LSUIElement</key><true/>
<key>NSHighResolutionCapable</key><true/>
<key>NSHumanReadableCopyright</key><string>© 2026 Vibhav Thoota · MIT License</string>
</dict></plist>
PLIST

# Sign locally; macOS may ask for Accessibility permission again after rebuilding.
xattr -d com.apple.FinderInfo "$APP" 2>/dev/null || true
codesign --force --sign - "$APP" >/dev/null
printf 'Built %s\n' "$APP"
