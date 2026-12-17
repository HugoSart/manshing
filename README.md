# Manshing

![MANSHING: The Revenge. A fed-up mint-green fish reels in a beachgoer with a vinyl record as bait.](project/art/release/cover.png)

[Play now on the browser!](https://hugosart.github.io/manshing/)

## Run locally

From the repository root, serve the game and its committed art with Python 3.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Use `python3` in place of `py` on systems without the Windows launcher. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in a browser with sound enabled. After escaping, choose **OK**, then **Play** to start a fresh round.

## Touch walkthrough

Try the route in a 390 × 844 portrait viewport and an 844 × 390 landscape viewport. The 480 × 270 scene fits proportionally inside the visible area after allowing for safe-area insets and display controls. In landscape on touch devices and in fullscreen, the scene can scale up by a fractional amount to use the available space. Tap the visible center and a point just outside each button to check the scaled hit regions. The space around the scene has no gameplay targets.

1. Tap **Play**. Tap open water just beside the submerged bank and watch the fish reach the nearest swim point and stop. Tap inside the bank and at or below the seabed while idle, while swimming, and while approaching the counter. The fish stays idle or finishes the pending action. Tap another point in open water to change course. Casting is locked at the start.
2. Tap the counter or its yellow marker. Use **Reveal** to finish typing an entry and **Continue** to advance. Use **Close** midway through a page, wait in play, then tap the counter again to resume. Taps outside the panel's controls leave the scene paused.
3. After the sixth entry, tap **Continue** on the Manshing Line reward and again on the separate Hamburguer reward. Casting unlocks after the second confirmation.
4. Tap the road surface at its seam with the sand and confirm the line stays idle. Tap low in the sky over the road, then tap higher at the same horizontal position after the line retracts. Watch the bait reach each aim height, fall onto the road, and retract without a tug. Tap the exposed sand just across the seam or the sky above it to land the bait on sand. Tap the **Tap to reel** prompt or its yellow marker once during the 1.25-second window. Reel when the moving white tick crosses the fixed amber band to earn a critical bonus. Check that the tick and band are distinct in portrait and landscape. Open water still sends the fish swimming during the tug.
5. Wait for a catch to settle, then tap the human to approach and grab it. Tap empty water and confirm the catch stays in tow and a bobbing **$** appears above the bay. Tap the bay or **$** from either side to tow the human into the bay and sell it automatically. The bay gets priority where it overlaps the counter target, and a tap on the counter itself still opens the shop.
6. Tap the counter to open the catalog. Try the **Bought** and **Need N** rows, then use **Close** to return to play. Repeat catches and sales until you can buy the **Balloon** for 500 pearls. You can buy the **Sneaker** for 75 and the **Brolex Watch** for 150 along the way to catch higher tiers. Critical catches double the listed tier payout.
7. Tap **Buy** on the Balloon row and watch the ascent. Tap **OK** on the victory panel, then **Play**. Verify zero pearls, locked casting, the yellow counter marker, and one Tier 1 walker in the fresh round.

## Verify a full round with mouse and keyboard

Set browser zoom to 100%. Resize the window and check the same layout and logical hit regions at each scale. These measurements refer to the area available to the scene after reserving space for the display controls.

| Available scene area | Displayed scene |
| --- | --- |
| 900 × 500 | Centered 480 × 270 at 1× |
| 960 × 540 | 960 × 540 at 2× |
| 400 × 240 | Centered 400 × 225 below native |

At each size, check that the sun, clouds, distant ship, mountains, coconut tree, and chairs stay at the same scene coordinates wherever visible. Compare the main menu, playfield, shopkeeper dialogue, both starter rewards, shop catalog, balloon ascent, and victory screen. The shop scrim dims the scenery behind the dialogue, rewards, and catalog. Check that the panels and their text remain readable.

1. Check the control legend and focus border on **Play**. Click just outside the button, then activate it by click or focused Enter or Space. Start a stopwatch on activation. A floating yellow exclamation mark points to the shop, and one Tier 1 walker is present. Move over valid sand and click to verify casting is locked. The HUD, objective and aim preview stay hidden. Bars ignore clicks.
2. Swim to the counter and press Q. Check that the shopkeeper's six entries type out with sound. Close with Q while a page is typing, then reopen and check that the same page resumes. Enter completes a partial page and a fresh Enter advances a complete page. Hold Enter to check that it advances only once. Try swimming and clicking during the conversation. Check the longest page and Enter prompt for legibility.
3. Advance past the final entry to see the centered, animated **Manshing Line**. Press Enter again to open the separate **Hamburguer** reveal and check that its animation starts over. Keep holding the Enter press that opened each reveal, then try Q and click outside **Continue**. Each reveal waits for a fresh Enter or **Continue** click, and the HUD and objective stay hidden. Confirm the Hamburguer with another fresh Enter. The marker disappears and casting unlocks with Hamburguer. Check that **Objective: Go to the clouds** and **Buy the Balloon** sit immediately below the bottom-left HUD, which shows zero pearls and the line and bait icons. Check both reveals and this layout at each viewport above.
4. At the road and sand seam, check that the road has a slashed reticle and a click leaves the line idle. The sand and the sky above both surfaces show an open reticle. Cast toward two sky points above the road at the same horizontal position and different heights. Check that each cast reaches its selected height and retracts after landing on the road. Cast onto exposed sand or aim at the sky above it near a Tier 1 walker. Lead the moving target because the bait rests for two seconds at its landing point before selecting the nearest compatible walker. On the ping and **Click to reel** prompt, follow the white tick as it moves left across the track. At each display size, check that the stationary amber band is distinct and changes position on the next tug. A fresh click while the tick is in the band plays the critical chime and shows a brief animated **Critical Catch** popup. A click elsewhere in the 1.25-second window lands an ordinary catch. Let the window run out to see **Too late**. Once a catch settles, swim within reach and use E to grab it. Use WASD to tow the human into the bay below the bobbing **$**. The sale happens when the human enters, paying 4 for a normal Tier 1 catch or 8 for a critical one. Swim through again to check that the balance stays the same. Use E outside the bay to drop a catch and verify that the **$** disappears.
5. Press Q near the counter again. The catalog opens directly with Hamburguer, Sneaker, and Brolex Watch under **Baits**, and Balloon under **Transport**. Hamburguer shows a check mark and **Bought**. Check the balance at the bottom left. To check the pause, cast from near the counter and press Q during the tug. Wait more than 1.25 seconds, click outside the panel, and try to swim and grab. Close with Q and check that the amber band and timer tick retain their positions on the resume frame. Reel with a fresh gameplay click.
6. Buy the Sneaker for 75 pearls after 19 ordinary Tier 1 sales, leaving one pearl. Sell 19 ordinary Tier 2 catches and buy the Brolex Watch for 150, leaving three pearls. In a separate round, sell 38 ordinary Tier 1 catches to buy the watch first, leaving two pearls. When Tier 3 has no available walker, the next arrival with a free slot should be Tier 3. Then sell five ordinary Tier 3 catches and buy the Sneaker, leaving seven pearls and keeping the watch equipped. After each purchase, check that all rows stay visible and the panel stays open. Click **Bought** again and just outside each action to confirm the balance holds. A paused cast still uses its original bait and target eligibility. A fresh cast uses the highest owned bait.
7. Check that the catalog always shows the full prices and that unaffordable actions show the exact **Need N** shortfall. At balances of 74, 149, and 499, the corresponding unowned items show **Need 1**. At 75, 150, and 500 they show **Buy**. With three pearls after buying both baits, 32 ordinary Tier 3 sales bring the balance to 515. To buy the Balloon directly, sell 125 ordinary Tier 1 catches for exactly 500 pearls. Buy the Balloon and check the 500-pearl deduction, cleared objective, and immediate ascent with squeak, wobble, underwater bubbles, and tail flop. The world pauses until the victory panel appears about three seconds later.
8. Stop the stopwatch when the seagull victory message appears after the fish and balloon leave the frame. Record the route, elapsed time, sales by tier, and missed casts. At all three sizes, check that all three lines fit inside the victory panel and that the focused canvas button has the full message followed by **OK** as its accessible name. Check the focus border. Activate **OK** by click or focused Enter or Space and confirm it returns to the main menu. Choose **Play** again. The fresh round starts with zero pearls, one Tier 1 walker, locked casting, the shop marker, and a hidden HUD and objective. Complete both starter reveals and reopen the catalog to confirm Hamburguer is the only **Bought** row. At all three sizes, check the full catalog, bottom-left balance, HUD, and button and focus behavior.

Run the runtime suite with `node --test --test-isolation=none game/round.test.mjs`.

## Display verification

Use **Fullscreen** from the main menu or during a round. **Exit Fullscreen** is also reachable from the pause menu and shop. Tab to the display button and activate it with Enter or Space, or press Esc to exit fullscreen. On iPhone Safari tabs where fullscreen is unavailable, the game shows the **Hide Toolbar** path in Safari’s Page Menu.

| Browser and device | Coverage |
| --- | --- |
| Chrome 159.0.8154.59, Windows | Mouse and keyboard play, 1× and 2× windowed scaling, one fullscreen toggle per Enter or Space press including repeats, Tab navigation, Esc through browser automation, and preserved round and panels. With the display button focused, WASD moved the fish, Q opened and closed the shopkeeper panel, and E reached the gameplay handler before and after keyboard toggles. Also checked an external fullscreen exit and a rejected request. |
| Chrome 124.0.6367.219, Android 15 Medium Phone emulator (API 35, `sdk_gphone64_x86_64`) | Entered native fullscreen, locked to landscape, started a round by touch, and opened the shopkeeper dialogue. Android’s system Back gesture exited fullscreen and returned to portrait with the dialogue intact. Its Close touch target returned to the same round. Also checked repeated transitions over pause and shop. |
| Chrome 159 with iPhone viewport simulation | Unsupported fullscreen, localized toolbar and rotate guidance, portrait touch play, rotation, and simulated toolbar changes with safe insets and viewport offsets. |

No physical iPhone, iPad, or Android device was connected. On a real iPhone with Safari, rotate to landscape and check the HUD and touch targets against the safe areas with the toolbar visible, hidden, and restored. Record the iPhone model, iOS version, Safari version, and result for each toolbar state. A physical Android Chrome or iPad Safari device is needed to repeat native fullscreen and system exit on hardware. The Windows hardware Esc check also remains pending. The automated Windows session delivered Esc to the browser page but could not give the test window OS foreground focus.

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

The suite covers viewport mapping, touch movement and cue targeting, the casting lock, dialogue and rewards, shop purchases, escape and fresh-round reset, and citizen arrivals and art. Reel checks cover controlled band extremes, consecutive tugs, citizen tier with higher-tier bait, shop pause and resume, band boundaries, the 1.25-second timeout, and one-time payouts for ordinary and critical catches.

## Release artwork

- [Cover](project/art/release/cover.png)
- [Beachgoer takes the bait](project/art/release/beachgoer-takes-bait.png)
- [Underwater shop pays out pearls](project/art/release/underwater-pearl-payout.png)
