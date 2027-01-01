# Frostline Curling

[![make.fun bounty](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![Rank](https://make.fun/badge/best-curling-game-20261228-2125/yyx-zhou/frostline-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![Reward](https://make.fun/badge/best-curling-game-20261228-2125/yyx-zhou/frostline-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

A four-end tactical curling match under the northern lights. Play the Owls against a friend at the same keyboard, or lead the Foxes against a skip that tests draws, guards and hits on the actual ice model.

## Play locally

Run `node serve.ts` with Node 22.18 or newer and open http://localhost:8080 in desktop Chrome. All game assets live under game/. No install or external requests are needed.

- Call a guard, draw or hit with 1, 2 or 3. Choose a handle with Q or E and tune spin with [ or ].
- Click or drag on the sheet to line up a shot. Adjust with arrows, or hold Shift for fine control. The mouse wheel and weight bar set distance.
- Release with Space. Press again and hold to sweep, or hold the mouse button on the ice. Sweep early to carry further or late to straighten the finish. F speeds up play. R replays the last shot. Esc opens match options. H opens the field guide. M toggles audio.
- Each team throws five stones. Only rocks touching the house and closer than the other team's nearest stone score. The trailing edge must cross the hog line unless the stone hits another rock. For the first three deliveries, removing an opposing free guard restores the board.
- The hammer throws last. A scoring team gives it up. A blank end keeps it. Tied after four ends? Play an extra end until someone leads.

## Hand in

Use a fresh output directory in MAKEFUN_OUTPUT_DIR and run `node main.ts`. The default destination is /output. The unmodified make.fun kit library creates dossier.json from the copied game and browser captures.

Original Canvas artwork, physics and Web Audio effects. Instrumental loop created with OpenAI Sound for this game. MIT license. Official dossier builder copyright make.fun.

## Verify

Run `node --test tests/curling.test.mjs` to exercise the sheet physics and scoring. Build twice into separate empty directories and run `node verify.ts out-a out-b` with those two directory names to compare every file and the reconstructed dossier.

![Foxes sweeping the hammer during the third end](screenshots/01-sweeping.jpg)
