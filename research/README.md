# Estimate expression controls from paired activations

This small experiment reproduces the arithmetic used to estimate expression
directions for the Qwen3-TTS talker. It starts **after activation capture**.
Each group compares several acting instructions for the same speaker and line.
Subtracting that group's ordinary reading removes any component shared by all
its readings.

## Run the synthetic example

Run these commands from `research/` with Python 3.11 and NumPy installed.
The example runs offline on a CPU. It requires no recordings, model weights
or other project files.

```sh
python export_axes.py --demo --add-rire -o example.npz
python -m unittest -v test_export_axes
```

Choose a fresh output path on each run. The two invented groups have five
styles and just two hidden coordinates. With the optional mix, `suivi` has
shape `(6, 2, 5, 2)`. Inspect the two windows for the smile direction at layer 8.

```python
import numpy as np

with np.load("example.npz", allow_pickle=False) as data:
    i = data["noms"].tolist().index("sourire")
    print(data["suivi"][i, :, 0].tolist())  # [[6.0, 8.0], [54.0, 72.0]]
```

The two onset differences are `[3, 4]` and `[9, 12]`. Their mean is
`[6, 8]`. In this example the continuation at layer 8 multiplies both
differences by nine. The large values in the middle window have no effect.

## Supply matched groups

Write one NPZ per speaker and line. Keep the same speaker description, text,
model settings and audio prefix within a group. Vary only the acting
instruction. Use the same style order and hidden width across files.

| Input key | Type and shape | Meaning |
| --- | --- | --- |
| `labels` | Unicode array `(S,)` | At least two distinct names, with `conversation` first |
| `activations` | Floating array `(S, 3, 28, D)` | Style, time window, zero-based talker layer, hidden coordinate |

The original Qwen3-TTS 1.7B setup used **D = 2048** and a VoiceDesign
talker. Append the same 12 audio code frames to every prompt in the group.
For each layer and instruction, take the layer output at the final prompt
position for window 0. Window 1 is the mean over the first five appended
positions and window 2 is the mean over all 12. The prompt position is
excluded from both means. The exporter accepts these three summaries and
keeps windows 0 and 2.

The following round trip uses the synthetic groups to demonstrate the input
format. Substitute your own labels and summaries when preparing real inputs.

```python
import numpy as np
from export_axes import demo_groups

for i, (labels, x) in enumerate(demo_groups()):
    np.savez_compressed(f"group{i}.npz", labels=labels, activations=x)
```

```sh
python export_axes.py group0.npz group1.npz -o controls.npz
```

## Estimator and output

For group `g` and style `s`, compute `x[g,s] - x[g,conversation]` in
float32. Average these differences over groups with equal weight. Each file
counts once, so a speaker with more files contributes more to the average.
Select layers **8, 11, 14, 17, 20**. The implementation selects coordinates
before subtracting to keep the accumulator small.

| Output key | Contents |
| --- | --- |
| `suivi` | Float32 directions `(styles, 2, 5, D)`, onset then continuation |
| `noms` | Unicode style names in input order, followed by any added mix |
| `couches` | Five zero-based layer indices as int64 |

The `conversation` row is zero. Original directions retain their scale.
The optional `--add-rire` switch appends one experimental laughter direction
using four named rows. Its source recipe was called `sourire2`.

```text
m = sourire - 0.15 * fragile - 0.24 * enthousiasme - 0.21 * appel
gain = 1.61 * norm(sourire[1]) / norm(m[1])
rire = gain * m
```

Each norm spans all five layers and hidden coordinates of the continuation.
The same gain scales both windows. This preserves the relative onset strength.
The mix requires nonzero continuation norms and an unused name `rire`.

## What the checks establish

The tests cover paired averaging, layer and window order, the joint gain,
the NPZ round trip and invalid inputs. The exporter can check dimensions and
labels. Only the data provider can verify actual speaker, line and prefix
alignment. The synthetic numbers say nothing about perceived expression.

The original corpus, model execution and full control bank are outside this
experiment. Matching the array layout alone does not make an archive suitable
for the studio. Keep research outputs separate from the shipped controls.
