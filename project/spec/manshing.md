# Manshing

## Game pitch

Manshing flips fishing around. You play a fish at the edge of a beach, cast irresistible junk onto the sand, and reel the humans who take the bait into the sea. Haul your catches to an underwater shop, trade them for pearls, and buy a balloon to escape into the sky.

Build a single-player, 2D pixel-art browser game in one day. The whole round takes place on a fixed side-view screen. Target desktop keyboard and mouse, with a first-run goal of roughly four to six minutes. The joke is how seriously everyone takes the reverse-fishing economy, from the beachgoers chasing status symbols to the shopkeeper ringing up a cartwheeling customer.

## Screen layout and controls

- Far left above water: a short road and parking area. Motorcycles and cars stop there. Helicopters arrive above it, lower briefly, and drop off a passenger at the same entrance.
- Upper left: a walkable stretch of beach between the parking area and the shoreline. Only the sand accepts casts.
- Right and lower half: one connected swimming area with a continuous, reachable ocean floor. Keep the catch landing area near the middle and the shop at the bottom right. The shop has an open drop bay with a visibly marked floor.
- Top right: pearl balance, equipped bait icon and tier, and current contextual prompt. The main menu has a Play button and a short control legend.

| Input | Action |
| --- | --- |
| WASD or arrow keys | Swim in eight directions. The fish stays underwater until the balloon sequence. |
| Mouse | Aim at the sand. Show a reticle and a short cast preview over valid ground. |
| Left click | Cast at a valid target when idle. Click again during the tug prompt to reel in. |
| E | Grab the nearest settled catch in reach or drop the one you are carrying. Show the relevant prompt. |
| Q | Open or close the shop panel while within the counter's interaction zone. Click the purchase button in the panel. |

## Cast and catch

1. The fish casts one reusable bait on a line to the mouse target. Allow only one active line. While the fish carries a human, casting is unavailable.
2. After the bait has rested for **2 seconds**, pick the closest available beachgoer by horizontal distance from the bait. Choose once and resolve ties by arrival order. Parking arrivals and departing citizens are unavailable. If nobody is available, retract the bait and return to idle.
3. The chosen beachgoer walks to the bait, reaches for it, and opens a **1.25-second** reel window. Show a bobbing exclamation mark, a shrinking timer, a taut line, and the prompt **Click to reel**. The player can continue to swim during the cast. Early clicks leave the cast active.
4. A fresh click in the window succeeds when bait tier is at least the human's tier. A higher-tier human always slips away from a lower-tier bait, even on a perfectly timed click. Show the required tier in that case. An expired window shows **Too late**. Both failures return the human to wandering and the bait to idle without a charge or reward.
5. On success, the fish snaps the line back. Apply an upward and seaward impulse to send the human into a spinning arc over the shoreline. Gravity brings them down, water entry adds drag and a splash, and the ocean floor stops the fall with a small bounce before settling. Tune the launch to land in the reachable middle of the seafloor. Reset the line so the player can cast again while a previous catch is on the floor.
6. A settled human stays on the bottom until collected and remains available after the player leaves the area. Show a grab prompt in reach. Carry one at a time, with the catch trailing the fish and temporarily outside world collisions. Dropping away from the shop puts the catch back into the fall-and-settle state.
7. Drop the catch through the shop bay. Credit pearls only when a player-released catch touches the shop floor inside the bay. Consume that catch in the same update, then show a pearl pop and payout. Passing through the bay while carrying a catch leaves it with the fish.

Keep launch and sale rules separate so physics cannot award a sale during the initial reel. Use explicit bait and citizen states. An active bait owns one target through the approach and reel window. A sold catch is removed from pickup queries and physics immediately.

## Citizens, bait, and shop

Use pearls as the single spendable currency. The dollars visible in the briefcase are part of the bait art.

| Tier | Citizen and arrival | Minimum bait | Payout | Initial spawn weight |
| --- | --- | --- | ---: | ---: |
| 1 | Poor beachgoer, motorcycle, bikini or swim shorts | '90s vinyl record with a bright sleeve | 4 pearls (1×) | 55% |
| 2 | Middle-class beachgoer, car, beachwear and oversized designer sunglasses | Expensive athletic sneaker with an original design | 8 pearls (2×) | 30% |
| 3 | Rich beachgoer, helicopter, beachwear with a large watch and flashy accessories | Half-open briefcase stuffed with dollar bills | 16 pearls (4×) | 15% |

- Start the round with zero pearls and the vinyl record equipped. Spawn one Tier 1 walker at the beginning so the first cast has a target.
- Roll one arrival every **3 seconds** while below a cap of **6** active land citizens. Arriving, wandering, approaching, tugging, and departing citizens count against the cap. Free a slot when a citizen is launched or leaves via the entrance. Vehicles are brief arrival animations. Give wanderers about **18 seconds** after stepping onto the sand, then let them head back to the entrance and leave. Suspend that countdown during bait approach and tug. Vary body shapes, faces, and skin tones across tiers so the vehicles and accessories carry the visual joke.
- Once a new bait is equipped, schedule its tier as the next arrival if that tier has no available walker. Afterward, if the equipped tier is absent for three eligible spawn rolls, make the next eligible spawn that tier. Keep the remaining arrivals weighted and mixed so aiming close to the intended target matters.
- At the counter, offer the sneaker for **12 pearls**, then the briefcase for **24 pearls**. Upgrade purchases require the previous tier, deduct pearls once, and immediately equip the new bait for the next cast. Any live cast retains the tier it was launched with. Keep the upgrade button disabled with its price visible if the player is short. While the panel is open, pause the playfield and route clicks to the panel. Resume on close.
- The balloon is always listed at **100 pearls** and becomes purchasable when the player holds that balance. Sales add to the balance and upgrades spend from it. The opening progression can be three Tier 1 sales to buy the sneaker, then three Tier 2 sales to buy the briefcase. Use this route to playtest prices, aiming, and spawn pacing.

