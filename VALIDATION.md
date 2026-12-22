# Local validation

## English development preview · 0.2.0.dev0

This is a small engineering trial with fictional voices. No listening panel or statistical test establishes preference. The directions and attention model are unchanged from the French bank. The current demo files in the repository illustrate French.

### Procedure

Two synthetic adult voices were generated locally with Qwen3-TTS 1.7B VoiceDesign. Each reference was used with its English transcript in Base 1.7B, non-streaming ICL. The local runtime and precision match the French validation below. Generation used `examples.compare.compare`, seed 42 before each take, and `live=True` for word cues. The untreated calls contained no steering hooks. For each pair, one text, one prompt, one language and identical sampling parameters were used. No postprocessing was applied to measurements. Listening copies use constant gain for loudness matching.

The English heuristic was calibrated on ten separate neutral lines, five per voice. A 10 ms energy envelope, with threshold 8% of the 95th percentile frame RMS, helped estimate the silence around the speech. The approximate onset and tail constants are 0.54 s and 0.16 s. Speech and pause multipliers are 0.85 and 1.7. They depend on our prompts and decoding setup. The duration error on these ten lines was 0.251 s on average.

### Held-out dialogue

Eight new English texts produced 12 matched pairs across the same two voices. The following table covers the first pass only. A and B designate the fictional voices, independent of listening order. The percentages are control intensities.

| Line | Voices | Direction | Word | % |
| --- | --- | --- | --- | --- |
| Shh, she's coming. Hide the cake! | A, B | secret → fear | Hide | 60 |
| I thought it was a burglar. It's just the cat. | A, B | fear → relief | It's | 72 |
| We got the tickets! Wait, that's for yesterday. | A, B | enthusiasm → disappointment | Wait | 70 |
| Don't open that door until I tell you to. | A, B | hushed → anger | until | 68 |
| You're still recording, aren't you? | A | dry_irony → embarrassment | aren't | 63 |
| I finally found my keys! | B | relief | — | 75 |
| Did you make that for me? | A | smile | — | 68 |
| We have two minutes. Run! | B | neutral → panic | Run | 80 |

| Check | Result |
| --- | --- |
| Mean absolute duration error on the 12 untreated English outputs | 0.304 s with the English estimator, 0.686 s applying the previous French estimator to the same English text |
| Mean absolute duration error on 12 directed English outputs | 0.705 s with English timing, 1.136 s with French timing. Includes the outlier described below. Median absolute error with English timing was 0.366 s. |
| Pivot tracking | All 10 planned word changes yielded a trace crossing. The mean absolute distance to the Whisper Base word onset estimate was 0.160 s with live tracking and 0.312 s with the precomputed schedule. These quantities are proxies. Neither measures perceived emotional timing. |
| Audio and hook checks | Both outputs of every pair were finite, nonempty, different, mono at 24 kHz and below full scale. Hook counts returned to baseline. Four regenerated French WAVs matched the previous demo byte for byte. |

On the directed "tickets" example with voice B, a late sound after a pause lengthened the result to 6.40 s. `review_gaps` flagged the interval from 3.15 to 4.18 s. A retry at 48% produced a clean 3.04 s take on this seed. Two more exploratory retries used 48% on "burglar" with A and rushed → fear at 92% on "Run" with B. None of the three retries contributes to the first-pass numbers.

ASR used a local CPU run of Whisper Base with a full 30-second padded feature window and no transcript hint. The short-window trial sometimes repeated text that was not audible. Even the longer window omitted the nonlexical "Shh" on the cake lines. Check the actual audio, especially for short words, pauses, and sounds after the line. The small set covers eight lines and two synthetic English voices. Generalization to other speakers, accents, languages or the entire direction palette remains untested.

## Essais en anglais

Deux voix de fiction et huit textes ont servi à comparer douze paires, après réglage sur dix autres répliques. Le suivi en direct a trouvé les dix mots visés avec un écart moyen de 0,16 s par rapport au repère automatique. Ce chiffre ne date pas l’émotion perçue. L’intensité gagne à être ajustée selon la voix. Un bruit après la fin d’une prise a motivé l’ajout de `review_gaps`. Aucun panel indépendant n’a comparé le naturel des voix.

## French Qwen3-TTS integration · 0.1.0a0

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
