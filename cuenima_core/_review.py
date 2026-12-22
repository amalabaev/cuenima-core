# SPDX-License-Identifier: Apache-2.0
"""Flag long pauses followed by sound, without changing a mono waveform."""
from __future__ import annotations

from collections.abc import Iterable
import math


def review_gaps(samples: Iterable[float], sample_rate: int, *, minimum_s=0.8):
    """Return (gap start, sound restart) pairs in seconds for manual review.

    Measure non-overlapping 10 ms frames relative to the 95th percentile RMS.
    Ignore leading and trailing silence. Require three consecutive active
    frames after the gap. Both deliberate pauses and unwanted sounds can
    trigger this advisory. This cannot identify speech or classify a noise.
    """
    if type(sample_rate) is not int or sample_rate < 100 or sample_rate % 100:
        raise ValueError("Expected a positive sample rate divisible by 100.")
    if type(minimum_s) not in (int, float) or not 0.1 <= minimum_s <= 60:
        raise ValueError("Expected a pause threshold from 0.1 to 60 seconds.")
    frame = sample_rate // 100
    power = []
    total = 0.0
    for i, x in enumerate(samples, start=1):
        x = float(x)
        total += x * x
        if not math.isfinite(total):
            raise ValueError("Expected finite mono samples.")
        if i % frame == 0:
            power.append(total / frame)
            total = 0.0
    if not power:
        return []
    floor = sorted(power)[int(0.95 * len(power))] * 0.08 ** 2
    previous = None
    gaps = []
    active = 0
    for i, value in enumerate(power):
        active = active + 1 if value > floor else 0
        if active >= 3:
            if active == 3 and previous is not None and (i - 2 - previous) / 100 >= minimum_s:
                gaps.append((previous / 100, (i - 2) / 100))
            previous = i + 1
    return gaps
