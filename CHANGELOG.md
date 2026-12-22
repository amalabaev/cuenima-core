# Changes

## 0.2.0.dev0 · Unreleased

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
