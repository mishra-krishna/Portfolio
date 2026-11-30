import gzip
from pathlib import Path
import subprocess
import tarfile
from tempfile import TemporaryDirectory
import unittest

from build import ROOT, build


class PiRelease(unittest.TestCase):
    def test_activation_retains_a_readable_previous_build(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            public, target = root/'public', root/'pi'
            build(public, (root/'no-feed.xml').as_uri(), pi=True)
            self.assertIn('Served from my Raspberry Pi.', (public/'index.html').read_text())
            sidecars = sorted(public.rglob('*.gz'))
            self.assertIn(public/'index.html.gz', sidecars)
            self.assertIn(public/'assets/skill-panels.js.gz', sidecars)
            self.assertNotIn(public/'assets/sans.woff2.gz', sidecars)
            for sidecar in sidecars:
                source = sidecar.with_suffix('')
                self.assertLess(sidecar.stat().st_size, source.stat().st_size)
                self.assertEqual(gzip.decompress(sidecar.read_bytes()), source.read_bytes())
                self.assertEqual(sidecar.stat().st_mtime_ns, source.stat().st_mtime_ns)
            original = (public/'index.html.gz').read_bytes()
            build(public, (root/'no-feed.xml').as_uri(), pi=True)
            self.assertEqual((public/'index.html.gz').read_bytes(), original)
            (public/'index.html').chmod(0o600)
            archive = root/'build.tar'
            with tarfile.open(archive, 'w') as tar:
                tar.add(public, arcname='.')
            def activate(bundle, check=True):
                with bundle.open('rb') as stream:
                    return subprocess.run([ROOT/'scripts/activate-release.sh', target],
                                          stdin=stream, capture_output=True, check=check, umask=0o077)
            activate(archive)
            first = (target/'current').resolve()
            self.assertEqual((first/'index.html.gz').read_bytes(), original)
            activate(archive)
            second = (target/'current').resolve()
            self.assertNotEqual(first, second)
            self.assertEqual((target/'previous').resolve(), first)
            self.assertTrue((second/'index.html').stat().st_mode & 0o004)
            self.assertTrue(second.stat().st_mode & 0o001)
            with tarfile.open(root/'empty.tar', 'w'):
                pass
            self.assertNotEqual(activate(root/'empty.tar', check=False).returncode, 0)
            self.assertEqual((target/'current').resolve(), second)
