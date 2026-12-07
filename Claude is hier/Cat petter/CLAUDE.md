# CLAUDE.md

## Goal
Build **Cat petter**: a cookie-clicker-style game where you pet cats instead of baking cookies.

The game's currency is called **pets**. Use that word everywhere, in the interface and in the code; never "points" or "score".

## Core features

### Petting
- Clicking the cat pets it and earns pets (1 pet per click to start)
- Pets are tracked, saved, and spent on upgrades
- The cat is shown as a picture that switches to another cat after a random 30 to 80 seconds, with a slow fade from one picture into the next (no instant swap)

### Upgrades
- **Stronger pets:** more pets per click
- **Auto-petters:** earn pets passively over time. They come in tiers: each higher tier costs more and earns more per second, and you can own several of each
- **Tummy Time multiplier:** raises the pets-per-click multiplier during Tummy Time

### Tummy Time (TT)
- Has a random chance to appear while playing; the player has to click it to start it
- The TT button is a picture of Ziggy's head (a different picture from the tummy one)
- If it isn't clicked, it disappears after a random 3 to 6 seconds
- Lasts exactly 30 seconds; this duration can never be upgraded
- While it's active, the picture is always Ziggy (the user's parents' cat) showing his tummy; the normal picture rotation pauses until TT ends
- During TT, the picture slowly zooms in on Ziggy's belly; the picture frame keeps its size and shape
- Each click during TT earns 100× the normal pets per click (more with the multiplier upgrade)
- TT only boosts clicks, never auto-petters
- TT is not saved: refreshing the page during TT ends it
- When TT starts, any floating word already on screen disappears right away, and no new ones appear until TT ends
- While TT is active, the screen shows `TUMMY TIME (clicks earn x{multiplier} pets)`, with the current TT multiplier filled in
- The pets counter and the shop stay visible and usable during TT

### Deleting progress
- The Options tab has a "Delete all progress" button
- Clicking it first asks "Are you sure?" with a Yes and a No button; only Yes deletes anything
- Deleting sets the pets total and every auto-petter and upgrade back to 0 and overwrites the save, so the player starts fresh with the default prices

### Game numbers
All prices are rounded up to whole pets.

**Auto-petters:** each purchase makes the next one of that tier 15% more expensive: `price = base price × 1.15 ^ number owned`

| Name | Base price | Pets/sec |
|---|---|---|
| Cat-petting Child | 15 | 0.1 |
| Cat-petting Adult | 100 | 1 |
| Professional Cat Petter | 1,000 | 8 |
| Cat-petting Machine | 12,000 | 50 |
| Cat Pet Factory | 150,000 | 300 |
| City of Catpetters | 2,000,000 | 1,500 |
| Fully Automated Luxury Gay Space Catpetter | 30,000,000 | 10,000 |

**Upgrades** (no maximum level): `price = base price × price rise ^ level`

| Upgrade | Effect per level | Base price | Price rise per level |
|---|---|---|---|
| Stronger pets | pets per click ×2 (1 → 2 → 4 → 8…) | 100 | ×5 |
| Tummy Time multiplier | +50× (100× → 150× → 200×…) | 5,000 | ×4 |

**Tummy Time chance:** every second there's a 1-in-1200 chance the TT button appears, so about once every 20 minutes on average. This chance is fixed and can't be upgraded. No new TT button can appear while one is visible or TT is active.

### Number display
- Below 1 million: the full number with commas (`999,999`)
- From 1 million up: three significant digits plus a letter: `M` (million), `B` (billion), `T` (trillion), then `Qa`, `Qi`, `Sx`, `Sp`, `Oc`, `No`, `Dc` (e.g. `1.23M`, `45.6B`)
- The pets total is shown as a whole number (rounded down), but the game keeps the fractions internally so nothing is lost
- Pets per second never shows a fraction of a pet. Below 1 per second, write it as "1 pet every X seconds", with X to at most one decimal (`1 pet every 3.3 seconds`); from 1 up, it's a whole number of pets rounded down (`1 pet per second` for 1.5, `63 pets per second`)
- This applies both to the total pets per second and to each auto-petter in the shop, which shows what one of it earns (Upgrade 1: "1 pet every 10 seconds")

