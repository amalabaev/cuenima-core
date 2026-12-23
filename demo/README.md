# Cuenima Core listening room

**[▶ Listen in your browser](https://amalabaev.github.io/cuenima-core/)** · [One continuous WAV · 44 s](https://amalabaev.github.io/cuenima-core/cuenima-core-0.2-english.wav) · [English captions](https://amalabaev.github.io/cuenima-core/cuenima-core-0.2-english.en.srt) · [Interface en français](https://amalabaev.github.io/cuenima-core/?lang=fr#haircut)

Press **Play A then B** to hear one pair, or **Play all 6** to follow all the English lines. The speaker, transcript and listening cue follow each pair. Click a waveform to replay a word. To listen offline, open [index.html](index.html) in a local checkout with the adjacent audio folder.

## English preview · six comparisons

Five fictional voices, six handpicked examples. A plays first in each pair. The comparison changes after the first three. Version 0.1 supported French only, so the English baseline here is unsteered Qwen3-TTS Base.

| Start | Voice · line | A | B | Seed |
| --- | --- | --- | --- | ---: |
| [0:00.00](https://amalabaev.github.io/cuenima-core/#haircut) | **Ben** · Bold haircut. Wait, you did it yourself? | [Qwen Base](audio/en/haircut-a.wav) | [Core 0.2](audio/en/haircut-b.wav) | 200085 |
| [0:07.47](https://amalabaev.github.io/cuenima-core/#parking) | **June** · Nice parking. Wait, is that your car? | [Qwen Base](audio/en/parking-a.wav) | [Core 0.2](audio/en/parking-b.wav) | 37567 |
| [0:15.26](https://amalabaev.github.io/cuenima-core/#ringtone) | **Leo** · Love the ringtone. Oh, that's your band? | [Qwen Base](audio/en/ringtone-a.wav) | [Core 0.2](audio/en/ringtone-b.wav) | 206211 |
| [0:23.45](https://amalabaev.github.io/cuenima-core/#plan) | **Ada** · Genius. Wait, that was your plan? | [First directed take](audio/en/plan-a.wav) | [Automatic pick](audio/en/plan-b.wav) | 6655 |
| [0:31.42](https://amalabaev.github.io/cuenima-core/#hardly) | **Maya** · I can hardly wait. | [First directed take](audio/en/hardly-a.wav) | [Automatic pick](audio/en/hardly-b.wav) | 48802 |
| [0:35.51](https://amalabaev.github.io/cuenima-core/#wifi) | **Maya** · I just love hotel Wi-Fi. Oh, you heard that? | [Reaction 32](audio/en/wifi-a.wav) | [Reaction 96](audio/en/wifi-b.wav) | 3828 |

### What changes?

- **Haircut, parking and ringtone** compare Qwen without direction to a selected Core delivery. All three B takes use the `en-wry` profile and start with dry irony at 70. Ben stresses “Bold” and Leo stresses “Love”. Their retakes switch to embarrassment at 90 on “Wait” and “Oh” respectively. June switches at “Wait” with the intensity kept at 70. These examples combine direction and take selection.
- **The plan and hardly** compare two directed readings from the same [audition](../README.md#audition-several-deliveries). A uses `en-wry` with extra emphasis on “Genius” or “hardly”. The automatic pick B uses `en` without the extra accent. Ada pivots to embarrassment on “Wait” at 70. Maya keeps dry irony at 74 for the whole line.
- **Hotel Wi-Fi** isolates [reaction intensity](../README.md#keep-the-opening-and-try-a-different-reaction). The two retakes use the same source and pivot at “Oh”. They share **54,720 identical PCM samples** at the start, exactly 2.28 seconds. Listen to the pause and check whether Maya still sounds like herself in the stronger reading.

### How to interpret the clips

Each pair keeps the same text, synthetic voice prompt, base model and seed. The English clips were generated locally with Qwen3-TTS 12Hz 1.7B Base, without an acting guide. The seed alone cannot reproduce the audio. The private prompts and generation environment also affect the result.

For playback we trimmed some quiet lead-ins and used constant gain per clip. The first five pairs are level matched to within 0.4 LU. Both Wi-Fi takes use the same gain to preserve the opening. The exports keep the original pauses, pitch and speed. The mono 24 kHz PCM16 reel inserts 350 ms between takes and 800 ms between pairs. Start times in the table refer to the reel.

These are selected listening examples. Your preferred take may depend on the voice and the scene. Short replies can be ambiguous and intense reactions can shift timbre. See the [wider evaluation and limitations](../VALIDATION.md).

**En français** · Les trois premières paires comparent Qwen sans direction à une prise dirigée et choisie avec Core. Les deux suivantes permettent de juger la sélection automatique entre des prises déjà dirigées. Dans la dernière paire, les 2,28 premières secondes restent exactement les mêmes. Écoutez la respiration sur « Oh » et comparez le timbre de Maya. Ces exemples ont été sélectionnés à l’oreille.

## French recordings · Core on Qwen

[Play the French examples](https://amalabaev.github.io/cuenima-core/#word) · [Écouter en français](https://amalabaev.github.io/cuenima-core/#fr)

| Direction | Unsteered | Core | Trace |
| --- | --- | --- | --- |
| Secret → fear on “Cache” · 60 | [2.00 s](audio/pivot-a.wav) | [2.80 s](audio/pivot-b.wav) | Tracking, 36 steps. Estimated 0.937 s, observed 1.92 s, token index 6. |
| Smile · 68 | [1.04 s](audio/smile-a.wav) | [1.20 s](audio/smile-b.wav) | Timed, 16 steps. |

These four clips came directly from [compare](../examples/compare.py) on the standalone package using [these settings](../VALIDATION.md). No level matching, trimming, guide audio or postprocessing beyond 24 kHz PCM16 export. The main difference in the smile pair is small. A decoder crossing is an estimate. It is unsuitable as an exact lip-sync timestamp.

**En français** — Ces quatre prises proviennent du module autonome testé sur le vrai modèle. La bascule est plus audible que le sourire. Le suivi en cours de synthèse situe « Cache » beaucoup plus tard que le calcul initial. Vérifie les mots dans le son final avant de synchroniser les bouches.

---

## Six more takes from the Studio

**« C’est toi qui as fait ça ? »** · *Did you do that?* · [Hear the six readings](https://amalabaev.github.io/cuenima-core/#studio)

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

**Cuenima contributors — Cuenima Core listening demo** · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Full text](../LICENSES/CC-BY-4.0.txt). This covers all 22 audio examples, the English reel and captions, spoken lines, waveform data and original character art. Credit the project, preserve the origin and license link, and say what you changed. See [terms by file](../LICENSING.md).

Ben, June, Leo, Ada and Maya are fictional voices designed with [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign). [Qwen3-TTS Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base) generated the English recordings. The [model notes](../cuenima_core/NOTICE.md) give provenance.

Inès is a fictional voice designed from a description with [VoxCPM2 by OpenBMB](https://huggingface.co/openbmb/VoxCPM2). [Qwen3-TTS Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base) generated the French examples. The three extra guides use synthetic takes of that same portrait. No human voice recording is supplied as a prompt here. No endorsement is implied.
