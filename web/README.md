# Monopoly web table

The web version lives in web/. The original C++/SFML desktop project remains unchanged. The repository did not contain an HTTP backend, so the web service implements the game rules separately using the desktop board and card definitions.

## Run locally

Install Node.js 20 or newer, then use a terminal.

    cd web
    npm start

Open http://localhost:3000 in two browser sessions. Create a room in one, join with its six-digit code in the other, and start as host. For other computers on the same network, use the host computer's address and port. Set PORT to change the listening port, for example in PowerShell:

    $env:PORT = "3001"
    npm start

No package installation or external services are required.

## Play

Select a board space to inspect its deed. The action panel follows the active turn. Purchases, rent, card effects, jail, doubles, building, selling, mortgages, trades, and bankruptcy are resolved by the Node service. Use Manage to access owned deeds. Players can accept or reject a proposed trade from Review trade. The sound control enables optional interface effects.

## Tests

    cd web
    npm test

The tests cover board ordering, room creation and joining, synchronization, turns, purchases, rent, cards, jail, development, mortgages, trades, bankruptcy, and HTTP delivery.

## Architecture and limits

- board.js contains the board and the five cards per deck adapted from the desktop source.
- game.js owns game state and resolves actions. server.js serves the interface and room endpoints.
- Clients poll every 1.5 seconds. Each browser tab retains its player session in session storage.
- Rooms live in memory and disappear when the service stops. There is no database, account system, auction, or persistent match history.
- The web rules complete behaviors missing in the desktop version, including rent tiers, ownership, even development and transfers. A player unable to pay becomes bankrupt immediately. The desktop implementation is independent and does not share live state with the web service.