### Floating words
- Purely decorative phrases that fade in and out at random spots in the left column (the main game section), but never over the pets counter
- While visible, each phrase slowly drifts in a random direction, staying inside the left column and never moving over the pets counter
- They appear regularly: a random pause of roughly 5 to 10 seconds between phrases
- Each one is picked at random from this list:
  - "Pet that cat!"
  - "Make that kitty purr"
  - "This bad boy can fit so many pets in it"
  - "Cat that pet!"
  - "The cat requires pets!"
  - "*purring intensifies*"
  - "The pettax must be collected!"

## Architecture
- Build the interface from components, and design them to be reusable
- Give every component one clear purpose and responsibility; split a component up when it starts doing several things
- **Composable pattern:** all game logic (pets, upgrades, auto-petter timers, Tummy Time, saving and loading) lives in one composable, `useGameState`. Components contain no game logic; they only display data and report what the player did
- **Decorative timers are not game logic:** the cat picture rotation and the floating words each live in their own component (e.g. `CatPicture.vue`, `FloatingWords.vue`) with their own timer. They only receive a prop saying whether TT is active, and pause or clear themselves accordingly
- **Props down, events up:** only `App.vue` calls `useGameState`. It passes data down to child components as props; children never change game state themselves, but emit events that `App.vue` handles by calling the matching `useGameState` function
- Type every component's props with `defineProps<T>()` and its events with `defineEmits<T>()`, so each component states exactly what it receives and what it sends out

## Tech stack
- Vue 3 with the Composition API (`<script setup lang="ts">`), TypeScript and Vite
- Follow Vue 3 best practices
- Run: `composer dev` (open http://127.0.0.1:8000) · Check: `npm run build`
- Laravel only serves the page (`resources/views/app.blade.php` on route `/`). There is no database, no accounts and no API; all game code lives in Vue, in `resources/js/`

## Styling
- Style each component with `<style scoped>`; don't use Tailwind
- Style every component to its final look in the same task that creates it; never build an unstyled version to style later
- Define shared colors and rounding once as CSS variables in `resources/css/app.css`, and use those variables in every component
- Desktop browser only; no mobile layout needed
- **Look: bisexual lighting.** A dark navy-to-purple background with glowing neon pink, purple and blue, based on the bi flag colors (`#D60270`, `#9B4F96`, `#0038A8`, brightened to glow on the dark background)
- Rounded corners, soft glows and shadows, buttons that press in slightly when clicked
- **Layout:** left column has the pets counter, pets per second, and the big clickable cat picture. The right column is scrollable and has three tabs, in this order:
  1. **Upgrades** (open by default): an overview of what the player owns: how many of each auto-petter and the level of each other upgrade, with what they give. Only owned items are listed; with nothing owned it says so
  2. **Shop**: where everything is bought, with a **Petting power** section on top (Stronger pets and Tummy Time multiplier) and an **Auto-petters** section below. Shows names, effects and prices, but not how many you own (that's in the Upgrades tab)
  3. **Options**: contains only the "Delete all progress" button (see Deleting progress)
- **Tummy Time:** the TT button pops up at a random spot with a gently pulsing pink glow. While TT is active, the left column glows pink: the cat picture gets a pink frame with a slow pulsing glow, a pink haze spreads out from behind it, and the column's edges glow pink. The picture itself and the right column are never tinted. A countdown shows the seconds left
- Floating words fade in and out softly, with a gentle glow

## Images
- The user provides all cat pictures; never generate or download any
- Pictures live in `public/images/`; only reference pictures that actually exist there

## Key rules
- Upgrade costs grow exponentially: every purchase makes the next one more expensive
- Save the game's progress in `localStorage`
- Handle `localStorage` errors: if saved data is broken or unreadable, or the browser blocks storage, the game must still start (with a fresh state) instead of crashing, and show the visible message "Loading of save failed, starting a fresh session". No save at all (a first visit) is not an error: just start fresh without a message
- Clean up every `setInterval`: stop it with `clearInterval` when the component that started it is removed (`onUnmounted`)
- Store and save only base state (pets total, upgrades owned); derive everything else (costs, pets per second, pets per click) instead of storing it. Use `computed()` where it fits, and a plain function where it doesn't (e.g. a cost that depends on which tier you pass in)
- No `enum`s: use string union types instead (e.g. `type Upgrade = 'stronger-pets' | 'tt-multiplier'`), so saves store readable names and adding a new value never breaks an old save
- Test every change before calling it done: run `npm run build` and fix any errors it reports
- Work through `TODO.md` in order, and tick off each task (`[x]`) only when its test passes
