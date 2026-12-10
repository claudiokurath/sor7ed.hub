"""Prepare source and a Mac conversion script, without claiming a native build."""
from pathlib import Path
import json
import subprocess
import zipfile

root = Path(__file__).resolve().parent.parent
version = json.loads((root / 'extension/manifest.json').read_text())['version']
source_zip = Path(subprocess.check_output(
    ['python3', 'scripts/package-extension.py', '--browser', 'safari'], cwd=root, text=True,
).strip())
out = root / 'dist' / f'Links-by-SOR7ED-Safari-Mac-Conversion-Kit-v{version}.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as kit:
    with zipfile.ZipFile(source_zip) as source:
        for name in source.namelist():
            kit.writestr('Extension/' + name, source.read(name))
    script = zipfile.ZipInfo('Build-Safari.command')
    script.create_system = 3
    script.external_attr = 0o100755 << 16
    script.compress_type = zipfile.ZIP_DEFLATED
    kit.writestr(script, (root / 'extension/Build-Safari.command').read_bytes())
    kit.write(root / 'extension/BROWSER-RELEASES.md', 'START-HERE.md')
    kit.write(root / 'extension/STORE-LISTING.txt', 'STORE-LISTING.txt')
    kit.write(root / 'mobile/assets/images/icon.png', 'AppIcon-1024.png')
print(out)
