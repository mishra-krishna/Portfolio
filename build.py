"""Build the public portfolio from the explicitly selected content directories."""
import argparse
from datetime import date
from email.utils import parsedate_to_datetime
import gzip
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen
from xml.etree import ElementTree

from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape
from markdown_it import MarkdownIt
from markupsafe import Markup
import yaml

ROOT = Path(__file__).resolve().parent
SITE = ROOT/'site'
SITE_URL = 'https://www.krishnamisra.com'  # canonical links, social previews and the sitemap
BLOG_URL = 'https://blog.krishnamisra.com/'  # WriteFreely; its RSS feed lists the latest posts on the homepage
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
        yield dict(data, slug=path.stem, body=Markup(markdown.render(body)), source=body)


def feed(url):
    """Latest posts from the blog's RSS feed. A blog outage must not block a portfolio release."""
    try:
        # Cloudflare in front of the blog rejects urllib's default User-Agent.
        with urlopen(Request(url, headers={'User-Agent': 'portfolio-build/1'}), timeout=10) as response:
            items = list(ElementTree.parse(response).getroot().iter('item'))
    except (OSError, ElementTree.ParseError) as error:
        print(f'Blog feed unavailable, building without posts: {error}')
        return []
    posts = []
    for item in items:
        link = item.findtext('link', '').strip()
        if not link.startswith(BLOG_URL):  # the feed is fetched over the network; only link to the blog itself
            continue
        try:
            published = parsedate_to_datetime(item.findtext('pubDate', '')).date()
        except ValueError:  # a post with a missing or broken date is dropped, not the release
            continue
        # WriteFreely escapes its CDATA wrapper; left in, the tag regex below would eat the whole description.
        description = re.sub(r'^\s*<!\[CDATA\[|\]\]>\s*$', '', item.findtext('description', ''))
        text = ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', description)).split())
        summary = text if len(text) <= 200 else text[:200].rsplit(' ', 1)[0]+'…'
        posts.append(dict(title=item.findtext('title', '').strip() or summary, link=link, summary=summary,
                          date=published))
    return sorted(posts, key=lambda post: post['date'], reverse=True)


def card_lines(item):
    """Title-card lines: strings, or {big: text} for the blown-up line."""
    lines = []
    for entry in item.get('card') or [item['title']]:
        entry = entry if isinstance(entry, dict) else {'line': entry}
        text = entry.get('big') or entry['line']
        lines.append(dict(text=text, big='big' in entry,
                          sep='' if text.endswith('-') else ' '))
    if ''.join(l['text']+l['sep'] for l in lines).strip() != item['title']:
        raise ValueError(f"Title card for {item['slug']} must read as its title")
    return lines


def month(value):
    if not re.fullmatch(r'\d{4}-(0[1-9]|1[0-2])', str(value)):
        raise ValueError(f'Use YYYY-MM for trace months, not {value!r}')
    year, mon = map(int, str(value).split('-'))
    return year*12 + mon - 1