## Ending and restart

Buying the balloon deducts 100 pearls and closes the panel. The fish immediately equips it, drifts upward through the waterline, and floats through the sky until the whole sprite leaves the screen. Use about **3 seconds** of ascent, with a rising bubble trail below water and a floppy tail above it. Lock play inputs and pause catches and arrivals during the sequence. Show a win screen with **OK** after the fish disappears. OK returns to the main menu. Play starts a fresh round with the record, zero pearls, and a clean set of actors, timers, and effects.

## Pixel-art handoff

Start with a **480 × 270** logical canvas and a 16:9 view. Scale crisply with nearest-neighbor rendering and preserve the entire scene on smaller windows. Use bright sand and sky, a strong waterline, deep teal water, and a warm shop window. Outfit and bait silhouettes need to read at play size. Build the underwater shop around an original fish proprietor and a nautical storefront, with a visible counter, a pearl sign, and a clear drop bay.

| Asset group | Minimum production set | Animation beat |
| --- | --- | --- |
| Player fish and shopkeeper | Fish swim loop and tug pose, shopkeeper idle and register pose | Fish squashes on the pull. Shopkeeper stamps the sale with bored efficiency. |
| Beachgoers | One shared walk cycle with bikini and shorts variants, reach and surprised poses, accessory overlays | A greedy double take, arms flailing on the arc, then a dazed blink on the floor. |
| Arrivals | Motorcycle, car, helicopter with two rotor states | Passenger steps out in a reusable animation. Helicopter descends and lifts away. |
| Bait and shop | Vinyl record, sneaker, dollar briefcase, pearl, balloon, register, counter, drop bay | Record spins, sneaker lands sole-first, briefcase flashes cash, pearl payout pops above the floor. |
| Scene and effects | Road, parking marker, sand, shoreline, water, seabed, reticle, bubbles, splash | One strong splash and a tiny floor bounce sell the catch. Use simple rotation and position offsets for the arc and ascent. |

Use a shared beachgoer sprite rig and overlay the tier accessories. Keep the catches wide-eyed and comically intact. Provide transparent sprite exports with consistent pivots. Pin the line to the fish's mouth, walkers to their feet, and carry the catch from a consistent grip point. If time permits, add short effects for cast, tug, splash, sale, and balloon lift.

## One-day production plan

Use a static HTML/CSS/JavaScript build with Canvas 2D as the suggested implementation. Keep simulation time and world coordinates independent of display scaling, translate pointer coordinates into the logical canvas, and keep tuning values together. Use simple velocity and gravity for the flight and fall. AABB rectangles are sufficient for the floor, drop bay, and shop proximity.

| Time | Developer | Artist |
| --- | --- | --- |
| Hours 0–2 | Block out the fixed screen, swim controls, aim, land walkers, bait target, and timing window. | Block out the scene and confirm sprite scale, waterline, and shop footprint. |
| Hours 2–4 | Complete the Tier 1 loop with launch, splash, settled pickup, carrying, dropping, sale, and pearl feedback. | Export player, base beachgoer poses, record, storefront, and splash. |
| Hours 4–6 | Add tier arrivals, upgrades, shop UI, balloon ascent, menu, and reset. | Export vehicles, tier overlays, sneaker, briefcase, shopkeeper, and balloon. |
| Hours 6–8 | Run full playthroughs, tune approach and reward pacing, verify browser input and resizing, and package the web build. | Check readability in the browser and polish the tug, splash, and victory beats. |

Protect the complete catch-to-balloon loop if time gets tight. Use static vehicles that slide into view, reuse poses between tiers, and cut optional audio and background motion first.

## Acceptance checks

- From Play, swim underwater, aim on the sand, and cast. Confirm clicks over water, the road, and the shop UI cannot cast.
- Put two tiers on the beach. Cast between them and verify the closest available one commits after the delay. Check an empty beach, an early click, a timeout, and a correctly timed click.
- Try the record against both higher tiers. Confirm the reeling attempt fails cleanly and prompts for the required tier. Verify stronger bait still catches lower tiers and each successful sale pays 4, 8, or 16 pearls according to the human's tier.
- Land multiple catches, swim away, and return. Verify each remains reachable, the fish carries one at a time, and a drop outside the shop remains retrievable. Verify credit and removal happen once on a valid shop-floor impact.
- Verify arrivals share the cap, every vehicle uses the left-side arrival area, and both upgrade tiers appear in a normal playthrough. Check upgrade purchase with insufficient funds, exact funds, and rapid repeat clicks.
- With fewer than 100 pearls, verify the balloon button stays disabled. At exactly 100, buy it, watch the fish clear the top of the screen, select OK, and start a clean round.
- Play through in desktop Chrome and Firefox. Resize mid-round and verify the reticle still aligns with the cast and the whole scene stays visible.
