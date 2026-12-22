# SPDX-License-Identifier: Apache-2.0
"""Generate a matched pair on a caller-owned local Qwen model.

The host supplies the model, prompt, RNG reset and inference context.
There are no hidden downloads or changes to model weights.
"""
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
    neutral = Plan(plan.text, "conversation", language=plan.language)
    if neutral.spoken_text != plan.spoken_text:
        raise ValueError("The two spoken texts must match.")
    reset_seed(seed)
    before = generate(api, prompt, neutral)
    reset_seed(seed)
    after = generate(api, prompt, plan, live=live)
    return before, after
