# Core in a live Qwen generation

[Play the two comparisons locally](index.html) · [Écouter en français](index.html#fr)

| Direction | Unsteered | Core | Trace |
| --- | --- | --- | --- |
| Secret → fear on “Cache” · 60 | [2.00 s](audio/pivot-a.wav) | [2.80 s](audio/pivot-b.wav) | Tracking, 36 steps. Estimated 0.937 s, observed 1.92 s, token index 6. |
| Smile · 68 | [1.04 s](audio/smile-a.wav) | [1.20 s](audio/smile-b.wav) | Timed, 16 steps. |

These four clips came directly from [compare](../examples/compare.py) on the standalone package using [these settings](../VALIDATION.md). No level matching, trimming, guide audio or postprocessing beyond 24 kHz PCM16 export. The main difference in the smile pair is small. A decoder crossing is an estimate. It is unsuitable as an exact lip-sync timestamp.

**En français** — Ces quatre prises proviennent du module autonome testé sur le vrai modèle. La bascule est plus audible que le sourire. Le suivi en cours de synthèse situe « Cache » beaucoup plus tard que le calcul initial. Vérifie les mots dans le son final avant de synchroniser les bouches.

---

## Six more takes from the Studio

**« C’est toi qui as fait ça ? »** · *Did you do that?* · [Open the player locally](index.html)

| Take | French direction key | Intensity | Additional reference |
| --- | --- | --- | --- |
| [Qwen Base](audio/base.wav) | conversation | 0 | None |
| [Smile](audio/smile.wav) | sourire | 68 | None |
| [Fragile](audio/fragile.wav) | fragile | 68 | None |
| [Annoyed](audio/anger.wav) | agacement | 68 | Angry guide |
| [Laughing](audio/laugh.wav) | rire | 68 | Laughter guide |
| [In tears](audio/tears.wav) | sanglot | 68 | Sadness guide |

These are **selected recordings from the Studio**. All six used the same fictional Inès portrait, French text and Qwen3-TTS 12Hz 1.7B Base model. The Studio used a batch seed of `1736033031`, with Inès first in a three-role batch. The WAVs were level adjusted and exported in mono PCM16 at 24 kHz. No stretching was applied. Listen to the first three for the effect of changing the decoder steering without adding a guide. The last three combine controls, so the improvement cannot be attributed to the steering alone.

Matching a seed is insufficient for identical audio. Guide audio, voice prompts, random draws, batch layout and the decoding stack matter. These examples illustrate a technique. They do not certify the standalone package, and the original synthesis inputs are outside this demo.

## En français

Les six fichiers utilisent la même voix fictive et le même texte. Pour isoler au mieux l’effet du pilotage de Qwen, compare les trois premières prises. La colère, le rire et les sanglots emploient aussi un guide vocal du Studio. Le niveau a été ajusté sans modifier la vitesse. Les essais sont choisis et les résultats varient selon la voix et le tirage.

## Credits and reuse

**Cuenima contributors — Cuenima Core listening demo** · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Full text](../LICENSES/CC-BY-4.0.txt). This covers the ten audio examples, spoken lines, waveform data and original character art. Credit the project, preserve the origin and license link, and say what you changed. See [terms by file](../LICENSING.md).

Inès is a fictional voice designed from a description with [VoxCPM2 by OpenBMB](https://huggingface.co/openbmb/VoxCPM2). [Qwen3-TTS Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base) generated the French examples. The three extra guides use synthetic takes of that same portrait. No human voice recording is supplied as a prompt here. No endorsement is implied.
