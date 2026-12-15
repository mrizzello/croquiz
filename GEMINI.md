## Gemini Project Context

This file provides context for the Gemini CLI agent to understand the project better.

### Project Overview

This is CroQuiz, a drawing-and-guessing web application built with Angular. Two teams play: one player draws the displayed word, the team guesses; scores and a timer are kept on a separate score page.

### Key Technologies

- **Framework**: Angular (v21.1.0)
- **UI**: Angular Material (v21.1.4)
- **Language**: TypeScript
- **Styling**: SCSS
- **State Management**: Angular Signals
- **HTTP Client**: Angular's `HttpClient` for fetching words.
- **Animations**: `@angular/animations` for UI animations.

### Development Environment

- A development server is already running on port 4200. **Do not start a new server.**
- Do not run `ng build` or `npm run lint` unless specifically asked to.

### Application Structure and Flow

- **Routes** (hash routing via `withHashLocation()`, so deep links work under the GitHub Pages base-href):
    - `/` (Game): level selection screen, then the game.
    - `/#/score` (Score): standalone scoreboard + 60 s timer, meant to be opened in another tab/device (no sync with the game).
- **Components**:
    - `App`: Root component.
    - `Game`: Selection screen (check one or more levels: Facile / Moyen / Difficile) then a finite shuffled game: counter `N / total` with progress bar, "Pas de chiffres, ni de lettres" banner, prev/next, end screen (Remélanger / Niveaux), keyboard shortcuts (←, →, Escape), `fadeIn` / `wordSwap` animations, button opening the score page in a new tab.
    - `Score`: two editable team names, +1/-1 scores, Start/Stop/Reset timer/Reset all, timer bar turning red in the last 10 s, background blinks at 0. Nothing is persisted.
- **Services**:
    - `WordService`: Fetches and parses `assets/words.txt` (`word;level` with level 1/2/3) into an `entries` signal. Also exports `shuffle` and `parseWords`.
- **MaterialModule**: A custom module (`src/app/material.module.ts`) that imports and exports the Angular Material modules used: `MatButtonModule`, `MatDividerModule`, `MatIconModule`, `MatListModule`, `MatProgressBarModule`.
- **Material Icons**: The Material Icons font is loaded via `index.html` to ensure icons display correctly.

### Deployment

- The application is deployed to GitHub Pages using a GitHub Actions workflow (`.github/workflows/deploy.yml`).
- The deployment leverages `peaceiris/actions-gh-pages @v4`.
- During the build process, the `base-href` is dynamically set to `/croquiz/` to ensure correct asset loading and routing for the application when hosted on GitHub Pages as a project page.
- A `public/404.html` file is included in the build output. This file contains a JavaScript redirect to `index.html`, which is a common workaround to handle 404 errors and enable proper routing for single-page applications on GitHub Pages.
