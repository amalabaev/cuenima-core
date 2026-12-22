# Cuenima Core

[Français](README.fr.md) · `cuenima-core` · Version `0.2.0.dev3` · Python 3.11+

Direct emotional transitions in Qwen3-TTS. Choose two acting directions and the exact word where the delivery should change. French is the default. English support is experimental. Inspect the resulting curve on a CPU or apply it to one generation on an existing Qwen3-TTS 12Hz 1.7B Base model.

The package contains 26 directions, language-specific duration estimates and an optional causal word tracker. Planning, reading the vectors, running the demo and testing require only the Python standard library. Nothing downloads a model, starts a server or opens a microphone.

<!-- checkout -->
**[Compare real outputs](demo/README.md)** · [Qwen Base](demo/audio/pivot-a.wav) · [Core on “Cache”](demo/audio/pivot-b.wav) · [Derive controls](research/README.md) · [Licensing](LICENSING.md)

Open `demo/index.html` locally for the bilingual player. The first two pairs came directly from this package on a real Qwen model. The six additional Studio examples include three with an acting guide. This standalone package intervenes during inference and leaves the Qwen checkpoint unchanged.
<!-- /checkout -->

## Try it offline

From this directory, use the following commands. On Windows, `py -3.11` can replace `python`.

```sh
python -B -S -X utf8 -m cuenima_core --pivot Cache
python -B -S -X utf8 -m cuenima_core --language en --pivot Hide
python -B -S -X utf8 -m unittest discover -s tests -v
```

The example is “Chut, elle arrive. Cache le gâteau !” The delivery starts in a hushed voice and moves towards fear around “Cache”. The estimator gives 1.806 s for the line and 0.937 s for the cue. At step 12 the two gains are approximately 0.2444 and 0.6634. The table also shows the length of the actual layer-14 offset vector. Add `--json` for all 184 pairs of gains.

Install into a Python environment containing pip from the directory with `pyproject.toml`.

```sh
python -m pip --disable-pip-version-check install --no-index --no-deps --no-build-isolation .
```

The package uses an in-tree PEP 517 backend with no build requirements. For a wheel, use `python -m pip --disable-pip-version-check wheel --no-index --no-deps --no-build-isolation .`. Installation requires neither the studio tree nor any model package.

## English dialogue · development preview

```python
from cuenima_core import Plan, ENGLISH_DIRECTIONS

line = Plan("Shh, she's coming. Hide the cake!", "secret", "fear",
            language="en", pivot="Hide", intensity=60)
print(line.qwen_language, line.duration_s, line.switch_s)
print(sorted(ENGLISH_DIRECTIONS))
```

Use `language="en"` and an English reference with its transcript. French remains the default. The CLI accepts `--language en` or `--language fr`. The Python API also accepts `English` and `French`. Other language values raise an error.

All 26 English aliases map to the same stable vector keys. The new English estimate considers syllables, contractions, reduced words, numbers and punctuation. A cue on “can” skips “can’t”. The cue identifies a target, with approximate timing. English now uses directions estimated on English speech prefixes and English VoiceDesign prompts. The neutral key adds nothing. The other 25 controls include dedicated contrasts for dry irony and embarrassment. The attention tracker still uses the original calibration. The bundled audio demo is in French.

`to_studio()` includes the `language` field for English. Use Core 0.2 or later for round trips. Older readers can ignore it and select French.

### Compare direction banks

`language="en"` selects English speech and English timing. It also selects the new English controls by default. To reproduce dev0, set `bank="fr"` on the same English plan. In a source checkout, run this inside your Qwen host with its own English voice prompt, model and seed reset function.

```python
import torch
from examples.compare import compare_banks

test = Plan("You're still recording, aren't you?", "dry_irony", "embarrassment",
            pivot="aren't", intensity=63, language="en")
old, new = compare_banks(api, prompt, test, reset_seed=torch.manual_seed,
                         seed=42, live=True)
```

Both takes use English with active direction. The separate `compare` helper uses an untreated first take. The offline CLI also accepts `--language en --bank fr` for the legacy controls. Selecting English controls for French text raises a validation error. See [validation](VALIDATION.md) for the actual comparisons and limits.

