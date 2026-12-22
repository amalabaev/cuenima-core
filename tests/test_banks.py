# SPDX-License-Identifier: Apache-2.0
"""No external runtimes needed for bank routing or paired comparison tests."""
from dataclasses import replace
import math
import unittest
from unittest.mock import Mock, patch

from cuenima_core import Plan, PALETTE
from cuenima_core._vectors import _read_bank, _BANKS
from examples.compare import compare_banks


def line():
    return Plan("You're still recording, aren't you?", "dry_irony", "embarrassment",
                language="en", pivot="aren't", intensity=63)


class Banks(unittest.TestCase):
    def test_local_language_routing(self):
        cue = line()
        self.assertEqual(cue.direction_bank, "en")
        self.assertEqual(Plan("Ça va ?").direction_bank, "fr")
        for bank in ("auto", "fr", "en", "en-dry"):
            target = replace(cue, bank=bank)
            self.assertEqual(Plan.from_studio(target.to_studio()), target)
            self.assertEqual(target.qwen_language, "English")
            self.assertEqual(target.gains, cue.gains)
            self.assertEqual(target.switch_s, cue.switch_s)
        self.assertNotIn("direction_bank", cue.to_studio())
        self.assertEqual(replace(cue, bank="fr").to_studio()["direction_bank"], "fr")

    def test_unavailable_banks_fail_explicitly(self):
        for bank in ("", None, "other", []):
            with self.assertRaises(ValueError):
                replace(line(), bank=bank)
        with self.assertRaises(ValueError):
            Plan("Coucou", bank="en")

    def test_all_english_axes_differ_from_legacy_except_neutral(self):
        for name in PALETTE:
            new = Plan("Sure.", name, language="en")
            old = replace(new, bank="fr")
            for step in (0, 1):
                with self.subTest(step=step, name=name):
                    a, b = old.vector(14, step), new.vector(14, step)
                    self.assertEqual(a != b, name != "conversation")
                    self.assertEqual(b, replace(new, bank="en").vector(14, step))
                    self.assertTrue(math.isfinite(math.hypot(*b)))
                    self.assertEqual(any(b), name != "conversation")

    def test_alternate_bank_is_isolated(self):
        for key in PALETTE:
            default = Plan("Really.", key, language="en")
            before = default.vector(14, 0)
            dry = replace(default, bank="en-dry")
            self.assertEqual(before != dry.vector(14, 0), key == "ironique")
            self.assertEqual(default.vector(14, 0), before)
        with self.assertRaises(ValueError):
            Plan("Oui", bank="en-dry")

    def test_damaged_english_fails_checksum(self):
        bad = Mock()
        bad.stat.return_value.st_size = _BANKS["en"][1]
        bad.read_bytes.return_value = b"wrong"
        with self.assertRaisesRegex(ValueError, "checksum"):
            _read_bank(bad, "en")

    def test_compare_dry(self):
        cue = replace(line(), bank="en-dry")
        with patch("examples.compare.generate", side_effect=lambda *a, **k: a[2].bank):
            self.assertEqual(compare_banks(None, None, cue, reset_seed=lambda s: None), ("fr", "en-dry"))

    def test_comparison_changes_only_bank(self):
        events = []
        def record(api, prompt, cue, *, live):
            events.append((api, prompt, cue, live))
            return cue.direction_bank
        cue = line()
        with patch("examples.compare.generate", record):
            result = compare_banks("model", "ref", cue, reset_seed=events.append, seed=8, live=True)
        self.assertEqual(result, ("fr", "en"))
        self.assertEqual(events, [8, ("model", "ref", replace(cue, bank="fr"), True),
                                  8, ("model", "ref", replace(cue, bank="en"), True)])
        for inactive in (Plan("Hello", language="en"), Plan("Oui", "secret")):
            with self.assertRaises(ValueError):
                compare_banks(None, None, inactive, reset_seed=self.fail)
