# Manshing

![MANSHING: The Revenge. A fed-up mint-green fish reels in a beachgoer with a vinyl record as bait.](project/art/release/cover.png)

[Play now on the browser!](https://hugosart.github.io/manshing/)

## Run locally

From the repository root, serve the game and its committed art with Python 3.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Use `python3` in place of `py` on systems without the Windows launcher. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in a desktop browser with sound enabled. After escaping, choose **OK**, then **Play** to start a fresh round.

## Verify a full round

Set browser zoom to 100%. Use these viewport sizes to check the same layout and logical hit regions at each scale.

| Viewport | Displayed scene |
| --- | --- |
| 900 × 500 | Centered 480 × 270 at 1× |
| 960 × 540 | 960 × 540 at 2× |
| 400 × 240 | Centered 400 × 225 below native |

1. Check the control legend and focus border on **Play**. Click just outside the button, then activate it by click or focused Enter or Space. Start a stopwatch on activation. A floating yellow exclamation mark points to the shop, and one Tier 1 walker is present. Move over valid sand and click to verify casting is locked. The HUD, objective and aim preview stay hidden. Bars ignore clicks.
2. Swim to the counter and press Q. Check that the shopkeeper's six entries type out with sound. Close with Q while a page is typing, then reopen and check that the same page resumes. Enter completes a partial page and a fresh Enter advances a complete page. Hold Enter to check that it advances only once. Try swimming and clicking during the conversation. Check the longest page and Enter prompt for legibility.
3. Advance past the final entry to see the centered, animated **Manshing Line**. Press Enter again to open the separate **Hamburguer** reveal and check that its animation starts over. Keep holding the Enter press that opened each reveal, then try Q and click both the panel and sand. Each reveal waits for a fresh Enter, and the HUD and objective stay hidden. Confirm the Hamburguer with another fresh Enter. The marker disappears and casting unlocks with Hamburguer. Check that **Objective: Go to the clouds** and **Buy the Balloon** sit immediately above the bottom-left HUD, which shows zero pearls and the line and bait icons. Check both reveals and this layout at each viewport above.
4. Use a fresh click on the exposed sand to cast near a Tier 1 walker. Lead the moving target because the bait rests for two seconds before selecting the nearest compatible walker. On the ping and **Click to reel** prompt, click again within the timer. Once the catch settles, swim within reach, use E to grab it, tow it over the amber floor stripe, and use E to drop it. The bay prompt shows **Sell human for $X**. A normal Tier 1 sale pays 4 on impact. A reel in the first 0.30 gameplay seconds plays the critical chime, shows a brief animated **Critical Catch** popup, and raises the quote and payout to 8.
5. Press Q near the counter again and check that the purchase panel opens directly. The updated pearl balance should stay legible at bottom left beside the centered panel. To check the pause, cast from near the counter and press Q during the tug. Wait more than 1.25 seconds, click the playfield outside the panel, and try to swim and grab. Close with Q. The timer should retain its remaining time, and the cast should only reel on a fresh gameplay click.
6. For the upgrade route, sell 19 ordinary Tier 1 catches at four pearls each and buy the Sneaker for 75, leaving one pearl. Target car passengers and sell 19 ordinary Tier 2 catches at eight pearls each. Buy the Brolex Watch for 150, leaving three pearls. Before reaching each threshold, check the full price and disabled **Need N** action. At 149 pearls, the watch shows **Need 1**. Click just outside each button before clicking inside. After each purchase, check that the panel stays open and the equipped bait shows the new name and icon. With the Brolex Watch equipped, check for **All bait unlocked**. A cast paused during a purchase still uses its original bait, and the next cast uses the newly equipped bait. Check that each bait remains attached in flight and rests on the sand.
7. From those three pearls, sell 32 ordinary Tier 3 catches at 16 pearls each to reach 515. For the direct-saving route, skip both upgrades and sell 125 ordinary Tier 1 catches for exactly 500 pearls. Buy the Balloon once. Check that the objective clears, the shop deducts 500 pearls, and the ascent plays with a squeak and wobble, underwater bubbles, tail flop above water, fixed camera, and suspended world and input. The victory panel appears after the whole assembly clears the screen, roughly three seconds after purchase.
8. Stop the stopwatch at **You escaped!**. Record the route, elapsed time, sales by tier, and missed casts. Check the focus border and click or use Enter or Space on **OK**. The next **Play** starts with zero pearls, one Tier 1 walker, and fresh inputs, actors, effects, and timers. Check that casting is locked, the HUD and objective are hidden, and the marker and introduction have returned. Advance through both reveals again and confirm that only the second confirmation unlocks play. At all three sizes, repeat the focus checks and verify that the HUD shows bait as an icon and full bait names fit in the purchase panel.

## Timing against the four-to-six-minute target

The measurements below were taken with earlier shop prices and the original bait art.

### First-round browser play using visible cues

A fresh 1× round in Edge took **1:50** from clicking **Play** to the first screenshot showing **You escaped!**, **2:10 below** the four-minute lower bound. The run used the normal HTTP page and random arrivals. Browser automation chose casts from visible walkers, reeled on the rendered tug cue, and used the visible grab and drop prompts and pearl balance to sell catches and shop. It read screenshots and sent mouse and keyboard input, with no game-state inspection or added pacing delays. The wall-clock time includes shopping and ascent.

The route bought the Sneaker for 12, the Briefcase for 24, and the Balloon for 100. It sold five Tier 1, seven Tier 2, and four Tier 3 catches, with no missed casts. This is a single visual-only browser run.

### Seeded simulation

The seeded simulation on the combined shop and PR #8 arrivals code earned pearls through casts, swimming and sales at runtime speeds, with a 0.38-second reel reaction and brief action pauses. The times below include shop pauses and the ascent.

| Simulation route | Play to victory | Sales and misses | Design target |
| --- | --- | --- | --- |
| Buy both upgrades, then the balloon | 2:30 | Five sales of each tier, no missed casts | 1:30 below the lower bound |
| Keep the Record and save directly | 4:39 | 25 Tier 1 sales, nine missed casts | Within target |

### Instrumented browser benchmarks

These Edge trials started a fresh round through the normal HTTP entry point with the game's normal random arrivals. The script sent mouse and keyboard events, observed internal game state to time reactions, and earned every pearl through catch sales. The elapsed wall time runs from Play activation to the victory panel, including the shop and roughly 3.05 seconds of ascent.

| Browser route | Play to victory | Sales and misses | Design target |
| --- | --- | --- | --- |
| First round at 1×, both upgrades then balloon | 2:17 | Seven Tier 1, four Tier 2, five Tier 3, no missed casts | 1:43 below the lower bound |
| First round at 2×, Record only | 3:41 | 25 Tier 1 sales, two missed casts | 0:19 below the lower bound |

## Runtime checks

Run with Node.js 24 from the repository root.

```powershell
node --test --test-isolation=none game/round.test.mjs
git diff --check
```

The suite covers viewport mapping, the casting lock, six-entry dialogue progression and resume, both starter reward confirmations and animation resets, direct purchase-panel visits, casting and sales, shop pause and exact thresholds, escape and fresh-round reset, and arrival tiers, citizen art identity, and payouts.

## Release artwork

- [Cover](project/art/release/cover.png)
- [Beachgoer takes the bait](project/art/release/beachgoer-takes-bait.png)
- [Underwater shop pays out pearls](project/art/release/underwater-pearl-payout.png)
