#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
APP="$PWD/build/Clipboard Shelf.app"
mkdir -p "$APP/Contents/MacOS"
swiftc -module-cache-path "$PWD/build/module-cache" Sources/main.swift -o "$APP/Contents/MacOS/Clipboard Shelf" -framework AppKit -framework SwiftUI -framework ApplicationServices -framework Carbon
cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Clipboard Shelf</string>
<key>CFBundleDisplayName</key><string>Clipboard Shelf</string>
<key>CFBundleIdentifier</key><string>local.clipboardshelf.app</string>
<key>CFBundleVersion</key><string>1</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleExecutable</key><string>Clipboard Shelf</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSUIElement</key><true/>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
# Sign locally; macOS may ask for Accessibility permission again after rebuilding.
xattr -d com.apple.FinderInfo "$APP" 2>/dev/null || true
codesign --force --sign - "$APP" >/dev/null
printf 'Built %s\n' "$APP"