For a more exaggerated deadpan reading, try `Plan("Wow, you're a real genius.", "dry_irony", language="en", bank="en-dry", intensity=72)`. This experimental option replaces the irony vector only. It can introduce long pauses or a change in vocal identity. Compare with the default before keeping a take.

### Keep an ear on voice identity

If the character changes voice on the first word, try the experimental `en-wry` setting. It softens the first decoder step and filters out some variation associated with voice descriptions. Judge the timbre and the delivery separately. Some readings lose their bite or still drift. The default remains `en` for English lines.

```python
from cuenima_core import Plan

cue = Plan("Lovely. Another password reset.", "dry_irony",
           intensity=72, language="en", bank="en-wry")
```

From the source checkout, use `examples.compare.compare_irony(api, prompt, cue, reset_seed=torch.manual_seed, seed=26)` inside your Qwen host. The two results use the same text, prompt, intensity and seed, with `en` first and `en-wry` second. For an irony transition, pass `live=True`. To inspect a plan without generating audio, use `python -m cuenima_core --language en --bank en-wry --text "Lovely." --start dry_irony --end dry_irony`.

A source-only helper, `examples.compare.suggest_irony_bank(scores)`, can suggest a starting point for a single character. Supply at least three matched lines. Each row contains four cosine scores from your own speaker encoder, in order `(en_vs_portrait, en_vs_neutral, wry_vs_portrait, wry_vs_neutral)`. Use the same seed for each pair and its neutral take. This exploratory rule favors `en-wry` only when both the mean difference and a strict majority of paired differences are positive. It cannot judge acting or detect non-speech. Always audition the result, especially the first word and any extra sound before it.

### Shape English irony around one word

```python
from cuenima_core import Plan

cue = Plan("Sure, I love group chats. Oh, you started it.",
           "dry_irony", "embarrassment", language="en", bank="en-wry",
           accent="love", pivot="Oh", intensity=70)
```

The accent softens the initial steering, briefly increases it near the selected word and reduces it afterwards. The word must appear once within the opening irony segment. Its position comes from an English timing estimate. Only the separate pivot can use the live tracker. An accent can change breathing, pitch or duration and can miss the intended syllable. There is no pitch shift, time stretch or built-in speaker encoder. Omitting `accent` keeps the previous curve.

From the source checkout, `examples.compare.compare_prosody(api, prompt, cue, reset_seed=torch.manual_seed, seed=68, live=True)` generates two readings with the same bank. The first omits the accent. The second follows your cue. A CPU preview is available with `python -m cuenima_core --language en --bank en-wry --text "Lovely." --start dry_irony --end dry_irony --accent Lovely`.

For an optional edit after rendering, find an existing gap using `review_gaps(samples, sr, minimum_s=0.12)`. Listen first. If a pause spans 0.99–2.02 s, `retime_pause(samples, sr, at_s=1.5, duration_s=0.42)` from `cuenima_core` returns a new mono float list with that pause set to 420 ms. It looks for a low-energy splice, retains at least 40 ms at each edge and applies 10 ms fades inside the pause. The measurement is based on energy. Breaths or a noisy background can be misclassified. The input stays unchanged. Update later timestamps by the length difference divided by the sample rate, or realign the finished take.

## Plan a line

```python
from cuenima_core import PALETTE, Plan

cue = Plan("Chut, elle arrive. Cache le gâteau !",
           "secret", "peur", pivot="Cache", intensity=60)
print(cue.duration_s, cue.switch_s)
print(cue.gains[12])
delta = cue.vector(layer=14, step=12)
assert len(delta) == 2048
assert Plan.from_studio(cue.to_studio()) == cue
print(PALETTE["peur"])
```

- Use one direction for a sustained delivery, for example `Plan("On y va ?", "complice")`. `PALETTE` maps stable keys to French names. `conversation` is neutral.
- An intensity from 0 to 100 scales the learned contrast. The default is 68. Zero disables intervention. Gains can exceed 1 and are independent of the audio volume.
- The pivot must match one whole word or phrase exactly once after case, apostrophe and accent folding. Alternatively use `center=65` for a transition at 65% of the estimated duration. The default for two directions is 50%. Lines are limited to 165 characters.
- `Plan.from_studio(row)` reads `text` and `expression` from one dialogue line. Merge `cue.to_studio()` into the original row to keep unrelated fields. The component ignores casting, role and room data.
- The curve runs at 12.5 codec steps per second. A smooth transition begins before the estimated cue, then the effect decays. The bank has separate first-step and continuation vectors for zero-based talker blocks 8, 11, 14, 17 and 20. `vector` returns an independent float32 array.

