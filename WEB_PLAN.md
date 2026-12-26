# Web implementation plan

## Inspection
The existing Visual Studio C++/SFML application is a local desktop game. Its 40-space board, player state, five Chance and five Community Chest effects, and turn loop live in Monopoly(SFML).cpp. There is no web service, database, authentication, networking, trading, auction, or building implementation. The desktop implementation also has incomplete ownership and balance handling. Preserve all desktop files.

## Plan
1. Add a dependency-free Node HTTP game service with in-memory rooms and server-authoritative turns, based on the desktop board and card effects. Implement ownership, rent, jail, bankruptcy, building and trades in the web service. Persist nothing across restarts.
2. Build a responsive HTML, CSS and JavaScript interface with a correctly ordered board, lobby, deeds, actions and game results.
3. Synchronize sessions through polling. Use browser session credentials for each player and keep all outcomes on the server.
4. Run Node unit and HTTP integration tests and check static assets and responsive styles. Document limitations and startup commands.
