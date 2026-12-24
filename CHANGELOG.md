# Changes

## 0.2.0.dev5 · 2026-12-24 · Packaging preview

- Add install instructions, links to the listening room and a dedicated PyPI description.
- Offer an optional `audio` extra for NumPy. Planning and the command-line preview still use the standard library.
- Verify the installed metadata and the wheel rebuilt from the source distribution. The speech controls and engine are unchanged from dev4.

## 0.2.0.dev4 · 2026-12-22 · Pre-release

This is the first public preview of English voice direction. French remains the default. The preview includes the earlier development changes below. See the [examples](README.md#audition-several-deliveries) and [listening results and limitations](VALIDATION.md).

### Auditions and reactions

- Offer an optional audition for English dry irony, with a neutral recording, a small fitted preference model and voice checks across the line. Keep the original audio and allow abstention.
- Export `generate`, `readings`, `audition` and `rank_takes` from the package. The source example imports the same renderer. One-pass plans keep the previous behavior.
- Add an optional `retake` for a tracked switch into embarrassment. Verify the opening and crossfade only in a shared quiet interval. Return the number of preserved samples.
- Allow `takes="compact"` to try two seeds with four directed readings. Reject conflicting Core sessions before resetting the seed or adding a hook.
- Support independent `reaction_intensity` for English irony turning to embarrassment. Check for large changes in active speech during a retake.
- Add a NumPy fitting script, local comparison notes and offline tests. The planner still imports with the standard library alone.

### 0.2.0.dev3 · Prosody

- Add an optional English `accent` for lines beginning with irony. Timed and live plans share the same initial envelope.
- Add `compare_prosody` in the source examples and `retime_pause` for editing an existing quiet gap in dry dialogue.
- Compare three settings on five synthetic speakers, including two new sentences. Existing plans retain their behavior.

### 0.2.0.dev2 · Voice consistency

- Add an opt-in English irony direction, `bank="en-wry"`, for takes where speaker consistency matters. Existing plans retain their previous behavior.
- Provide matched comparison with `compare_irony`, portrait capture and fitting code, projection tests and a local evaluation.

### 0.2.0.dev1 · English directions

- Derive English directions from 20 matched prompt groups. Use them by default on English text, retaining the previous controls via `bank="fr"`. The French archive and default French behavior are unchanged.
- Add `compare_banks`, research scripts for capture and fitting, and integrity tests for the additional archive.
- Offer the optional English-only `en-dry` variant for stronger deadpan delivery. Listen for timbre drift.

### 0.2.0.dev0 · Local baseline

- Add experimental English timing, explicit language selection and 26 English direction aliases. Existing French calls still default to French.
- Route both sides of a comparison through the selected Qwen language. Keep contractions intact for English pivots.
- Add optional `review_gaps` to flag restarts after silence for listening.
- Exercise the bilingual planner, CLI, archive rebuild and matched generation. See [validation](VALIDATION.md) for listening limitations.

## 0.1.0a0 · 2026-12-22

- Python 3.11+ planner with 26 French directions, one optional word cue and 184 interpolation steps.
- Optional per-call hook for an existing Qwen3-TTS 12Hz 1.7B Base talker. Experimental attention tracking and timed fallback.
- Examples for one generation and a matched pair, offline tests, a paired activation exporter and two live Core comparisons and six Studio takes.
- No runtime dependency for planning. Speech requires an external model, runtime and authorized prompt.
- Documented Apache-2.0 code and directions, CC BY-SA 4.0 timing and CC BY 4.0 examples. Both Python archives carry component notices.

The hook tests use simulated decoder states. Two separate [live trials](VALIDATION.md) ran on a local 1.7B Base model.