def when(lo, hi, running=False):
    """'Sep 2025', 'Aug to Nov 2024', 'Mar 2025 to Feb 2026', 'Sep 2026 to now' from month indices."""
    name = lambda m, year=True: date(m//12, m%12+1, 1).strftime('%b %Y' if year else '%b')
    if running:
        return f'{name(lo)} to now'
    if lo == hi:
        return name(lo)
    return f'{name(lo, lo//12 != hi//12)} to {name(hi)}'


def trace(root):
    """Render span bodies and place each dated span as a percentage of the root's months."""
    first, last = month(root['start']), month(root['end'])
    total = last - first + 1
    bar = lambda lo, hi: f'--start:{(lo-first)/total*100:.2f}%;--len:{(hi-lo+1)/total*100:.2f}%'
    def walk(span, lo, hi):
        if span.get('body'):
            span['body'] = Markup(markdown.render(span['body']))
        for child in span.get('children', []):
            clo, chi = lo, hi
            if 'start' in child:
                clo, chi = month(child['start']), month(child.get('end', child['start']))
                if not lo <= clo <= chi <= hi:
                    raise ValueError(f"Trace span {child['id']} falls outside {span['id']}")
                child['months'] = chi - clo + 1
                child['bar'] = bar(clo, chi)
                child['at'] = f'{(clo-first)/total*100:.2f}'
                child['began'] = when(clo, clo)  # the axis marker sits on the start month
                child['when'] = when(clo, chi, child.get('status') == 'running' and chi == last)
            walk(child, clo, chi)  # undated children are checked against their parent's range
        return span
    root['ticks'] = [(year, f'{(year*12-first)/total*100:.2f}%') for year in range(first//12+1, last//12+1)]
    root['first'] = when(first, first)
    return walk(root, first, last)


def external_links(page):
    """Off-site links open in a new tab; links to this site stay in the current one."""
    def tag(m):
        a = m.group(0)
        href = re.search(r'\shref="([^"]*)"', a)
        if not href or not re.match(r'https?://', href.group(1)) or href.group(1).startswith(SITE_URL) or ' target=' in a:
            return a
        if ' rel="' in a:  # merge, never repeat the attribute: parsers keep only the first one
            return a.replace(' rel="', ' target="_blank" rel="noopener ', 1)
        return a[:-1] + ' target="_blank" rel="noopener">'
    return re.sub(r'<a\s[^>]*>', tag, page)


assert external_links('<a href="https://x.org/">x</a><a href="/w/">w</a><a class="b" href="https://www.krishnamisra.com/r/">r</a><a href="mailto:a@b">m</a><a href="https://m.s/@k" rel="me">k</a>') == \
    '<a href="https://x.org/" target="_blank" rel="noopener">x</a><a href="/w/">w</a><a class="b" href="https://www.krishnamisra.com/r/">r</a><a href="mailto:a@b">m</a><a href="https://m.s/@k" target="_blank" rel="noopener me">k</a>'


def tool_map(groups):
    """Map positions from scripts/embed_tools.py, checked against the tool text they were computed from."""
    data = json.loads((SITE/'tool-map.json').read_text())
    for group in groups:
        for entry in group['entries']:
            placed = data['tools'].get(entry['slug'])
            text = entry['name'] + '. ' + entry['meaning']
            if not placed or placed['text_sha'] != hashlib.sha1(text.encode()).hexdigest():
                raise ValueError(f"site/tool-map.json is stale for {entry['slug']}: rerun scripts/embed_tools.py")
            if not isinstance(entry.get('year'), int) or not 1900 <= entry['year'] <= date.today().year:
                raise ValueError(f"site/skills.json needs the year {entry['slug']} began")
            placed.update(name=entry['name'], group=group['slug'], year=entry['year'])
    if len(data['tools']) != sum(len(group['entries']) for group in groups):
        raise ValueError('site/tool-map.json places tools that are no longer listed: rerun scripts/embed_tools.py')
    data['time'] = time_layout(groups, data['tools'])
    return data


def year_x(year):
    """Time view x: 1950-2000 gets the left quarter, the busy decades after it the rest."""
    return 6 + (year - 1950) * 28 / 50 if year < 2000 else 34 + (year - 2000) * 62 / 26


def time_layout(groups, tools):
    """Time view: one lane per folder, tools at the year they began, close ones stacked."""
    for lane, group in enumerate(groups):
        placed = []
        for entry in sorted(group['entries'], key=lambda e: e['year']):
            x = year_x(entry['year'])
            row = next(r for r in (0, -3.5, 3.5, -7, 7, -10.5, 10.5)
                       if all(abs(x - px) >= 3.2 for px, pr in placed if pr == r))
            placed.append((x, row))
            tools[entry['slug']].update(tx=round(x, 2), ty=12 + 15 * lane + row)
    return dict(ticks=[(y, round(year_x(y), 2)) for y in (1950, 1975, 2000, 2010, 2020)],
                lanes=[(g["short"], 12 + 15 * i) for i, g in enumerate(groups)])


def version_assets(stage):
    """Add ?v=<content hash> to every CSS and JS reference, so a browser or Cloudflare never pairs new HTML
    with a stylesheet or script cached from an older release (nginx sends no Cache-Control)."""
    assets = stage/'assets'
    digest = lambda path: hashlib.sha1(path.read_bytes()).hexdigest()[:10]
    names = [p.relative_to(assets).as_posix() for p in assets.rglob('*') if p.suffix in {'.css', '.js'}]
    alt = '|'.join(re.escape(n) for n in sorted(names, key=len, reverse=True))
    # Stylesheets import and loaders fetch by relative name; the files they name must not name others in turn.
    inner = re.compile(rf'''(?<=["'(])(?:\./)?({alt})(?=["')])''')
    hashes = {n: digest(assets/n) for n in names}
    rewritten = set()
    for name in names:
        path = assets/name
        text = path.read_text()
        new = inner.sub(lambda m: f'{m.group(0)}?v={hashes[m.group(1)]}', text)
        if new != text:
            path.write_text(new)
            rewritten.add(name)
    leaked = {m.group(1) for name in rewritten for m in inner.finditer((assets/name).read_text())} & rewritten
    assert not leaked, f'versioned assets that version others in turn: {leaked}'
    hashes.update({n: digest(assets/n) for n in rewritten})
    page_ref = re.compile(rf'''(?<=["'])/assets/({alt})(?=["'])''')
    for page in stage.rglob('*.html'):
        text = page.read_text()
        page.write_text(page_ref.sub(lambda m: f'{m.group(0)}?v={hashes[m.group(1)]}', text))


def build(output=ROOT/'dist', feed_url=BLOG_URL+'feed/', pi=False):
    output = Path(output).resolve()
    if output.exists() and any(output.iterdir()) and not (output/'.portfolio-build').is_file():
        raise ValueError(f'Refusing to replace unrelated files in {output}')
    groups = json.loads((SITE/'skills.json').read_text())
    work = sorted(articles(SITE/'work'), key=lambda item: item['order'])
    stories = {item['slug']: item for item in work}
    for item in work:
        item['card'] = card_lines(item)
    posts = feed(feed_url)
    icons = {path.stem for path in (SITE/'assets/icons').glob('*.svg')}
    common = dict(groups=groups, tool_map=tool_map(groups), work=work, stories=stories, posts=posts, blog_url=BLOG_URL, pi=pi, icons=icons, site_url=SITE_URL,
                  trace=trace(yaml.safe_load((SITE/'trace.yaml').read_text())),
                  medal=(SITE/'assets/medal.webp').exists(),
                  tool_count=sum(len(g['entries']) for g in groups))
    def render(template, **context):
        return external_links(env.get_template(template+'.html').render(**common, **context))
    panels = {}
    def panel(path, title, group=None, entry=None):
        panels[path] = dict(title=title, group=group, entry=entry, html=render('panel', group=group, entry=entry))
    panel('/skills/', 'Tools')
    for group in groups:
        panel('/skills/folders/'+group['slug']+'/', group['name']+' tools', group)
        for entry in group['entries']:
            path = '/skills/'+entry['slug']+'/'
            if path in panels:
                raise ValueError('Duplicate skill URL '+path)
            panel(path, entry['name'], group, entry)

    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as tmp:
        stage = Path(tmp)/'build'
        stage.mkdir()
        routes = []
        def page(route, template, title, **context):
            dest = stage/route.strip('/')/'index.html'
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(render(template, title=title, route=route, **context))
            routes.append(route)
        shutil.copytree(SITE/'assets', stage/'assets')
        screens = {path: {'title': data['title'], 'html': data['html']} for path, data in panels.items()}
        (stage/'assets/skill-panels.js').write_text('window.skillPanels = '+json.dumps(screens, ensure_ascii=False, separators=(',', ':'))+';\n')
        (stage/'assets/tool-map-run.js').write_text('window.toolMapRun = '+json.dumps(common['tool_map']['run'], separators=(',', ':'))+';\n')
        page('/', 'home', 'Krishna Misra · Founding AI Engineer', panel_html=panels['/skills/']['html'])
        for route, data in panels.items():
            page(route, 'skills', data['title'], panel_html=data['html'], group=data['group'], entry=data['entry'])
        for item in work:
            page('/work/'+item['slug']+'/', 'article', item['title'], item=item)
            # A Markdown copy from the same source, listed in llms.txt
            (stage/'work'/(item['slug']+'.md')).write_text(f"# {item['title']}\n\n{item['summary']}\n\n{item['source']}")
        page('/resume/', 'resume', 'Résumé')
        # Served by the web server for unknown paths (nginx: error_page 404 /404.html;). Not in the sitemap.
        (stage/'404.html').write_text(render('notfound', title='Not found', route='/404.html'))
        (stage/'llms.txt').write_text(env.get_template('llms.txt').render(**common)+'\n')
        (stage/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
            f'<!-- Markdown copies of the work write-ups are listed at {SITE_URL}/llms.txt -->\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + ''.join(f'  <url><loc>{SITE_URL}{route}</loc></url>\n' for route in routes)
            + '</urlset>\n')
        (stage/'robots.txt').write_text(f'# Markdown copies of the work write-ups are listed at {SITE_URL}/llms.txt\nUser-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n')
        version_assets(stage)
        if pi:
            for asset in stage.rglob('*'):
                if asset.suffix not in {'.html', '.css', '.js', '.json', '.md', '.svg', '.txt', '.xml'}:
                    continue
                source = asset.read_bytes()
                compressed = gzip.compress(source, compresslevel=9, mtime=0)
                if len(compressed) < len(source):
                    sidecar = asset.with_suffix(asset.suffix + '.gz')
                    sidecar.write_bytes(compressed)
                    shutil.copystat(asset, sidecar)
        (stage/'.portfolio-build').touch()
        # Stage the entire release first so removed pages and failed builds are safe.
        previous = Path(tmp)/'previous'
        if output.exists():
            output.rename(previous)
        try:
            stage.rename(output)
        except OSError:
            if previous.exists():
                previous.rename(output)
            raise
    return len(panels) + len(work) + 2


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=Path, default=ROOT/'dist')
    parser.add_argument('--feed', default=BLOG_URL+'feed/', help='Blog RSS feed URL (file:// works offline)')
    parser.add_argument('--pi', action='store_true', help='Include the Raspberry Pi hosting credit and gzip sidecars')
    args = parser.parse_args()
    count = build(args.output, args.feed, args.pi)
    print(f'Built {count} pages in {args.output}')
