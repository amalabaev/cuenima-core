# Contributing

Test on a fresh copy. Keep each change focused and document a minimal example and its limitations. Preserve the public English and French entry points. Keep private audio, original corpora, local prompts, generated drafts, model downloads and credentials outside the patch. Confirm that any new material can be distributed and document its provenance. Read [component terms](LICENSING.md) and [security guidance](SECURITY.md).

For a listening comparison, keep the same speaker, line and decoding settings, write down the seed and change one control at a time. Match loudness, randomize presentation order, include identical controls and keep ties. Record where listeners disagreed, which words were lost and whether listeners knew the intended direction. Distinguish human feedback from model judgments. Use a fictional example.

## Checks from the root

```sh
python -B -S -X utf8 -m unittest discover -s tests -v
python -B -S -X utf8 -m cuenima_core --pivot Cache
python -m pip --disable-pip-version-check wheel --no-index --no-build-isolation --no-deps . -w dist
```

Keep the core planner importable with the standard library alone. Python 3.11 is the baseline. For the optional NumPy checks, run `python -B -m unittest discover -s research -v` from the checkout root. Run the runtime tests with and without NumPy. For changes to auditioning, separate listening data by line and voice before fitting, log abstentions and keep the first reading in comparisons. Include tests for cleanup and concurrent access if changing hooks. For live trials state the model revision, Qwen runtime version, host device and actual trace mode. Check prompt consent privately. Never bundle the prompt.

Only files listed in `build_core.py` enter the Python distribution. The listening page and research exporter live in the full source tree. Check the wheel contents and run an import test outside this directory.

## Rights in contributions

By submitting a contribution you agree to offer it under the terms of the affected files in [LICENSING.md](LICENSING.md). Identify any third-party code, models or data, and include their notices. Do not submit recordings of identifiable people or private prompts.
