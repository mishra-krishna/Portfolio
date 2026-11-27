import unittest
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from tempfile import TemporaryDirectory
import json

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


class Portfolio(unittest.TestCase):
    def test_public_journeys_and_publication(self):
        from build import build
        with TemporaryDirectory() as tmp:
            dest, posts = Path(tmp)/'public', Path(tmp)/'posts'
            posts.mkdir()
            for i in range(5):
                (posts/f'note-{i}.md').write_text(f'---\ntitle: Note {i}\ndate: 2026-10-0{i+1}\nsummary: Summary {i}\ndraft: {str(i == 4).lower()}\n---\nA **sample** post.\n')
            build(dest, posts)
            def page(route):
                return (dest/route/'index.html').read_text()
            self.assertIn('<strong>sample</strong>', page('blog/note-3'))
            self.assertLess(page('blog').index('Note 3'), page('blog').index('Note 2'))
            cover = page('').partition('</section>')[0]
            for slug in ('call-platform', 'unfinished-audit', 'reading-the-same-ad'):
                self.assertIn(f'href="/work/{slug}/"', cover)
            self.assertIn('keyboard-cover.webp', cover)
            self.assertNotIn('world-3d', page(''))
            self.assertIn('Summary 3', page(''))
            self.assertNotIn('Summary 0', page(''))
            self.assertFalse((dest/'blog/note-4').exists())
            self.assertIn('mailto:mishra-krishna@proton.me', page('resume'))
            groups = json.loads((ROOT/'site/skills.json').read_text())
            self.assertEqual([len(g['entries']) for g in groups], [10,6,12,14,11,5])
            for group in groups:
                for entry in group['entries']:
                    slug = entry['slug']
                    self.assertIn('/skills/'+slug+'/', page('skills/folders/'+group['slug']))
                    self.assertIn(entry['source'].replace('&','&amp;'), page('skills/'+slug))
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
            self.assertFalse(any(p.suffix in ('.md','.json','.yaml') for p in dest.rglob('*')))
            for p in pages:
                self.assertNotRegex(p.read_text(), r'(?i)AUDITSAIL_CONTRIBUTIONS_CONTEXT|\bMobile:\s*\+?[0-9]')
            (posts/'note-3.md').unlink()
            build(dest, posts)
            self.assertFalse((dest/'blog/note-3').exists(), 'withdrawn posts must disappear')


if __name__ == '__main__':
    unittest.main()
