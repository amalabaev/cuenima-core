# Cuenima Core · reuse guide

The default license for this repository is [Apache 2.0](LICENSE). Commercial use is welcome. The data and creative files listed below keep their own terms. Keep the [notice](NOTICE) and the detailed [credits](cuenima_core/NOTICE.md) with copies.

| Files | SPDX identifier | Scope |
| --- | --- | --- |
| Original Python code, research exporter, tests, build files, technical docs, player software and styles | Apache-2.0 | Include the license, retain applicable notices and mark changed files. |
| `cuenima_core/nuances.npz`, `cuenima_core/nuances_en.npz`, `cuenima_core/irony_en.npz`, `cuenima_core/irony_wry.npz`, `cuenima_core/audition_en.npy` and the original tracking coefficients | Apache-2.0 | Cuenima's rights in the calculated controls and preference coefficients. No upstream checkpoint is supplied. |
| `cuenima_core/poids_debit.json` | [CC-BY-SA-4.0](LICENSES/CC-BY-SA-4.0.txt) | French duration profile adapted from SUMM-RE. Keep attribution, source, license and change information. Share adaptations of this profile under the same terms. |
| 22 WAVs under `demo/audio/`, their spoken lines, the separate English reel and its captions, the waveform data in `demo/sounds.js` and the original character illustrations in the player | [CC-BY-4.0](LICENSES/CC-BY-4.0.txt) | Credit **Cuenima contributors — Cuenima Core listening demo**, include a [license link](https://creativecommons.org/licenses/by/4.0/), retain [source credits](demo/README.md) and indicate changes. The player code stays Apache-2.0. |

## What ships

The wheel and Python source archive contain Apache-2.0 software and the separately licensed duration profile. Their SPDX expression is `Apache-2.0 AND CC-BY-SA-4.0`. Each term applies to its own component. The Git checkout adds the demo and research material. No model weights from Qwen or VoxCPM2, voice prompts, meeting recordings or meeting transcripts are bundled in the Python distributions.

Cuenima contributors offer only rights they hold. Neither a trademark license for Cuenima or its logos nor an endorsement by a speaker or model provider is implied. Respect privacy, personality and third-party rights. The project does not place a blanket license on your generated speech.

## En français

Le code, la documentation technique et nos droits sur les deux jeux de 26 directions sont sous Apache 2.0. Le profil de durée adapté de SUMM-RE reste sous CC BY-SA 4.0. Les médias de démonstration identifiés dans le tableau sont sous CC BY 4.0. Conserve les crédits, les liens de licence et les indications de modification. La marque Cuenima reste réservée.
