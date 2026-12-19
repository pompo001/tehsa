# Tehsa

Build a simple two-player "Lovers' Game" as a mobile-friendly web app in a single HTML file.



SETUP

- Start screen: two name fields (Player 1 vs Player 2, e.g. "Janet vs Prince"). The names show everywhere in the game.

- Winner's prize is shown on screen: "Winner plans the date."



GAME FLOW (3 rounds)

Round 1 – Love Quiz: Players take turns answering questions about each other (favorite food, first date, a pet name, a dream trip). The other player confirms right or wrong. Each correct answer = 1 goal.

Round 2 – Tic-Tac-Toe: A 3x3 board. Winner scores 2 goals, a draw gives 1 goal each.

Round 3 – Dare Cards: Players draw random sweet or funny dares (compliment, a 10-second hug, sing a line). Completing a dare = 1 goal.



SCOREBOARD

- Always visible at the top: names, goals, and the current round.

- A goal animation (confetti or a "GOAL!" flash) each time someone scores.



WINNING

- Highest goals after 3 rounds wins. On a tie, play a sudden-death tic-tac-toe.

- Winner screen: "[Name] wins! Time to choose the date" with a date-idea picker (dinner, movie, picnic, beach walk, surprise me) plus a free-text box for their own idea.

- "Play again" button that resets the scores.



STYLE

- Romantic, warm colors (pink, red, soft gold), big buttons, rounded cards.

- Works on a phone screen with no installs and no backend.

- Keep the code clean and commented so I can add my own questions easily.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://tehsa.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/29f53682-5217-4d25-bd24-7c5f48669830).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
