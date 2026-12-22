# SPDX-License-Identifier: Apache-2.0
"""Generate a matched pair on a caller-owned local Qwen model.

The host supplies the model, prompt, RNG reset and inference context.
There are no hidden downloads or changes to model weights.
"""
from dataclasses import replace

from .qwen_local import generate
from cuenima_core import Plan


def compare(api, prompt, plan, *, reset_seed, seed=42, live=False):
    """Return the untreated and directed ((audio, sample_rate), trace) pairs.

    Reserve exclusive access to the model and the host RNG. Restoring any
    previous RNG state is the caller's responsibility.
    """
    if not isinstance(plan, Plan):
        raise TypeError("Expected a Plan.")
    if not any(a or b for a, b in plan.gains):
        raise ValueError("Choose an active direction for a comparison.")
    neutral = Plan(plan.text, "conversation", language=plan.language, bank=plan.bank)
    if neutral.spoken_text != plan.spoken_text:
        raise ValueError("The two spoken texts must match.")
    reset_seed(seed)
    before = generate(api, prompt, neutral)
    reset_seed(seed)
    after = generate(api, prompt, plan, live=live)
    return before, after


def compare_banks(api, prompt, plan, *, reset_seed, seed=42, live=False):
    """Previous French-derived vs selected English controls on the same English line.

    Both calls are directed. Use compare() for an untreated first call.
    Supply a caller-owned model, a private RNG and an authorized voice prompt.
    """
    if not isinstance(plan, Plan):
        raise TypeError("Expected a Plan.")
    if plan.language != "en" or not any(a or b for a, b in plan.gains):
        raise ValueError("Choose an active English plan.")
    pair = []
    for bank in ("fr", "en-dry" if plan.bank == "en-dry" else "en"):
        cue = replace(plan, bank=bank)
        reset_seed(seed)
        pair.append(generate(api, prompt, cue, live=live))
    return tuple(pair)
