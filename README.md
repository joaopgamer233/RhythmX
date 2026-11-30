# RhythmX
![Status](https://img.shields.io/badge/Status-Developing-orange?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-0.3.0-blue?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-Powered-yellow?style=for-the-badge&logo=javascript)
![Python](https://img.shields.io/badge/Python-Integrated-blue?style=for-the-badge&logo=python)
![Platform](https://img.shields.io/badge/Platform-PC-lightgrey?style=for-the-badge)
![Chart Support](https://img.shields.io/badge/Charts-Psych_Engine-purple?style=for-the-badge)

**RhythmX** is a rhythm game project focused on bringing chart-based gameplay to life, using Psych Engine chart compatibility and custom JavaScript and Python systems.

The project aims to recreate essential rhythm-game mechanics, including note rendering, receptor animations, input handling, hold notes, and music synchronization.

## Features

- **Psych Engine Chart Support** — Loads existing Psych Engine chart JSON files.
- **Dynamic Note Rendering** — Renders notes based on chart data.
- **Receptor System** — Supports directional receptors and pressed animations.
- **Input Handling** — Detects player inputs and processes note hits.
- **Hold Notes** — Supports notes that require holding a key for their duration.
- **Note Trails** — Generates visual trails using cloned sprites.
- **BPM Synchronization** — Uses a conductor system to synchronize gameplay with the music.
- **Python Integration** — Uses Python scripts to handle chart loading and external functionality.

## Chart Loading

RhythmX uses **PECH.py** (Psych Engine Chart Handler) to locate and load song charts made in Psych Engine.
***NOTE:*** Charts made in Psych Engine needs: no Duet Sections otherwise your chart will messed up

The loader searches the `songs/` directory for:

- `song.ogg` — The audio file.
- `songname-difficulty.json` — The chart data.

The JavaScript `pyhandler.js` script manages communication with the Python scripts.

## Gameplay Systems

| Script | Responsibility |
|---|---|
| `game.js` | Main gameplay logic |
| `assets.js` | Loads gameplay assets and receptors |
| `input.js` | Handles keyboard input |
| `note.js` | Manages note behavior and rendering |
| `conductor.js` | Handles BPM and music synchronization |
| `pyhandler.js` | Handles Python integration |
| `PECH.py` | Finds and loads Psych Engine charts |

## Technologies

- JavaScript
- Python
- JSON
- OGG audio
- PNG sprites

## Development Status

<PRIVATE>Under Development</PRIVATE>

Revival RhythmX is actively being developed. Its systems are being implemented progressively, with the goal of achieving functional chart loading and synchronized rhythm gameplay.

## Goals

- [x] Basic gameplay script structure
- [x] Receptor asset system
- [x] Keyboard input system
- [ ] Psych Engine chart loading
- [ ] BPM synchronization
- [ ] Normal note rendering
- [ ] Hold note rendering
- [ ] Note trail cloning
- [ ] Complete gameplay integration

## Credits

**Project:** Revival RhythmX  
**Developer:** John  
**Status:** Under Development

---

Revival RhythmX is actively being developed. Its systems are being implemented progressively, with the goal of achieving functional chart loading and synchronized rhythm gameplay.

The old version (deprecated): 
