"""Test converter selection/quoting with stubs, never pretend Xcode ran on Linux."""
from pathlib import Path
import json
import os
import shutil
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parent.parent
archive = Path(subprocess.check_output(['python3', 'scripts/package-safari-kit.py'], cwd=root, text=True).strip())
with zipfile.ZipFile(archive) as kit:
    assert kit.testzip() is None
    assert (kit.getinfo('Build-Safari.command').external_attr >> 16) & 0o111
    assert json.loads(kit.read('Extension/manifest.json')) == json.loads((root / 'extension/manifest.json').read_text())
    assert kit.read('Extension/background.js') == (root / 'extension/background.js').read_bytes()
    assert kit.read('AppIcon-1024.png') == (root / 'mobile/assets/images/icon.png').read_bytes()
    assert 'START-HERE.md' in kit.namelist()
    with tempfile.TemporaryDirectory(prefix='sor7ed-safari-kit-') as tmp:
        work = Path(tmp)
        target = work / 'folder with spaces'
        kit.extractall(target)
        stubs = work / 'bin'
        stubs.mkdir()
        (stubs / 'uname').write_text('#!/bin/sh\necho Darwin\n')
        (stubs / 'xcrun').write_text('''#!/usr/bin/env python3
import os,sys,json
if sys.argv[1] == '--find':
    sys.exit(0 if sys.argv[2] == os.environ['AVAILABLE_PACKAGER'] else 1)
with open(os.environ['PACKAGER_ARGUMENTS'],'w') as f:json.dump(sys.argv[1:],f)
''')
        for file in stubs.iterdir(): file.chmod(0o755)
        arguments = work / 'arguments.json'
        for tool in ('safari-web-extension-packager', 'safari-web-extension-converter'):
            env = {**os.environ, 'PATH': str(stubs) + os.pathsep + os.environ['PATH'],
                   'AVAILABLE_PACKAGER': tool, 'PACKAGER_ARGUMENTS': str(arguments)}
            subprocess.run(['bash', str(target / 'Build-Safari.command')], env=env, check=True, capture_output=True)
            args = json.loads(arguments.read_text())
            assert args[0] == tool
            assert args[1] == str(target / 'Extension')
            assert args[args.index('--app-name') + 1] == 'Links by SOR7ED'
            assert args[args.index('--bundle-identifier') + 1] == 'com.sor7ed.links.safari'
            assert {'--swift', '--macos-only', '--copy-resources', '--no-open'} <= set(args)
            assert '--force' not in args
print('PASS Safari source kit, executable conversion script, modern/legacy tool selection and quoting (stubbed; no Apple build/signing performed)')
