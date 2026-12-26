## Web version

A multiplayer web version is available in [web/](web/README.md). See its README for startup and testing commands.

# 🎲 Monopoly (SFML)
### A Graphical Monopoly Game in C++ using SFML — Built with Object-Oriented Design

> The classic Monopoly board game — modelled as a clean OOP system, rendered with real graphics in C++.

---

## What is this?

A fully playable **Monopoly board game** with a graphical interface, built in C++ using the **SFML (Simple and Fast Multimedia Library)**. The project is structured around **object-oriented principles** — every real-world entity in Monopoly (players, properties, tiles, cards, the bank) is represented as a class with its own state and behaviour, making the codebase modular, readable, and easy to extend.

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

## OOP Design

This is where the core of the project lives. Monopoly is a naturally object-oriented problem — and this project treats it that way.

| Class / Entity | Responsibility |
|---|---|
| `Player` | Owns a balance, a position on the board, and a list of properties. Handles buying, paying rent, going to jail, and bankruptcy. |
| `Property` | Encapsulates a tile's name, price, rent tiers, color group, and ownership state. |
| `Tile` / `Board` | Represents each square on the board — properties, Chance, Community Chest, Go, Jail, Tax, etc. The board manages the full 40-tile layout. |
| `Dice` | Encapsulates random roll logic and tracks doubles. |
| `Card` | Models Chance and Community Chest cards — each card knows its own effect and applies it to the active player. |
| `Bank` | Manages the supply of houses, hotels, and money. Enforces game-wide financial rules. |
| `Game` | The top-level controller — owns the game loop, manages turn order, and coordinates all other objects. |

Key OOP concepts applied throughout:
- **Encapsulation** — each class owns and controls its own data; no direct state manipulation from outside
- **Abstraction** — the `Game` class drives the loop without knowing the internals of `Player` or `Property`
- **Inheritance** — tile types (Property, Tax, Jail, Go, Card tiles) share a base `Tile` interface
- **Polymorphism** — `Tile::onLand(Player&)` behaves differently depending on which tile type a player lands on

---

## How It Works

1. At startup, the `Board` initializes all 40 tiles as their appropriate subclass types.
2. `Game` creates `Player` objects and begins the turn loop.
3. On each turn, `Dice` is rolled, the active `Player`'s position is updated, and `Tile::onLand()` is called — triggering buying prompts, rent payments, card draws, or jail effects automatically.
4. **SFML** renders the current game state every frame — the board, player tokens, property ownership, and UI panels are all drawn from object state.
5. The game ends when all but one `Player` are bankrupt.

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

