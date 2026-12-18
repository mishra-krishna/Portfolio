import unittest
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from tempfile import TemporaryDirectory
from email.utils import format_datetime
from datetime import datetime, timezone
import json
import re
import yaml

ROOT = Path(__file__).resolve().parents[1]


class Links(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.urls = []
        self.ids = set()
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        self.ids.add(values.get('id'))
        self.urls.extend(values[key] for key in ('href', 'src') if key in values)


def rss(path, items):
    """Write a WriteFreely-shaped RSS feed: (title, link, html body, day of October 2026)."""
    path.write_text('<?xml version="1.0"?><rss version="2.0"><channel><title>krishna.log</title>' + ''.join(
        f'<item><title>{t}</title><link>{l}</link><description><![CDATA[{b}]]></description>'
        f'<pubDate>{format_datetime(datetime(2026, 10, d, tzinfo=timezone.utc))}</pubDate></item>'
        for t, l, b, d in items) + '</channel></rss>')
    return path.as_uri()


class Portfolio(unittest.TestCase):
    def test_title_card_reads_as_title(self):
        from build import card_lines
        item = dict(slug='x', title='A call-auditing tool', card=['A call-', {'big': 'auditing'}, 'tool'])
        self.assertEqual([l['sep'] for l in card_lines(item)], ['', ' ', ' '])
        with self.assertRaises(ValueError):
            card_lines(dict(item, title='Something else'))

    def test_feed_skips_posts_with_bad_dates(self):
        from build import feed
        with TemporaryDirectory() as tmp:
            blog = 'https://blog.krishnamisra.com/'
            path = Path(tmp)/'feed.xml'
            url = rss(path, [('Good', blog+'good', '<p>ok</p>', 1)])
            path.write_text(path.read_text().replace('</channel>',
                f'<item><title>Undated</title><link>{blog}undated</link></item>'
                f'<item><title>Broken</title><link>{blog}broken</link><pubDate>soon</pubDate></item></channel>'))
            self.assertEqual([post['title'] for post in feed(url)], ['Good'])

    def test_feed_reads_escaped_cdata(self):
        from build import feed
        with TemporaryDirectory() as tmp:
            blog = 'https://blog.krishnamisra.com/'
            path = Path(tmp)/'feed.xml'
            url = rss(path, [('Post', blog+'post', 'x', 1)])
            # WriteFreely escapes its CDATA wrapper, so the description arrives as literal "<![CDATA[…]]>" text.
            path.write_text(path.read_text().replace('<![CDATA[x]]>', '&lt;![CDATA[If you are like me.&#xA;&#xA;More.]]&gt;'))
            self.assertEqual(feed(url)[0]['summary'], 'If you are like me. More.')

    def test_public_journeys_and_publication(self):
        from build import build
        with TemporaryDirectory() as tmp:
            dest = Path(tmp)/'public'
            blog = 'https://blog.krishnamisra.com/'
            feed = rss(Path(tmp)/'feed.xml', [(f'Note {i}', f'{blog}note-{i}', f'<p>Summary {i} &amp; <em>more</em></p>', i+1) for i in range(4)]
                       + [('Elsewhere', 'javascript:alert(1)', '<p>x</p>', 9), ('Long', blog+'long', '<p>'+'word '*80+'</p>', 8)])
            build(dest, feed)
            def page(route):
                return (dest/route/'index.html').read_text()
            writing = page('').partition('id="writing"')[2]
            self.assertLess(writing.index('Long'), writing.index('Note 3'))
            self.assertLess(writing.index('Note 3'), writing.index('Note 2'))
            self.assertIn(f'href="{blog}note-3"', writing)
            self.assertIn('Summary 3 &amp; more</p>', writing, 'summaries are plain text')
            self.assertIn('word…</p>', writing, 'long summaries are cut at a word')
            self.assertNotIn('Elsewhere', page(''), 'only links to the blog itself')
            trace = yaml.safe_load((ROOT/'site/trace.yaml').read_text())
            moments = [m for job in trace['children'] for m in job.get('children', [])]
            self.assertEqual(page('').count('trace-moment is-feature'), sum(1 for m in moments if m.get('feature')))
            shorts = [j for j in trace['children'] if not j.get('children') and not j.get('event')]
            self.assertEqual(page('').count('<details class="trace-fold">'), len(moments) + len(shorts),
                             'every moment and short job folds its story')
            for job in trace['children']:
                rest = [m for m in job.get('children', []) if not m.get('feature')]
                if rest:
                    self.assertIn(f'<details class="trace-rest"><summary>{len(rest)} more at {job["company"]}</summary>', page(''))
            cover = page('').partition('<section class="work-index"')[2].partition('</section>')[0]  # selected work, right under the cover
            for slug in ('call-platform', 'unfinished-audit', 'reading-the-same-ad', 'redis-slots'):
                self.assertIn(f'href="/work/{slug}/"', cover)
                meta = yaml.safe_load((ROOT/f'site/work/{slug}.md').read_text().split('---')[1])
                self.assertIn(meta['index'], cover)
            home = page('')
            main_nav = home.partition('<nav aria-label="Main navigation">')[2].partition('</nav>')[0]
            self.assertIn('href="/#work"', main_nav)
            contents = cover.partition('id="work"')[2].partition('</nav>')[0]
            self.assertIn('href="#trace"', contents)
            proof = home.partition('id="span-false-pass"')[2].partition('</article>')[0]
            visible_proof = proof.partition('<details')[0]
            self.assertIn('undetermined', visible_proof)
            self.assertIn('href="/work/unfinished-audit/"', visible_proof)
            self.assertLess(home.index('class="trace-finish"'), home.index('data-interlude-life'))
            self.assertIn('data-cover-calls', home.partition('</section>')[0])
            self.assertNotIn('cover-3d.js', page(''))
            self.assertNotIn('world-3d', page(''))
            home = page('')
            self.assertNotIn('src="/assets/vendor/three.min.js"', home[:home.index('</head>')])
            panel_script = (dest/'assets/skill-panels.js').read_text()
            for route, panel in json.loads(panel_script.removeprefix('window.skillPanels = ').strip().removesuffix(';')).items():
                self.assertEqual(set(panel), {'title', 'html'})
                self.assertIn(panel['html'], page(route.strip('/')))
            def span_ids(span):
                for child in span.get('children', []):
                    yield child['id']
                    yield from span_ids(child)
            trace_root = yaml.safe_load((ROOT/'site/trace.yaml').read_text())
            for span_id in span_ids(trace_root):
                self.assertIn(f'id="span-{span_id}"', home)
            def spans(span):
                for child in span.get('children', []):
                    yield child
                    yield from spans(child)
            # Reading-first: every number is in the page itself, not behind a collapsed row.
            for span in spans(trace_root):
                if 'readout' in span:
                    self.assertIn(span['readout'].split(' → ')[-1].replace('&', '&amp;'), home)
            self.assertNotIn('<details class="trace-span', home)
            self.assertRegex(home, r'id="span-false-pass" data-status="error"')
            finish = home.partition('class="trace-finish"')[2]
            self.assertIn('href="/resume/"', finish)
            self.assertIn('mailto:', finish)
            self.assertNotIn('Note 1', page(''), 'the homepage shows the latest three')
            self.assertIn('mailto:mishra-krishna@proton.me', page('resume'))
            self.assertIn('<meta name="robots" content="noindex">', (dest/'404.html').read_text())
            for path in dest.rglob('*.html'):
                text = path.read_text()
                for anchor in re.findall(r'<a\s[^>]*>', text):
                    self.assertLessEqual(anchor.count(' rel='), 1, f'{path}: parsers keep only the first rel')
                description = re.search(r'<meta name="description" content="([^"]*)"', text)
                if description:
                    self.assertLessEqual(len(description.group(1)), 160, f'{path}: search results cut longer descriptions')
            # Keyboard order matches the eye: the card beside the chips comes before the 58 map dots.
            self.assertLess(page('skills/redis').index('id="skill-card"'), page('skills/redis').index('data-tool-map'))
            self.assertIn('aria-label="Redis"', page('skills/redis'), 'map dots keep a name when phones hide labels')
            groups = json.loads((ROOT/'site/skills.json').read_text())
            self.assertEqual([len(g['entries']) for g in groups], [10,6,12,14,11,5])
            for group in groups:
                for entry in group['entries']:
                    slug = entry['slug']
                    self.assertIn('/skills/'+slug+'/', page('skills/folders/'+group['slug']))
                    self.assertIn(entry['source'].replace('&','&amp;'), page('skills/'+slug))
                    # The open tool is marked on its own map, with its five nearest joined to it.
                    self.assertEqual(page('skills/'+slug).count('aria-current="page"'), 1)
                    self.assertIn(f'href="/skills/{slug}/" data-group="{group["slug"]}"', page('skills/'+slug))
                    self.assertEqual(page('skills/'+slug).count('<line '), 5)
                    # The Time view places it at the year the card states.
                    self.assertIsInstance(entry['year'], int)
                    self.assertIn(f'How it began · {entry["year"]}', page('skills/'+slug))
            tool_map = json.loads((ROOT/'site/tool-map.json').read_text())
            places = tool_map['tools']
            slugs = {e['slug'] for g in groups for e in g['entries']}
            self.assertEqual(set(places), slugs)
            for slug, place in places.items():
                self.assertEqual(len(place['near']), 5)
                self.assertLessEqual(set(place['near']), slugs - {slug})
                self.assertTrue(all(3 <= place[k] <= 97 for k in 'xy'))
                self.assertEqual(place['sims'], sorted(place['sims'], reverse=True))
                self.assertTrue(0 < place['sims'][-1] <= place['sims'][0] <= 1)
            # The intro replays the run and ends on the placed map.
            run = tool_map['run']
            self.assertEqual(len(run['frames']), len(run['iters']))
            last = run['frames'][-1]
            for i, place in enumerate(places.values()):
                self.assertAlmostEqual(last[2*i]/10, place['x'], delta=.1)
                self.assertAlmostEqual(last[2*i+1]/10, place['y'], delta=.1)
            self.assertIn('window.toolMapRun', (dest/'assets/tool-map-run.js').read_text())
            home = page('')
            self.assertEqual(home.count('class="map-dot'), 58)
            self.assertGreater(home.count('<path d="M'), 3)
            # Time view: no two tools in a lane overlap.
            spots = re.findall(r'data-group="([^"]+)" data-near="[^"]*" data-sims="[^"]*" data-x="[^"]*" data-y="[^"]*" data-tx="([^"]+)" data-ty="([^"]+)"', home)
            self.assertEqual(len(spots), 58)
            for k, (g1, x1, y1) in enumerate(spots):
                for g2, x2, y2 in spots[k+1:]:
                    self.assertFalse(y1 == y2 and abs(float(x1) - float(x2)) < 3.2, (g1, x1, y1))
            self.assertFalse(any('data-phone' in p.read_text() or 'phone.css' in p.read_text() for p in dest.rglob('*.html')))
            pages = {p: Links(p.read_text()) for p in dest.rglob('*.html')}
            for p, links in pages.items():
                for url in links.urls:
                    parsed = urlsplit(url)
                    if parsed.scheme or parsed.netloc:
                        continue
                    target = dest/parsed.path.lstrip('/') if parsed.path else p
                    if target.is_dir():
                        target = target/'index.html'
                    self.assertTrue(target.is_file(), f'{p}: {url}')
                    if parsed.fragment and target in pages:
                        self.assertIn(parsed.fragment, pages[target].ids, f'{p}: {url}')
            # Only the work write-ups' Markdown copies are published; no other source files.
            self.assertFalse(any(p.suffix in ('.md','.json','.yaml') and p.parent != dest/'work' for p in dest.rglob('*')))
            for p in pages:
                self.assertNotRegex(p.read_text(), r'(?i)AUDITSAIL_CONTRIBUTIONS_CONTEXT|\bMobile:\s*\+?[0-9]')

    def test_launch_files_and_no_dead_ends(self):
        from build import build, SITE_URL, BLOG_URL
        with TemporaryDirectory() as tmp:
            dest = Path(tmp)/'public'
            build(dest, (Path(tmp)/'unreachable.xml').as_uri())  # a blog outage still builds the portfolio
            pages = {p: p.read_text() for p in dest.rglob('*.html')}
            self.assertNotIn('id="writing"', pages[dest/'index.html'])
            self.assertIn(f'href="{BLOG_URL}"', pages[dest/'index.html'])
            for p, text in pages.items():
                self.assertIn(f'<meta property="og:image" content="{SITE_URL}/assets/og.png">', text, p)
            self.assertTrue((dest/'assets/og.png').is_file())
            resume = pages[dest/'resume/index.html']
            self.assertIn(f'<link rel="canonical" href="{SITE_URL}/resume/">', resume)
            self.assertIn('finish_reason: "not_found"', pages[dest/'404.html'])
            self.assertNotIn('rel="canonical"', pages[dest/'404.html'])
            sitemap = (dest/'sitemap.xml').read_text()
            for route in ['/', '/resume/'] + [f'/work/{p.stem}/' for p in (ROOT/'site/work').glob('*.md')]:
                self.assertIn(f'<loc>{SITE_URL}{route}</loc>', sitemap)
            self.assertNotIn('/blog/', sitemap)
            # Every write-up is reachable from both the cover and the trace, and "Read next" visits all of them.
            home = pages[dest/'index.html']
            stems = {p.stem for p in (ROOT/'site/work').glob('*.md')}
            for stem in stems:
                self.assertGreaterEqual(home.count(f'href="/work/{stem}/"'), 2, stem)
            nxt = {p.stem: yaml.safe_load(p.read_text().split('---')[1])['next'] for p in (ROOT/'site/work').glob('*.md')}
            seen, at = set(), next(iter(stems))
            while at not in seen:
                seen.add(at); at = nxt[at]
            self.assertEqual(seen, stems)
            self.assertIn(f'Sitemap: {SITE_URL}/sitemap.xml', (dest/'robots.txt').read_text())
            # Skill pages are not near-duplicates: each has its own description and H1.
            skills = [text for p, text in pages.items() if '/skills/' in p.as_posix()]
            for tag in ('<meta name="description"', '<h1'):
                found = [text.split(tag, 1)[1].split('>', 2)[:2] for text in skills]
                self.assertEqual(len({str(f) for f in found}), len(skills), tag)
            json.loads(home.split('<script type="application/ld+json">', 1)[1].split('</script>', 1)[0])
            # llms.txt links only to Markdown copies that exist and match their source.
            for link in re.findall(r'\]\((\S+?\.md)\)', (dest/'llms.txt').read_text()):
                copy = dest/link.removeprefix(SITE_URL+'/')
                source = (ROOT/'site/work'/copy.name).read_text().split('\n---\n', 1)[1]
                self.assertTrue(copy.read_text().endswith(source), link)
            self.assertEqual(len(list((dest/'work').glob('*.md'))), len(stems))

    def test_trace_spans_stay_inside_their_parent(self):
        from build import trace
        root = dict(id='r', start='2025-01', end='2025-12', children=[
            dict(id='job', start='2025-02', end='2025-06', children=[dict(id='beat', start='2025-08')])])
        with self.assertRaisesRegex(ValueError, 'beat'):
            trace(root)
        with self.assertRaisesRegex(ValueError, 'YYYY-MM'):
            trace(dict(id='r', start='2025-13', end='2025-12'))

    def test_3d_ready_flag_lands_on_the_loading_element(self):
        # The loader marks #keyboard/#node as loading; the renderer must clear the same element, or the canvas stays hidden.
        loader = (ROOT/'site/assets/hardware-loader.js').read_text()
        renderer = (ROOT/'site/assets/hardware-3d.js').read_text()
        selector = re.search(r"querySelectorAll\('(#keyboard, #node)'\)", loader)[1]
        self.assertNotIn("closest('section')", renderer)
        self.assertEqual(renderer.count(f"closest('{selector}')"), 2)


if __name__ == '__main__':
    unittest.main()
