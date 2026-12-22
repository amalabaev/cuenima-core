# SPDX-License-Identifier: Apache-2.0
import unittest
from unittest.mock import patch
from examples.compare import compare
from cuenima_core import Plan


class Comparison(unittest.TestCase):
    def test_pair(self):
        events = []
        def record(api, prompt, cue, *, live=False):
            events.append((api, prompt, cue.spoken_text, any(a or b for a, b in cue.gains), live))
            return len(events)
        cue = Plan("Tu viens ?", "sourire")
        with patch("examples.compare.generate", record):
            pair = compare("model", "voice", cue, reset_seed=events.append, seed=123, live=True)
        self.assertEqual(pair, (2, 4))
        self.assertEqual(events, [123, ("model", "voice", cue.spoken_text, False, False),
                                  123, ("model", "voice", cue.spoken_text, True, True)])

    def test_inactive_rejected(self):
        with self.assertRaises(ValueError):
            compare(None, None, Plan("Tu viens ?", "conversation"), reset_seed=self.fail)
