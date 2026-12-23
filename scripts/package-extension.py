"""Package the shared WebExtension for each desktop browser's submission flow."""
from pathlib import Path
from urllib.parse import urlparse
import argparse
import json
import zipfile
import shutil

parser = argparse.ArgumentParser()
parser.add_argument('--browser', choices=['chrome', 'firefox', 'edge', 'safari'], default='chrome')
parser.add_argument('--dev-origin', help='Explicit loopback origin for a development-only ZIP')
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
source = (root / 'extension/background.js').read_text()
manifest = json.loads((root / 'extension/manifest.json').read_text())
version = manifest['version']
name = f'Keep-It-Chrome-v{version}.zip'
if args.browser == 'firefox':
    manifest['description'] = 'Save to WhatsApp'
    manifest['background'] = {'scripts': ['background.js'], 'type': 'module'}
    manifest['browser_specific_settings'] = {'gecko': {
        'id': 'sor7ed-links@sor7ed.com',
        'strict_min_version': '140.0',
        'data_collection_permissions': {'required': ['browsingActivity', 'websiteContent']},
    }}
    name = f'Keep-It-Firefox-v{version}.zip'
elif args.browser in ('edge', 'safari'):
    # Edge and macOS Safari support this MV3 service-worker manifest. Safari's
    # ZIP is input to Apple's packager, not a signed app or installable XPI.
    name = f'Keep-It-{args.browser.title()}-v{version}.zip'
if args.dev_origin:
    u = urlparse(args.dev_origin)
    if u.hostname not in {'localhost', '127.0.0.1'} or u.scheme not in {'http', 'https'} or u.path not in {'', '/'} or u.query or u.fragment or u.username:
        raise SystemExit('Development origin must be a loopback HTTP(S) origin')
    source = source.replace('"https://www.sor7ed.com"', json.dumps(args.dev_origin.rstrip('/')))
    manifest['host_permissions'] = [args.dev_origin.rstrip('/') + '/*']
    name = name.removesuffix('.zip') + '-DEVELOPMENT.zip'
out = root / 'dist' / name
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as archive:
    archive.writestr('manifest.json', json.dumps(manifest, indent=2) + '\n')
    archive.writestr('background.js', source)
    for icon in sorted((root / 'extension/icons').glob('*.png')):
        archive.write(icon, 'icons/' + icon.name)
if args.browser == 'chrome':
    # Retain the historical local package filename for existing release tooling.
    legacy = 'send-to-sorted-extension-DEVELOPMENT.zip' if args.dev_origin else 'send-to-sorted-extension.zip'
    shutil.copyfile(out, root / 'dist' / legacy)
print(out)
