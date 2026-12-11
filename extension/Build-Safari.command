#!/bin/bash
# Run on a Mac with full Xcode installed; never signs or publishes automatically.
set -euo pipefail
TASK_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ "$(uname -s)" != "Darwin" ]; then
  echo 'Use this script on a Mac with Xcode, or upload the Safari ZIP through App Store Connect.' >&2
  exit 1
fi
if ! command -v xcrun >/dev/null 2>&1; then
  echo 'Install Xcode, launch it once, then try again.' >&2
  exit 1
fi
if xcrun --find safari-web-extension-packager >/dev/null 2>&1; then
  PACKAGER_TOOL='safari-web-extension-packager'
elif xcrun --find safari-web-extension-converter >/dev/null 2>&1; then
  PACKAGER_TOOL='safari-web-extension-converter'
else
  echo 'Select full Xcode in Xcode Settings > Locations > Command Line Tools, then try again.' >&2
  exit 1
fi
xcrun "$PACKAGER_TOOL" "$TASK_DIR/Extension" \
  --project-location "$TASK_DIR/Xcode" \
  --app-name 'Links by SOR7ED' \
  --bundle-identifier 'com.sor7ed.links.safari' \
  --swift --macos-only --copy-resources --no-open
printf '\nProject prepared in %s/Xcode. Open it in Xcode, select your signing team and run on your Mac.\n' "$TASK_DIR"
printf 'Test the extension before creating an App Store archive. No App Store submission was requested; review Apple’s packaging output and signing settings before distribution.\n'
