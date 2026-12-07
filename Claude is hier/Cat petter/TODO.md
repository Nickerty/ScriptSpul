# TODO: Cat petter

Work through the tasks in order. Tick a task off (`[x]`) only when its test passes and `npm run build` succeeds. Every component is styled to its final look (see Styling in `CLAUDE.md`) in the task that creates it.

For tests that need a specific game state (e.g. "with 3 of Auto-petter 1 owned"), temporarily change the starting state in `useGameState`, and change it back to a fresh state afterwards.

## Phase 1: Project setup

1. [x] **Remove Tailwind.** Uninstall `tailwindcss` and `@tailwindcss/vite`, remove the plugin from `vite.config.js`, and remove the Tailwind lines (`@import`, `@source`, `@theme`) from `resources/css/app.css`.
   *Test:* `npm run build` succeeds, and searching the project (outside `node_modules`/`vendor`) for "tailwind" finds nothing.
2. [x] **Remove the leftover Laravel font.** Remove the Instrument Sans `fonts` config from `vite.config.js`.
   *Test:* `npm run build` succeeds without the `fontaine` warning.
3. [x] **Convert the entry file to TypeScript.** Rename `resources/js/app.js` to `app.ts` and update `vite.config.js` and `app.blade.php` to match.
   *Test:* `npm run build` succeeds and http://127.0.0.1:8000 still shows the "Cat petter" heading.
4. [x] **Add type checking to the build.** Install `typescript` and `vue-tsc`, add a `tsconfig.json` (with `.vue` file support), and change the build script to `vue-tsc --noEmit && vite build`.
   *Test:* adding `const x: number = 'cat'` to `App.vue` makes `npm run build` fail; removing it makes it pass again.

## Phase 2: Styling foundation

5. [x] **Global styles and color variables.** In `resources/css/app.css`, define CSS variables for the bi-lighting palette (pink, purple, blue and brightened versions), the background, text colors, corner rounding and glow shadows. Give the page the dark navy-to-purple background and a readable system font.
   *Test:* the page shows a dark navy-to-purple background with light text, and every color used later comes from a variable.
6. [x] **Two-column layout.** In `App.vue`, create a left column (main game section) and a right column with a placeholder heading. The right column scrolls on its own when its content is taller than the window; the left column stays in place.
   *Test:* in a 1280px-wide browser window, both columns are visible side by side without horizontal scrolling; filling the right column with temporary text makes only the right column scroll.
7. [x] **`GlowButton.vue`.** One reusable button used for every button in the game: its text comes from a slot, it has `disabled` and `active` props, and it emits `click`. Styled with rounded corners and a soft glow, it presses in slightly when clicked, looks greyed out when disabled, and is highlighted when active. Every later task that needs a button uses this component.
   *Test:* placed temporarily in `App.vue` three times (normal, disabled, active), each looks distinct; the normal one presses in when clicked and emits `click`; the disabled one doesn't react.

## Phase 3: Game state (`useGameState`)

8. [x] **Types.** In `resources/js/types.ts`, define the union types `AutoPetterUpgrades` (`'auto-petter-1'` … `'auto-petter-7'`) and `OtherUpgrades` (`'stronger-pets' | 'tt-multiplier'`), and a `SaveData` type (pets total, auto-petters owned, other upgrade levels).
   *Test:* `npm run build` succeeds.
9. [x] **Game data.** In `resources/js/gameData.ts`, define the auto-petter table (display name, base price, pets per second) and the other-upgrades table (base price, price rise), plus the TT constants (chance 1/1200, duration 30 s, button visible 3–6 s, base multiplier 100, +50 per level), all exactly as in `CLAUDE.md`.
   *Test:* every number in `gameData.ts` matches the tables in `CLAUDE.md`.
10. [x] **Base state.** Create `resources/js/composables/useGameState.ts` with the base state: pets total (starts at 0), auto-petters owned (all 0), other upgrade levels (all 0). `App.vue` calls it and shows the pets total.
    *Test:* the page shows 0 pets.
11. [x] **Derived values.** Add pets per click (`2 ^ stronger-pets level`), TT multiplier (`100 + 50 × level`), pets per second (sum of owned × pets/sec), and price functions for auto-petters (`base × 1.15 ^ owned`) and other upgrades (`base × rise ^ level`), all rounded up.
    *Test:* with a temporary starting state of 3 Auto-petter 1 owned, its next price is 23 and pets per second is 0.3; with Stronger pets at level 2, pets per click is 4 and its next price is 2,500.
12. [x] **Petting.** Add a `pet()` function that adds pets per click to the total (multiplied by the TT multiplier while TT is active). Add a temporary button in `App.vue` that calls it.
    *Test:* each click adds exactly 1 pet; with a temporary starting state of Stronger pets at level 1, each click adds 2.
