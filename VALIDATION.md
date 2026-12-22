# Local validation

## Qwen3-TTS integration

A local test ran the standalone Python package's comparison example against an already available Qwen3-TTS 12Hz 1.7B Base model. All four outputs were finite, nonempty mono waveforms at 24 kHz. Each pair changed the audio samples. The number of forward hooks and pre-hooks on every talker submodule returned to its initial value after each pair.

- Windows x64, Python 3.11, `qwen-tts` 0.1.1, Transformers 4.57.3, PyTorch 2.7.1+cu128, BF16, SDPA. The host supplied a local model loader, the tokenizer and a synthetic French voice prompt with transcript. Model revisions are in the [notice](cuenima_core/NOTICE.md).
- One line per call, non-streaming ICL, seed 42 reset with `torch.manual_seed` before each call. No additional acting guide, adapter, postmix or timing correction. Decoding settings are in [qwen_local.py](examples/qwen_local.py).
<!-- checkout -->
- Listen to both [matched pairs](demo/README.md) in the source checkout. The private prompt and weights are excluded. The examples illustrate the settings without guaranteeing identical waveforms on a different host.
<!-- /checkout -->

```python
# Use your authorized prompt and model as described in the README.
import torch
from cuenima_core import Plan
from examples.compare import compare

cases = [
    (Plan("Chut, elle arrive. Cache le gâteau !", "secret", "peur",
          pivot="Cache", intensity=60), True),
    (Plan("C’est toi qui as fait ça ?", "sourire", intensity=68), False),
]
with torch.inference_mode():
    for plan, follow in cases:
        base, directed = compare(api, prompt, plan, reset_seed=torch.manual_seed,
                                 seed=42, live=follow)
        print(base[1], directed[1])
```

| Case | Base | Directed | Reported mode | Steps |
| --- | --- | --- | --- | --- |
| Secret to fear | 2.00 s | 2.80 s | tracking · token 6 at 1.92 s | 36 |
| Smile | 1.04 s | 1.20 s | timed | 16 |

The initial estimate for “Cache” was 0.937 s. The attention tracker crossed it at 1.92 s during a delivery that included an audible breath. Neither number is a forced alignment. Inspect the finished audio before animating. The smile was subtle. These two runs on one synthetic voice establish compatibility in this configuration. They cannot estimate listener preference, cross-speaker reliability or the effect of the remaining directions.

The CPU unit tests use real direction vectors and synthetic decoder states. They cover validation, timing, interpolation, cue tracking, injected failures, cleanup and paired sampling. The NumPy research tests exercise a miniature contrast estimator on invented inputs. They cannot reproduce the upstream activation collection.

## En français

Le module autonome a produit deux paires sur le modèle réel, une avec suivi de mot et une avec consigne constante. Même voix de fiction et même graine, sans guide. L’interprétation change la durée. Le suivi a détecté « Cache » près d’une seconde après la prévision. Pour les bouches, il faut se recaler sur le signal obtenu. Une seule voix et deux textes ne permettent pas de conclure à une amélioration générale.
