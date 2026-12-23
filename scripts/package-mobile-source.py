"""Prepare reproducible app source, never mislabel it as a signed native binary."""
from pathlib import Path
import json
import subprocess
import zipfile

root = Path(__file__).resolve().parent.parent
app = json.loads((root / 'mobile/app.json').read_text())['expo']
version = app['version']
package = json.loads((root / 'mobile/package.json').read_text())
lock = json.loads((root / 'mobile/package-lock.json').read_text())
assert package['version'] == lock['version'] == lock['packages']['']['version'] == version
assert app['android']['package'] == app['ios']['bundleIdentifier'] == 'com.sor7ed.mobile'
paths = subprocess.check_output(['git', 'ls-files', '-z', 'mobile', 'web/src/app/_consumer/draft.ts', 'web/src/app/_consumer/extension-approval.ts'], cwd=root).decode().strip('\0').split('\0')
readme = f'''# Keep It {version} — app source/build kit

Save to WhatsApp. By SOR7ED.

This is source code for an Android/iOS build, **not a signed AAB, APK or IPA**.
No store submission is included. The old 1.1.2/build 6 bundle is not relabelled or included.

## Build

Use Node.js 22 and sign in to the existing Expo account:

```sh
cd mobile
npm ci
npm run typecheck
npm test
npx expo install --check
npx expo export --platform all
npx eas-cli@latest login
EAS_NO_VCS=1 npx eas-cli@latest build --platform android --profile production
```

Run `BUILD-ANDROID.sh` after Expo login as a shortcut for dependency installation and the Android production build. EAS builds in the cloud; account quota or charges depend on your Expo plan. Do not start a paid build without checking your account.

For iPhone, use `EAS_NO_VCS=1 npx eas-cli@latest build --platform ios --profile production` instead. Apple signing is required, including the Share Extension.

Use the existing Expo project `e8a6eb2d-c938-4b5f-b6ed-71aa52741509` under `sor7ed`. Keep the current app/signing credentials. Do not create a replacement app or upload key. Both app identifiers remain `com.sor7ed.mobile`; the iOS Share Extension keeps `com.sor7ed.mobile.share-extension`. The `sor7ed` URL scheme stays unchanged.

Production uses EAS remote versioning with auto-increment. The previous verified Android version code was 6; let EAS allocate a newer code rather than reusing it. No Android version code has been reserved by this source kit.

## What changed since app 1.1.2 build 6

- Display name and phone Share menu: Keep It.
- Store subtitle: Save to WhatsApp.
- Clearer text, form borders and muted text contrast from current app source.
- Current Expo, Router and development-client dependency updates.
- Existing account, sign-in, WhatsApp and separate On device library retained.

The website's content migration and new hero are already hosted changes; rebuilding the app is not what deploys them.

## Before upload

Download the generated signed AAB and verify the version, application ID and existing signing identity. Test on an actual device using `mobile/store/device-checks.md`. JavaScript checks do not prove OS sharing or WhatsApp delivery. Use `mobile/store/listing.md` for the renamed store copy. Update the existing store listing, not a new application.
'''
build = '''#!/bin/bash
set -euo pipefail
TASK_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$TASK_DIR/mobile"
npm ci
npx eas-cli@latest whoami
EAS_NO_VCS=1 npx eas-cli@latest build --platform android --profile production
'''
out = root / 'dist' / f'Keep-It-App-v{version}-SOURCE-BUILD-KIT.zip'
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as archive:
    for name in paths:
        path = Path(name)
        assert not any(part in {'node_modules', '.git', 'android', 'ios', '.expo'} for part in path.parts)
        assert not path.name.startswith('.env') and path.suffix not in {'.jks', '.keystore', '.p8', '.p12', '.pem', '.key', '.mobileprovision'}
        archive.write(root / path, name)
    archive.writestr('START-HERE.md', readme)
    script = zipfile.ZipInfo('BUILD-ANDROID.sh')
    script.create_system = 3
    script.external_attr = 0o100755 << 16
    script.compress_type = zipfile.ZIP_DEFLATED
    archive.writestr(script, build)
    archive.writestr('release.json', json.dumps({'product':app['name'], 'version':version, 'kind':'source-build-kit', 'sourceCommit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(), 'nativeBuildCreated':False, 'storeSubmission':False}, indent=2)+'\n')
print(out)
