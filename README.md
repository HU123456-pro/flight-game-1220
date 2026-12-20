# Kestrel Post

Pilot a single-engine mail plane through an alpine valley. Open
`game/index.html` in desktop Chrome. All art and sound run locally.

Choose a flight with 1, 2 or 3 and press Enter. You can also click a route
and then click Launch.

| Input | Action |
| --- | --- |
| W / S or up / down | Climb / descend |
| A / D or left / right | Bank into a turn |
| Drag | Steer and pitch together |
| Shift / Ctrl, + / − or mouse wheel | Raise / lower power |
| Space | Release cargo or apply wheel brakes |
| P / R / Esc | Pause, restart or return to dispatch |
| M | Toggle engine sound |

## Route briefing

The radar points north. Follow the gold marker and use the white markers
to plan your next turn. Scroll up for more thrust or down to conserve fuel.
Fuel use rises with the square of the throttle setting. Your final score
includes a bonus for fuel and hull remaining. Switching tabs pauses a flight.

**Ring Run** rewards accuracy through six gates. Level the wings before
you reach your intended heading. Clipping a rim costs 35 hull points.

**Cargo Drop** has three delivery zones. Stay below 150 m and wait for
the release cue. The plane carries its speed into each drop, so a fast
approach means releasing earlier.

**Storm Landing** starts on final in gusty weather. The runway starts
100 m before the waypoint. Cross the threshold at 35–40 m/s, level out
and hold Space after touchdown. A sink rate over 3 m/s damages the gear.
Above 9 m/s the gear collapses.

## Packaging

Run `python3 capture.py` with Pillow and Playwright Chromium installed to
refresh the four stills. Run `MAKEFUN_OUTPUT_DIR=/tmp/flightout2 node main.ts`
with Node 24 to copy the game and images and generate the dossier.

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/HU123456-pro/flight-game-1220/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/HU123456-pro/flight-game-1220/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
