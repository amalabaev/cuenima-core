# SPDX-License-Identifier: Apache-2.0
"""Single-utterance Qwen3-TTS Base integration. The caller owns the runtime."""
from __future__ import annotations

from contextlib import ExitStack, contextmanager
from threading import Lock

from ._plan import FRAMES, Plan
from ._vectors import LAYERS, WIDTH, _bank, mix
from ._tracking import Trace, attach

_LOCK = Lock()
_ACTIVE = set()


@contextmanager
def steer(api, plan: Plan, *, follow=None, rotary=None):
    """Apply a plan to one generation call on an already loaded Qwen3-TTS API.

    The caller must reserve the model for this call and run it in inference
    mode. No model, runtime or prompt is loaded here. An inactive plan installs
    no hooks. All installed hooks are removed even when generation fails.
    Pass follow=prompt and the Qwen rotary helper to observe an ICL pivot.
    The yielded Trace reports whether timing or attention was used.
    """
    if not isinstance(plan, Plan):
        raise TypeError("Expected a Plan.")
    talker = getattr(getattr(api, "model", None), "talker", None)
    if not any(a or b for a, b in plan.gains):
        with _LOCK:
            if id(talker) in _ACTIVE:
                raise RuntimeError("This talker already has an active plan.")
        yield Trace(mode="inactive")
        return
    layers = getattr(getattr(talker, "model", None), "layers", ())
    width = getattr(getattr(talker, "config", None), "hidden_size", None)
    if width != WIDTH or len(layers) != 28:
        raise ValueError("Expected the Qwen3-TTS 12Hz 1.7B Base talker with 28 layers and width 2048.")
    _bank(plan.direction_bank)  # Verify the data before changing the execution of any layer.
    position = 0
    trace = Trace()
    observer = None

    def hook(layer):
        def apply(module, inputs, output):
            nonlocal position
            step, slot = divmod(position, len(LAYERS))
            if step >= FRAMES or LAYERS[slot] != layer:
                raise RuntimeError("Unexpected Qwen decoder order or frame limit exceeded.")
            if not isinstance(output, tuple) or not output:
                raise RuntimeError("Expected a tuple with the decoder state first.")
            hidden = output[0]
            shape = getattr(hidden, "shape", ())
            if (len(shape) != 3 or shape[0] != 1 or shape[2] != WIDTH or shape[1] < 1
                    or (step > 0 and shape[1] != 1)):
                raise RuntimeError("Expected one utterance and a single token after the first step.")
            if observer is not None and observer.step != step:
                raise RuntimeError("Pivot tracking and the talker are out of sync.")
            position += 1
            trace.steps = position // len(LAYERS)
            # new_tensor inherits dtype and device. Preserve prompt tokens,
            # caches and all other fields of the original layer result.
            gains = observer.gains if observer is not None else None
            delta = hidden.new_tensor(mix(plan, layer, step, gains).tolist())
            changed = hidden.clone()
            changed[:, -1, :] = hidden[:, -1, :] + delta
            return (changed, *output[1:])
        return apply

    key = id(talker)
    with _LOCK:
        if key in _ACTIVE:
            raise RuntimeError("This talker already has an active plan.")
        _ACTIVE.add(key)
    try:
        with ExitStack() as cleanup:
            if follow is not None:
                observer = attach(api, plan, follow, rotary, trace, cleanup)
            for layer in LAYERS:
                handle = layers[layer].register_forward_hook(hook(layer))
                cleanup.callback(handle.remove)
            yield trace
            if not position or position % len(LAYERS):
                raise RuntimeError("No complete decoder step was observed during generation.")
    finally:
        with _LOCK:
            _ACTIVE.discard(key)
