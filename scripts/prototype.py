"""Build the same site with relative file links for the offline design review."""
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
preview = ROOT/'preview'
subprocess.run([sys.executable, str(ROOT/'build.py'), '--output', str(preview)], check=True)

for page in preview.rglob('*.html'):
    def local_link(match):
        attr, url = match.groups()
        parts = urlsplit(url)
        target = preview/parts.path.lstrip('/')
        if parts.path.endswith('/'):
            target = target/'index.html'
        rel = os.path.relpath(target, page.parent)
        return f'{attr}="{rel}'+(f'#{parts.fragment}' if parts.fragment else '')+'"'
    page.write_text(re.sub(r'(src|href)="(/[^"]*)"', local_link, page.read_text()))

css = preview/'assets/style.css'
css.write_text(css.read_text().replace("url('/assets/", "url('"))
print('Open prototype.html to review the desktop and mobile layouts.')