13. [x] **Buying.** Add `buyAutoPetter(id)` and `buyOtherUpgrade(id)`: if the player can afford it, subtract the price and add one; otherwise do nothing.
    *Test:* with a temporary starting state of 15 pets, buying Auto-petter 1 leaves 0 pets, 1 owned, and a next price of 18; with 14 pets, nothing changes.
14. [x] **Auto-petter income.** Start a `setInterval` in `useGameState` that adds pets per second, split into small ticks so the counter rises smoothly. Clear it in `onUnmounted`.
    *Test:* with a temporary starting state of 10 Auto-petter 2 owned, the total rises by about 10 per second. Then, with the game open in the browser and `composer dev` running, add a line like `console.log('hot reload test')` inside the `<script setup>` part of `App.vue` and save (a blank line isn't enough; Vite ignores it). Without refreshing, the page updates by itself (the total resets and the message appears in the console), and the total still rises by about 10 per second (not 20, which would mean the old timer was never cleared).
15. [x] **Saving.** Save the base state to `localStorage` (key `cat-petter-save`) with a deep `watch`. Never save Tummy Time.
    *Test:* earn some pets, refresh the page: the pets total and everything owned are unchanged.
16. [x] **Loading with error handling.** On start, load the save. No save at all: start fresh. Save is not valid JSON, has the wrong shape, or `localStorage` throws: start fresh and set a `loadFailed` flag. Missing or unknown fields fall back to 0, so old saves keep working.
    *Test:* set the save in DevTools to `garbage`, refresh: the game starts at 0 pets with no errors in the console and `loadFailed` is true. Remove one field from a valid save, refresh: the rest of the save still loads and `loadFailed` is false. Delete the save, refresh: fresh game, `loadFailed` is false.
    *Note:* while auto-petters are owned, the game re-saves 10 times per second, so edits made in DevTools are overwritten right away. Start by clearing the save from the Console on the game page: `for (let i = 1; i < 10000; i++) clearInterval(i); localStorage.removeItem('cat-petter-save'); location.reload();`. Also always use the same address (http://127.0.0.1:8000): `localhost:8000` has its own, separate storage.

## Phase 4: Components

17. [x] **Number formatting.** In `resources/js/utils/formatNumber.ts`, add functions for the pets total, pets per second and a single auto-petter's rate, following the Number display rules in `CLAUDE.md` (round down). Every component that shows a number of pets (totals, rates, prices) uses these functions.
    *Test:* `12345.7` → `12,345`; `999999` → `999,999`; `1234567` → `1.23M`; `45600000000` → `45.6B`; pets per second `0.3` → `1 pet every 3.3 seconds`; `1.5` → `1 pet per second`; `63` → `63 pets per second`; Auto-petter 1's rate (0.1, same function) → `1 pet every 10 seconds`.
    *Note:* extra edge cases (every letter boundary, `100M`, `1Dc`) caught three bugs in earlier versions: stripping trailing zeros also turned `100M` into `1M`; dividing by 1,000 repeatedly built up float errors (`1e33` → `1000No`); and a rounding safety margin pushed `999,999,999,999` to `1000B`. `formatPets` therefore handles the digits as text (from `toExponential()`, without a digit count) instead of using decimal math.
18. [x] **`PetsCounter.vue`.** Shows the pets total and pets per second (props in, formatted with task 17's functions). Replace the placeholder in `App.vue`.
    *Test:* buying an auto-petter updates pets per second immediately; the total shows whole numbers.
19. [x] **`SaveErrorMessage.vue`.** When `loadFailed` is true, shows "Loading of save failed, starting a fresh session" at the top of the screen, with a close button (`GlowButton`), until the player closes it.
    *Test:* with the save set to `garbage`, refresh: the message is visible and disappears when closed. With a valid save or no save, no message appears.
20. [x] **Cat pictures (user).** The user places the pictures in `public/images/`: `cat-1.jpg`, `cat-2.jpg`, … for the rotation, `ziggy-tummy.jpg` for Tummy Time, and `ziggy-head.png` for the TT button.
    *Test:* each picture opens at http://127.0.0.1:8000/images/<name>.
21. [x] **`CatPicture.vue`.** Shows a cat picture that emits `pet` when clicked. Each picture stays for a random 30 to 80 seconds before switching to the next, using the component's own timer, cleared in `onUnmounted`. Replace the temporary pet button from task 12.
    *Test:* clicking the picture adds pets; over several minutes, the picture changes at irregular moments, never sooner than 30 or later than 80 seconds, never shows the same cat twice in a row, and over a few minutes shows many different cats (random order, chosen by the user).
22. [x] **Picture fade.** When `CatPicture` switches pictures, the old picture slowly fades into the new one (5 seconds) instead of swapping instantly. Clicking keeps working during the fade.
    *Test:* every switch is a visible, smooth fade with no blank or flashing frame in between, and clicks during a fade still add pets.
23. [x] **`TabBar.vue`.** A reusable tab bar built from `GlowButton`s: receives the tab names and the active tab as props, emits `select` when a tab is clicked. Put it at the top of the right column with the tabs "Upgrades" and "Shop", in that order, with Upgrades active on page load.
    *Test:* on page load, Upgrades is highlighted as active; clicking Shop highlights Shop and switches the content below; clicking Upgrades switches back.
24. [x] **`ShopItem.vue`.** One reusable shop row: props for name, effect, price, and whether it's affordable; emits `buy`. The price is formatted with task 17's functions, and the buy button is a `GlowButton`, disabled when not affordable. It does not show how many are owned. Give rows and buttons enough spacing that their glows don't overlap (stacked `GlowButton`s ran into each other during the task 13 test).
    *Test:* used for both an auto-petter and a petting power upgrade, it shows the correct name, effect and price (e.g. Auto-petter 7 shows `30M`, not `30000000`), and the button is greyed out and does nothing without enough pets.
25. [x] **`Shop.vue`.** The Shop tab: a "Petting power" section on top (Stronger pets and Tummy Time multiplier) and an "Auto-petters" section below, built from `ShopItem`. Passes `buy` events up to `App.vue`.
    *Test:* the two sections appear under the headings "Petting power" and "Auto-petters"; both petting power upgrades and all 7 auto-petters are listed with correct prices and no owned counts; buying one updates its price and the pets total.
26. [x] **Name the auto-petters (ask the user).** Ask the user for the in-game names of Auto-petter 1 to 7, then change only the display names in `gameData.ts`. The ids in the code (`'auto-petter-1'` … `'auto-petter-7'`) stay the same.
    *Test:* the Shop shows the user's chosen names; searching `resources/js` for each new name finds it only in `gameData.ts`; an existing save still loads with the same amounts owned.
26a. [x] **Never save broken numbers.** (Found in task 26: a `NaN` pets total got saved and the whole save was rejected on the next load.) Only write the save when every value is valid (pets total a finite number ≥ 0, every count a whole number ≥ 0); otherwise skip that save, so the last good save stays.
    *Test:* temporarily make the pets total `NaN` while playing, then refresh: the previous progress loads without the error message. Afterwards normal saving still works.
27. [x] **`OwnedUpgrade.vue`.** One reusable row for the Upgrades tab: props for name, amount or level, and what it gives (e.g. "2 pets per second" or "2 pets per click"), formatted with task 17's functions.
    *Test:* used for both an auto-petter and a petting power upgrade, it shows the correct name, amount or level, and effect.
28. [x] **`UpgradesOverview.vue`.** The Upgrades tab, built from `OwnedUpgrade`: lists only what the player owns: each auto-petter with its amount and the pets per second it gives in total, and each petting power upgrade with its level and current effect. Split into a "Petting power" section on top and an "Auto-petters" section below, just like the Shop (a section with nothing owned is left out). With nothing owned, it shows a short message saying so.
    *Test:* on a fresh save, the message is shown. After buying 2 of the second auto-petter and 1 Stronger pets, it shows that auto-petter by its display name with ×2 (2 pets per second), and Stronger pets with Level 1 · Pets per click: 2, and nothing else.
29. [x] **Options tab with "Delete all progress".** Add a third tab, "Options", to the `TabBar` after Upgrades and Shop. It contains a single `GlowButton`: "Delete all progress". Clicking it emits an event up to `App.vue`, which calls a new `resetProgress()` in `useGameState`: the pets total and every auto-petter and upgrade go back to 0, and the save is overwritten with this fresh state. Prices, pets per second and pets per click are derived, so they return to their defaults by themselves.
    *Test:* the tabs read Upgrades, Shop, Options, in that order. With some pets, auto-petters and upgrades owned, clicking "Delete all progress" sets the total to 0 pets, the Upgrades tab shows the nothing-owned message, and the Shop shows the base prices again (e.g. 15 for the first auto-petter, 100 for Stronger pets). After a refresh it's still a fresh game, without the error message.
30. [x] **"Are you sure?" confirmation.** A reusable `ConfirmDialog.vue`: a centered box over a dimmed screen with a message (prop) and two `GlowButton`s, "Yes" and "No", emitting `confirm` and `cancel`. Clicking "Delete all progress" now opens it with "Are you sure? This deletes all your pets and upgrades." and only resets on "Yes".
    *Test:* clicking "Delete all progress" shows the box and changes nothing yet; "No" closes it and the progress is untouched; "Yes" closes it and resets everything as in task 29. Auto-petters keep earning while the box is open.

## Phase 5: Tummy Time

31. [x] **TT logic.** In `useGameState`: every second, roll the 1/1200 chance to show the TT button (never while it's visible or TT is active); hide it after a random 3–6 s if not clicked; `startTummyTime()` runs TT for exactly 30 s with a seconds-left countdown. Clear all timers in `onUnmounted`.
    *Test:* temporarily set the chance to 1/1: the button appears within a second, disappears after 3–6 s if ignored, and once clicked TT lasts exactly 30 s. Set the chance back to 1/1200 afterwards.
32. [x] **`TummyTimeButton.vue`.** The TT button is the picture of Ziggy's head (`ziggy-head.png`), shown at a random spot with a gently pulsing pink glow; emits `start` when clicked.
    *Test:* with the chance at 1/1, Ziggy's head appears at a different spot each time, glows and pulses, and clicking it starts TT.
33. [x] **`TummyTimeBanner.vue` and TT look.** While TT is active, show `TUMMY TIME (clicks earn x{multiplier} pets)` and the seconds left, and make the left column glow pink: a pulsing pink frame around the cat picture, a pink haze behind it and pink edges along the column (changed from a full-screen tint after testing). The picture and the right column are not tinted.
    *Test:* during TT, the banner shows the right multiplier (100 at level 0, 150 at level 1) and counts down from 30 to 0; the glow fades away when TT ends.
34. [x] **Ziggy and TT clicks.** `CatPicture` receives an `isTummyTime` prop: when TT starts, it fades to `ziggy-tummy.jpg` and pauses the rotation.
    *Test:* during TT, Ziggy's tummy stays on screen for the full 30 s and each click adds pets per click × the TT multiplier; auto-petter income is unchanged; after TT the rotation resumes.
35. [x] **Zoom into Ziggy's belly.** During TT, `CatPicture` slowly zooms in on Ziggy's belly over the 30 s. Only the picture inside the frame zooms: the frame keeps its size and shape, and the zoomed picture never spills outside it. Ask the user where the belly is in `ziggy-tummy.jpg` to set the zoom's focal point. After TT, the next cat shows at normal size.
    *Test:* during TT the picture zooms in smoothly and steadily toward the belly, without jumps; the frame stays exactly the same size; clicks still add pets during the zoom; after TT the rotation resumes unzoomed.
36. [x] **TT is not saved.** *Test:* refresh during TT: the page loads without TT active and with no TT button.

## Phase 6: Floating words

37. [x] **`FloatingWords.vue`.** Every 5–10 seconds (random), shows a random phrase from the list in `CLAUDE.md` at a random spot in the left column, never over the pets counter, fading in and out with a soft glow. Timers cleared in `onUnmounted`.
    *Test:* over one minute, 6–12 phrases appear at different spots, none overlapping the counter or the right column.
38. [x] **Floating words during TT.** `FloatingWords` receives an `isTummyTime` prop: when TT starts, the current phrase disappears immediately, and no new ones appear until TT ends.
    *Test:* start TT while a phrase is visible: it vanishes at once; no phrases appear during the 30 s; they return after TT ends.
39. [x] **Drifting words.** While a phrase is visible, it slowly drifts across the screen in a random direction (a new direction for each phrase). It stays inside the left column and never drifts over the pets counter.
    *Test:* over one minute, every phrase moves smoothly and slowly, in different directions; none leaves the left column or passes over the counter.

## Phase 7: Final check

40. [x] **Remove leftovers.** Remove any temporary buttons, test values, temporary starting states and placeholder headings.
    *Test:* searching `resources/js` for "temporary" and "placeholder" finds nothing; the TT chance is 1/1200; a fresh game starts at 0 pets with nothing owned; and no component's `<style scoped>` contains a hard-coded color instead of a CSS variable.
41. [x] **Final playthrough.** Play from a fresh save: pet, buy each upgrade type and several auto-petters, check all three tabs, delete all progress (both No and Yes), trigger TT (temporarily at chance 1/1, then reset), refresh, and corrupt the save.
    *Test:* every step behaves as described in `CLAUDE.md`, there are no console errors, and `npm run build` succeeds.

## Phase 8: Changes after the playthrough

42. [x] **TT button stays 16 seconds.** (Found in task 41: 3–6 s is too short to catch a button that only appears about once every 20 minutes.) Replace the random 3–6 s with a fixed 16 s: one constant `TT_BUTTON_SECONDS` in `gameData.ts` instead of the min/max pair, used by `useGameState`.
    *Test:* temporarily set the chance to 1/1: an ignored button stays on screen for 16 s every time, then disappears; clicking it within those 16 s still starts TT. Set the chance back to 1/1200 afterwards.
