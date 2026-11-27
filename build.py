"""Build the public portfolio from the explicitly selected content directories."""
import argparse
from datetime import date
import json
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory

from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape
from markdown_it import MarkdownIt
from markupsafe import Markup
import yaml

ROOT = Path(__file__).resolve().parent
SITE = ROOT/'site'
env = Environment(loader=FileSystemLoader(ROOT/'templates'), autoescape=select_autoescape(),
                  undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
markdown = MarkdownIt('commonmark')


def articles(directory):
    for path in sorted(directory.glob('*.md')):
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', path.stem):
            raise ValueError(f'Use a lowercase URL slug for {path.name}')
        front, body = path.read_text().removeprefix('---\n').split('\n---\n', 1)
        data = yaml.safe_load(front)
        if data.get('draft', False):
            continue
        yield dict(data, slug=path.stem, body=Markup(markdown.render(body)))


def build(output=ROOT/'dist', posts_dir=SITE/'posts', pi=False):
    output = Path(output).resolve()
    if output.exists() and any(output.iterdir()) and not (output/'.portfolio-build').is_file():
        raise ValueError(f'Refusing to replace unrelated files in {output}')
    groups = json.loads((SITE/'skills.json').read_text())
    work = sorted(articles(SITE/'work'), key=lambda item: item['order'])
    stories = {item['slug']: item for item in work}
    posts = sorted(articles(posts_dir), key=lambda item: (item['date'], item['slug']), reverse=True)
    for post in posts:
        if not isinstance(post['date'], date) or not post['summary'].strip():
            raise ValueError(f"Post {post['slug']} needs a date and summary")
    icons = {path.stem for path in (SITE/'assets/icons').glob('*.svg')}
    common = dict(groups=groups, work=work[:3], stories=stories, posts=posts, pi=pi, icons=icons,
                  medal=(SITE/'assets/medal.webp').exists(),
                  atelier=(SITE/'assets/atelier-hero.webp').exists())
    def render(template, **context):
        return env.get_template(template+'.html').render(**common, **context)
    panels = {}
    def panel(path, title, group=None, entry=None):
        panels[path] = dict(title=title, html=render('panel', group=group, entry=entry))
    panel('/skills/', 'Skills')
    for group in groups:
        panel('/skills/folders/'+group['slug']+'/', group['name'], group)
        for entry in group['entries']:
            path = '/skills/'+entry['slug']+'/'
            if path in panels:
                raise ValueError('Duplicate skill URL '+path)
            panel(path, entry['name'], group, entry)

    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as tmp:
        stage = Path(tmp)/'build'
        stage.mkdir()
        def page(route, template, title, **context):
            dest = stage/route.strip('/')/'index.html'
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(render(template, title=title, route=route, **context))
        shutil.copytree(SITE/'assets', stage/'assets')
        (stage/'assets/phone-panels.js').write_text('window.skillPanels = '+json.dumps(panels, ensure_ascii=False)+';\n')
        page('/', 'home', 'Krishna Misra — Founding AI Engineer', panel_html=panels['/skills/']['html'])
        for route, data in panels.items():
            page(route, 'skills', data['title'], panel_html=data['html'])
        for item in work:
            page('/work/'+item['slug']+'/', 'article', item['title'], item=item, is_post=False)
        page('/blog/', 'blog', 'Blog')
        for post in posts:
            page('/blog/'+post['slug']+'/', 'article', post['title'], item=post, is_post=True)
        page('/resume/', 'resume', 'Résumé')
        (stage/'.portfolio-build').touch()
        # Stage the entire release first so withdrawn posts and failed builds are safe.
        previous = Path(tmp)/'previous'
        if output.exists():
            output.rename(previous)
        try:
            stage.rename(output)
        except OSError:
            if previous.exists():
                previous.rename(output)
            raise
    return len(panels) + len(work) + len(posts) + 3


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=Path, default=ROOT/'dist')
    parser.add_argument('--posts', type=Path, default=SITE/'posts')
    parser.add_argument('--pi', action='store_true', help='Include the Raspberry Pi hosting credit')
    args = parser.parse_args()
    count = build(args.output, args.posts, args.pi)
    print(f'Built {count} pages in {args.output}')
