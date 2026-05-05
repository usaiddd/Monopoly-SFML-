# 🎲 Monopoly (SFML)
### A Graphical Monopoly Game in C++ using SFML

> The classic Monopoly board game — brought to life with real graphics, built entirely in C++.

---

## What is this?

A fully playable **Monopoly board game** with a graphical interface, built in C++ using the **SFML (Simple and Fast Multimedia Library)**. Unlike terminal-based games, this one renders the actual board, pieces, and UI visually in a window — making it feel like a real game.

This project is forked from [WarMachine108/Monopoly-SFML-](https://github.com/WarMachine108/Monopoly-SFML-).

---

## Tech Stack

| Component | Technology |
|---|---|
| Language | C++ |
| Graphics & Window | SFML |
| IDE / Build System | Visual Studio (`.sln` / `.vcxproj`) |
| Platform | Windows |

---

## Project Structure

```
Monopoly-SFML-/
├── Monopoly(SFML).cpp          # All game logic and rendering in one file
├── Assets/                     # Images, fonts, and other game assets
├── Monopoly(SFML).sln          # Visual Studio solution file
├── Monopoly(SFML).vcxproj      # Visual Studio project configuration
├── Monopoly(SFML).vcxproj.filters  # VS file filters
└── .gitignore
```

---

## How It Works

1. **SFML** creates and manages the game window, handles rendering, and processes player input (mouse clicks, keyboard).
2. **Assets/** holds all the visual elements — the board image, property cards, player tokens, dice, etc.
3. All game logic — turns, dice rolls, property buying, rent, and bankruptcy — is handled inside `Monopoly(SFML).cpp`.
4. Players take turns interacting with the game through the graphical window, just like the real board game.

---

## Setup & Installation

### Prerequisites
- Windows OS
- [Visual Studio](https://visualstudio.microsoft.com/) (2019 or later recommended)
- [SFML 2.x](https://www.sfml-dev.org/download.php) — download and link to your project

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/usaiddd/Monopoly-SFML-.git
cd Monopoly-SFML-
```

2. Open `Monopoly(SFML).sln` in **Visual Studio**
3. Link the **SFML libraries** to the project:
   - Go to **Project → Properties → C/C++ → Additional Include Directories** → add SFML's `include/` path
   - Go to **Linker → Additional Library Directories** → add SFML's `lib/` path
   - Go to **Linker → Input → Additional Dependencies** → add `sfml-graphics.lib`, `sfml-window.lib`, `sfml-system.lib`, `sfml-audio.lib`
4. Copy the SFML `.dll` files into the same folder as the compiled `.exe`
5. **Build & Run** — press `F5` or click the Run button in Visual Studio

---

## Gameplay

- Players take turns rolling the dice and moving around the board
- Land on a property → buy it or pay rent to the owner
- Build houses and hotels to increase rent
- Draw Chance and Community Chest cards
- Go to Jail, collect $200 on Go, and manage your money
- Last player standing wins — everyone else goes bankrupt

---

## Key Concepts

**SFML** — A C++ multimedia library that provides simple APIs for graphics, windowing, audio, and input. Think of it as a lightweight alternative to SDL or game engines like Unity for 2D games.

**Assets/** — Contains all the visual and audio resources the game loads at runtime. Without these files next to the executable, the game won't display correctly.

**Single-file architecture** — All game logic lives in `Monopoly(SFML).cpp`. This keeps things straightforward but means the file handles everything from rendering to game rules.

---

## Notes

- Make sure SFML `.dll` files are in the **same directory** as the compiled executable
- The `Assets/` folder must also stay next to the executable at runtime
- This is a Windows-only project due to the Visual Studio build setup

---

## Original Author

**WarMachine108** — [github.com/WarMachine108](https://github.com/WarMachine108)

**Forked & maintained by usaiddd** — [github.com/usaiddd](https://github.com/usaiddd)
