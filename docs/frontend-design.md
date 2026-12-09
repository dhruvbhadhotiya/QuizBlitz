# Frontend design notes

The client was rebuilt around one direction instead of a default dark/gradient theme.

## Direction

- **Product:** a live quiz show for classrooms and events. Hosts build quizzes, players join on phones with a PIN, everyone watches the projector.
- **Character:** warm, quick, theatrical. A quizmaster with a scoreboard.
- **World:** quiz-night letterpress. Ink on cream stock, a red buzzer accent, tabular scoreboard figures.
- **Moments:** the projector board on the landing hero, the four answer tiles on the live stage, the accuracy score sheet in reports.
- **Signature:** a perforated ticket stub around the six-digit PIN.

## Tokens

Defined in `client/tailwind.config.js` and `client/src/index.css`.

| Role | Light |
| --- | --- |
| Page paper | `#f5f0e5` |
| Raised paper | `#fbf7ee` |
| Ink | `#1c1915` |
| Secondary ink | `#544c42` |
| Muted ink | `#756b5e` |
| Hairline | `#d9cfbe` |
| Accent fill | `#b93a22` |
| Stage | `#16120e` |
| Stage raised | `#211b15` |
| Stage text | `#f4ecdc` |
| Answer red / blue / gold / green | `#b23a2b` / `#2f5d9e` / `#8f620e` / `#3f6b47` |

Type: Fraunces for display, Instrument Sans for interface, IBM Plex Mono for PINs, scores and counts.

The four answer colours are semantic, not decoration. They only appear on answer tiles and reveal charts. Everything else uses the paper or stage neutral ramp and the single brick accent.

## Dark mode

Tailwind colours are CSS variables in `client/src/index.css`, so the surface system switches at once. `client/public/theme-init.js` sets `.dark` on `<html>` before first paint, then `ThemeProvider` keeps it in sync.

| Role | Light | Dark |
| --- | --- | --- |
| Page | `#f5f0e5` | `#14120f` |
| Raised | `#fbf7ee` | `#1c1915` |
| Primary text | `#1c1915` | `#f2ebdd` |
| Secondary text | `#544c42` | `#c9bfae` |
| Muted text | `#756b5e` | `#9c9080` |
| Hairline | `#d9cfbe` | `#3a332a` |
| Accent ink | `#b93a22` | `#e58a72` |

The accent fill stays brick red in both themes so cream text on primary and destructive buttons keeps its contrast. `accent-ink` is the mode-aware colour for links and icons. The live stage stays dark in both themes; only the studio, auth, reports and admin surfaces swap.

Preference is stored under `qb-theme`, follows the OS until the user toggles, and updates the browser `theme-color` meta tag. The toggle lives in the app navbar and auth header.

## Surfaces

- Host studio, auth, library, reports, admin: paper surfaces (`qb-card`, `qb-panel`).
- Landing hero and the live game: dark stage (`qb-stage`, `qb-stage-card`). The switch is intentional: before the show the product is a printed program, during the show the lights go down.

## Shared classes

- `qb-card`, `qb-panel`, `qb-stage`, `qb-stage-card`
- `qb-input`, `qb-textarea`, `qb-select`, `qb-label`
- `qb-table`
- `qb-ticket`, `qb-perforation`
- `qb-answer`, `qb-podium-block`
- `qb-figure` for tabular figures, `qb-scroll` for thin scrollbars

## Motion

- One entrance per screen (`animate-rise` or `ArenaScene`), 240–300 ms.
- Hover and press states change colour, surface or 1–2 px only.
- Podium reveal is staggered; confetti is created with `useWorker: false` so it works under the app's CSP.
- `prefers-reduced-motion` disables animation and smooth scrolling.

## Verification

```powershell
npm test --prefix client
npm run build --prefix client
```

Both were run after the redesign: 12 client tests pass and the production build succeeds.
