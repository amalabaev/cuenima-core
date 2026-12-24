# Cuenima Core

[Listen to the English and French examples](https://amalabaev.github.io/cuenima-core/) · [Guide en français](https://github.com/amalabaev/cuenima-core/blob/main/README.fr.md) · [Source and examples](https://github.com/amalabaev/cuenima-core)

Choose two acting directions and the word where a character changes delivery. Cuenima Core estimates the timing of that transition for French and English dialogue. With an existing Qwen3-TTS 12Hz 1.7B Base model, you can apply the resulting controls during speech generation. English support is experimental.

## Try an acting cue on your CPU

Use Python 3.11 or later. The planner and command-line preview need only the Python standard library.

```sh
python -m pip install "cuenima-core==0.2.0.dev5"
python -m cuenima_core --language en --pivot Hide
python -m cuenima_core --pivot Cache
```

The preview prints estimated timing and control values. In the English example, the speaker starts with a secret and switches to fear on "Hide". Add `--json` to inspect the full gain curves.

```python
from cuenima_core import Plan

cue = Plan("Shh, she's coming. Hide the cake!", "secret", "fear",
           language="en", pivot="Hide", intensity=60)
print(cue.duration_s, cue.switch_s)
```

## Work with speech

Install the optional audio functions in your existing Qwen environment.

```sh
python -m pip install "cuenima-core[audio]==0.2.0.dev5"
```

This adds NumPy for comparing readings and retaking the end of a line. You supply the Qwen runtime, model weights and an authorized voice prompt. The package includes 26 directions, timing profiles and English take selection coefficients. It downloads no models and contains no voice recordings.

Read the [integration guide](https://github.com/amalabaev/cuenima-core/blob/main/README.md) before attaching decoder hooks. Use one generation at a time on an exclusively reserved model. Check each take for missing words, voice changes and unwanted pauses. See the [listening results and limitations](https://github.com/amalabaev/cuenima-core/blob/main/VALIDATION.md).

## Licensing

The original software and direction controls use Apache 2.0. The French duration profile uses CC BY-SA 4.0. See the [licenses and credits](https://github.com/amalabaev/cuenima-core/blob/main/LICENSING.md).