## Use an existing Qwen model

[examples/qwen_local.py](examples/qwen_local.py) contains a complete generation call. Supply your own local `Qwen3TTSModel` and a voice prompt you have permission to use. Run this inside the host's inference context. For live tracking, use the original non-streaming ICL prompt, with reference audio and its transcript. The example accepts one prompt item.

```python
from examples.qwen_local import generate

# api, samples, sample_rate and transcript come from the host application.
prompt = api.create_voice_clone_prompt(
    ref_audio=(samples, sample_rate), ref_text=transcript, x_vector_only_mode=False
)[0]
(waveforms, sr), trace = generate(api, prompt, cue, live=True)
print(trace.mode, trace.reason, trace.passage_s)
```

To integrate directly, wrap exactly one call in `with steer(api, cue) as trace:` after importing `steer` from `cuenima_core`. Pass `text=[cue.spoken_text]`, `language=[cue.qwen_language]`, `voice_clone_prompt=[prompt]` and `non_streaming_mode=True`. For tracking, pass `follow=prompt` and `rotary=apply_multimodal_rotary_pos_emb` to `steer` as in the example. The tracker observes 16 heads in block 3. `trace.mode` is `tracking`, `timed` or `inactive`. Missing prerequisites before decoding select the timed curve and set `trace.reason`. A missing crossing leaves `trace.passage_s` at `None`. Malformed runtime state raises an error and removes the hooks.

## Compare two takes

From the source tree, use the same prompt and reset your host generator before each call. This example uses an already loaded API, the prompt and cue above, and a PyTorch inference context.

```python
import torch
from examples.compare import compare

with torch.inference_mode():
    first, second = compare(api, prompt, cue, reset_seed=torch.manual_seed, seed=42)
(wav_a, sr_a), trace_a = first
(wav_b, sr_b), trace_b = second
print(trace_a.mode, trace_b.mode)
```

For an optional audio check, run `from cuenima_core import review_gaps` and inspect `review_gaps(wav_b[0], sr_b)`. Each pair marks the start and end of a quiet interval lasting at least 0.8 seconds followed by renewed sound. This review cue can include intentional pauses. It never trims audio.

Listen for a change in timbre or dropped words as well as the intended emotion. Sampling can diverge even with the same seed. This helper changes the host random state. Reserve the model for both calls.

The [local integration trials](VALIDATION.md) include both French and English comparisons. The automated suite remains independent of the runtime.

## Limits and provenance

Reserve the model exclusively for the context. Hooks affect every concurrent caller on that talker. Use batch size 1, a cached decoder, one token per step after the initial prompt, and at most 184 steps. The expected architecture has 28 decoder blocks and width 2048. Hook outputs must put the hidden state first in a tuple. The integration follows the studio's `qwen-tts` 0.1.1 interface. Other model variants, compiled graphs and alternate decoder layouts are unverified.

The tracker estimates passage through text. It cannot verify pronunciation. The scalar implementation exchanges data with the host per step and can slow accelerator inference. Expect small rounding differences from the studio. This component omits portrait-specific tuning, two-context generation, audio processing and final alignment. Its offline tests check the real palette, timing and interpolation, then exercise the hook protocol with simulated states. They do not validate a live Qwen generation or perceptual quality.

See the [component notice](cuenima_core/NOTICE.md) for model provenance, the Apache-2.0 timing code and the CC BY-SA 4.0 timing coefficients. Those notices cover their named components only.

## Licensing

[Software and direction bank](LICENSE) under Apache 2.0. The [French duration profile](LICENSES/CC-BY-SA-4.0.txt) is CC BY-SA 4.0. Keep the [credits](NOTICE). The separate listening media in the Git repository are CC BY 4.0.
