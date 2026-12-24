# SPDX-License-Identifier: Apache-2.0
"""Check licenses in the actual archives, including an isolated rebuild."""
from email.parser import BytesParser
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
import re
import tarfile
import tomllib
import zipfile

from cuenima_core import __version__

ROOT = Path(__file__).resolve().parents[1]
PROJECT = tomllib.loads((ROOT / "pyproject.toml").read_text("utf8"))["project"]
LEGAL = {"LICENSE", "NOTICE", "LICENSES/CC-BY-SA-4.0.txt", "cuenima_core/NOTICE.md"}


def backend(root):
    spec = spec_from_file_location("build_for_check", root / "build_core.py")
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class LicenseTests(TestCase):
    def metadata(self, data):
        meta = BytesParser().parsebytes(data)
        self.assertEqual(meta["Metadata-Version"], "2.4")
        self.assertEqual(meta["Name"], "cuenima-core")
        self.assertEqual(meta["Version"], __version__)
        self.assertEqual(meta["Requires-Python"], ">=3.11")
        self.assertEqual(meta["Description-Content-Type"], "text/markdown")
        self.assertEqual(meta.get_all("Provides-Extra"), ["audio"])
        self.assertEqual(meta.get_all("Requires-Dist"), ['numpy>=1.26.4; extra == "audio"'])
        self.assertEqual(meta["License-Expression"], "Apache-2.0 AND CC-BY-SA-4.0")
        self.assertCountEqual(meta.get_all("License-File"), LEGAL)
        self.assertNotIn(b"](demo/", data)
        urls = dict(item.split(", ", 1) for item in meta.get_all("Project-URL"))
        self.assertEqual(urls, PROJECT["urls"])
        self.assertEqual(urls["Homepage"], "https://github.com/amalabaev/cuenima-core")
        self.assertEqual(urls["Demo"], "https://amalabaev.github.io/cuenima-core/")
        description = data.split(b"\n\n", 1)[1].decode("utf8")
        self.assertEqual(description, (ROOT / PROJECT["readme"]).read_text("utf8"))
        self.assertIn(urls["Demo"], description)
        for link in re.findall(r"\]\(([^)]+)\)", description):
            self.assertTrue(link.startswith("https://"), link)

    def test_installer_examples_match_release(self):
        self.assertEqual(PROJECT["version"], __version__)
        for path in ("README.md", "README.fr.md", PROJECT["readme"]):
            doc = (ROOT / path).read_text("utf8")
            self.assertIn(f'python -m pip install "cuenima-core=={__version__}"', doc)
            self.assertIn(f'cuenima-core[audio]=={__version__}', doc)
            self.assertIn("python -m cuenima_core --language en --pivot Hide", doc)

    def test_wheel_licenses_and_scope(self):
        with TemporaryDirectory() as scratch:
            build = backend(ROOT)
            with zipfile.ZipFile(Path(scratch) / build.build_wheel(scratch)) as whl:
                self.metadata(whl.read(build.INFO + "/METADATA"))
                for name in LEGAL:
                    self.assertEqual(whl.read(build.INFO + "/licenses/" + name), (ROOT / name).read_bytes())
                self.assertIn("cuenima_core/poids_debit.json", whl.namelist())
                self.assertIn("cuenima_core/nuances.npz", whl.namelist())
                self.assertIn("cuenima_core/nuances_en.npz", whl.namelist())
                self.assertIn("cuenima_core/irony_en.npz", whl.namelist())
                self.assertIn("cuenima_core/irony_wry.npz", whl.namelist())
                for part in ("_render.py", "_retake.py", "_audition.py", "_listening.py", "audition_en.npy"):
                    self.assertIn("cuenima_core/" + part, whl.namelist())
                self.assertIn("cuenima_core/_timing_en.py", whl.namelist())
                self.assertIn("cuenima_core/_review.py", whl.namelist())
                self.assertFalse(any(n.endswith((".wav", ".mp3", ".safetensors")) for n in whl.namelist()))

    def test_sdist_keeps_terms_and_rebuilds_wheel(self):
        with TemporaryDirectory() as scratch:
            out = Path(scratch)
            build = backend(ROOT)
            with tarfile.open(out / build.build_sdist(out)) as src:
                names = src.getnames()
                self.assertEqual(len(names), len(set(names)))
                for test in ("prosody", "audition", "listening", "retake"):
                    self.assertIn(build.STEM + f"/tests/test_{test}.py", names)
                self.assertIn(build.STEM + "/" + PROJECT["readme"], names)
                source_meta = src.extractfile(build.STEM + "/PKG-INFO").read()
                self.metadata(source_meta)
                for name in LEGAL:
                    self.assertEqual(src.extractfile(build.STEM + "/" + name).read(), (ROOT / name).read_bytes())
                for item in src:
                    self.assertTrue(item.isfile())
                    dest = (out / item.name).resolve()
                    self.assertTrue(dest.is_relative_to((out / build.STEM).resolve()))
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    dest.write_bytes(src.extractfile(item).read())
            wheel = out / build.build_wheel(out)
            with zipfile.ZipFile(wheel) as whl:
                self.assertEqual(whl.read(build.INFO + "/METADATA"), source_meta)
            first = wheel.read_bytes()
            second = backend(out / build.STEM)
            self.assertEqual(first, (out / second.build_wheel(out)).read_bytes())
