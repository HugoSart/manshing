# Manshing

## Game pitch

Manshing flips fishing around. You play a fish at the edge of a beach, cast irresistible junk onto the sand, and reel the humans who take the bait into the sea. Haul your catches to an underwater shop, trade them for pearls, and buy a balloon to escape into the sky.

Manshing is a single-player, 2D pixel-art browser game played on a fixed side-view screen with touch or a mouse and keyboard. A first round should take roughly four to six minutes. The joke is how seriously everyone takes the reverse-fishing economy, from the beachgoers chasing status symbols to the shopkeeper ringing up a cartwheeling customer.

## Round flow

The fish starts with casting locked. A floating yellow exclamation mark guides the player to the underwater shop. Tap the counter or press Q near it, then advance through six entries with **Reveal** and **Continue** or Enter. The final entry leads to the centered Manshing Line reveal. Confirm it to open the centered Hamburguer reveal from the start of its animation. Confirm the Hamburguer to equip the starter bait, unlock casting, remove the shop marker, and activate the HUD and **Go to the clouds** objective with the task **Buy the Balloon**.

Catching and selling the first human teaches the full loop. As more beachgoers arrive, the player reads their accessories, aims near the one they want, and decides whether to make another catch or carry one to the shop. After the introduction, interacting with the counter opens the purchase panel directly. The player can buy either higher-tier bait for better payouts or save for the 500-pearl balloon.

The player swims freely between the casting area, the seafloor, and the shop. A missed cast costs time. Pearls and catches already on the seabed stay available, and the round continues until the player buys the balloon.

## Screen layout and controls

- Far left above water: a short road and parking area. Motorcycles and cars stop there. Helicopters arrive above it, lower briefly, and drop off a passenger at the same entrance.
- Upper left: a walkable stretch of beach between the parking area and the shoreline. Exposed sand and the sky above the beach and road accept casts.
- Right and lower half: one connected swimming area with a continuous, reachable ocean floor. Keep the catch landing area near the middle and the shop at the bottom right. The shop has an open drop bay with a visibly marked floor.
- The bottom-left HUD shows the pearl balance and icons for the Manshing Line and equipped bait. The active objective sits immediately below it during play. Both stay hidden until the second reward is confirmed. The live balance remains visible alongside the centered purchase panel. Contextual prompts appear near the fish, bait, or shop they refer to. The main menu has a Play button and a short control legend.

| Input | Action |
| --- | --- |
| WASD | Swim in eight directions. The fish stays underwater until the balloon sequence. |
| Mouse | Aim at exposed sand or the sky above the beach and road. Show a reticle and a short cast preview on valid aims. |
| Left click | Cast at a valid target when idle. Click again during the tug prompt to reel in. |
| E | Grab the nearest settled catch in reach or drop the one you are carrying. Show the relevant prompt. |
| Q | At the counter, open or close the introduction or purchase panel. Closing the introduction preserves the current entry and reveal progress. |
| Enter | Finish typing the current entry or advance a completed entry. Confirm each item reveal with a fresh press. Activate focused **Play** and **OK** with Enter or Space. |
| Tap empty water or inert scenery | Swim to the tapped point or the closest point within the swim area, then stop. |
| Tap empty submerged bank or seabed | Keep the fish idle or continue its current course or pending interaction. |
| Tap exposed sand, beachside sky, or the tug cue | Cast from the current mouth position or reel during the tug window. The visible timer prompt and yellow tug marker accept the reel tap. |
| Tap a settled human, the bay, the floor stripe, or the $ marker | Approach and grab the selected human. While towing, tap the bay, stripe, or $ to guide the human into the bay for an automatic sale. The sale target takes priority where it overlaps a shop target. |
| Tap the counter or shop marker | Approach and open the dialogue or catalog. |
| Tap a panel control | Activate **Play**, **Reveal**, **Continue**, **Close**, an enabled **Buy**, or victory **OK**. Each dialogue action and reward confirmation takes a separate tap. |

The newest actionable gameplay tap replaces any pending action. Changing screens or starting a fresh round clears it. Taps outside the canvas are ignored, and panel taps stay within the panel controls.

## Cast and catch

1. After confirming both starter rewards, a tap or click on exposed sand or the sky above the beach and road casts one reusable bait from the fish's mouth. Sky casts rise to the selected point before falling to the surface below. The road surface cannot start a cast, and bait that lands there retracts immediately. Allow only one active line. While the fish carries a human, casting is unavailable.
2. On sand impact, the bait rests at the landing point for **2 seconds**. Then pick the closest walker whose tier is at most the launch bait's tier, using horizontal distance from the bait. Choose once and resolve ties by arrival order. Parking arrivals and departing citizens are unavailable. If no compatible walker is available, retract the bait quietly and return to idle.
3. The chosen beachgoer walks to the bait, reaches for it, and opens a **1.25-second** reel window. Show a bobbing exclamation mark, a shrinking timer, a taut line, and the reel prompt. The player can continue to swim during the cast. Early clicks leave the cast active.
4. A fresh click or a tap on the visible tug cue in the window succeeds. At tug start, choose a random band inside the timer track at a different horizontal position from the previous tug in the round. Its width is **10, 7, or 4 interior pixels** for a poor, middle, or rich citizen, respectively. The hooked citizen sets the width regardless of bait tier. The band holds its position through a shop pause. A reel while the moving tick aligns with a painted band pixel is a critical catch with a brief animated **Critical Catch** popup, a celebratory chime, and double the normal sale payout. A reel elsewhere inside the 1.25-second gameplay window lands an ordinary catch. At expiration, show **Too late**, return the human to wandering, and retract the bait.
5. On success, the fish snaps the line back. Apply an upward and seaward impulse to send the human into a spinning arc over the shoreline. Gravity brings them down, water entry adds drag and a splash, and the ocean floor stops the fall with a small bounce before settling. Tune the launch to land in the reachable middle of the seafloor. Reset the line so the player can cast again while a previous catch is on the floor.

Higher-tier walkers continue their stroll past lower-tier bait. The selected walker's approach begins with a double take and a short beeline so the player can see who took interest before the reel prompt. A successful reel starts with an exaggerated slingshot snap that carries into the human's aerial tumble.

## Recover and sell a catch

- A human becomes collectible after settling on the seafloor. Settled catches linger indefinitely and stay where they landed while the fish swims away or collects another one. A dazed blink and a contextual **E · Grab** prompt distinguish a ready catch from a falling one.
- The fish can carry one human, who trails visibly behind it. When several catches are in range, the prompt highlights the nearest one. Pressing E while carrying releases the current catch. The fish can pick it up again after it settles.
- The 48 × 57 pixel sale rectangle sits immediately above the 2-pixel floor stripe. During active play, an opaque bobbing **$** marks the bay while towing. Tap the bay, stripe, or **$** to guide the tow into the rectangle from either side. A released catch can settle in the bay and be picked up again.
- When the trailing human's center enters the rectangle in tow, the shopkeeper rings up the sale, the catch disappears in a bubble pop, the payout floats up, and the pearl balance rises. Each catch earns one payout based on the citizen's tier. The critical bonus stays with the catch through landing, towing, and recovery.

## Citizens and bait

Use pearls as the single spendable currency.

| Tier | Citizen and arrival | Minimum bait | Payout | Initial spawn weight |
| --- | --- | --- | ---: | ---: |
| 1 | Poor beachgoer, motorcycle, bikini or swim shorts | Hamburguer with a toasted bun and dark patty | 4 pearls (1×) | 55% |
| 2 | Middle-class beachgoer, car, beachwear and oversized designer sunglasses | Expensive athletic sneaker with an original design | 8 pearls (2×) | 30% |
| 3 | Rich beachgoer, helicopter, beachwear with a large watch and flashy accessories | Brolex Watch with a gold bracelet and round dark dial | 16 pearls (4×) | 15% |

- Start the round with zero pearls and one Tier 1 walker. On confirmation of the Hamburguer reveal, grant and equip the bait so it appears as **Bought** on the first catalog visit.
- Roll one arrival every **6 gameplay seconds** while below a cap of **6** active land citizens. Arriving, wandering, approaching, tugging, and departing citizens count against the cap. Free a slot when a citizen is launched or leaves via the entrance. Vehicles are brief arrival animations. Give wanderers about **18 seconds** after stepping onto the sand, then let them head back to the entrance and leave. Suspend that countdown during bait approach and tug. Vary body shapes, faces, and skin tones across tiers so the vehicles and accessories carry the visual joke.
- Once a new bait is equipped, schedule its tier as the next arrival if that tier has no available walker. Afterward, if the equipped tier is absent for three eligible spawn rolls, make the next eligible spawn that tier. Keep the remaining arrivals weighted and mixed so aiming close to the intended target matters.
- Keep the Hamburguer, Sneaker (**75 pearls**), Brolex Watch (**150 pearls**), and Balloon (**500 pearls**) visible in the shop. Sell each unowned item independently and deduct its price once. Show owned items as inert **Bought** rows and show the exact shortfall beside the full price for unaffordable items. Bait purchases keep the panel open and equip the highest owned tier for the next cast. A live cast retains its original bait and target eligibility. Pause the playfield and route clicks to enabled purchase buttons while the panel is open. Resume on close.
- The balloon is always listed at **500 pearls** and becomes purchasable when the current balance reaches or exceeds that price. One route uses 19 ordinary Tier 1 sales to buy the Sneaker with one pearl left, then 19 ordinary Tier 2 sales to buy the Brolex Watch with three pearls left. From there, 32 ordinary Tier 3 sales bring the balance to 515 pearls. A successful rich catch pays as much as four Tier 1 sales, making the Brolex Watch valuable when a helicopter passenger is close enough to target.

## Ending and restart

Buying the balloon deducts 500 pearls, clears the objective, and closes the panel. The fish immediately equips it, drifts upward through the waterline, and floats through the sky until the whole sprite leaves the screen. Use about **3 seconds** of ascent, with a rising bubble trail below water and a floppy tail above it. Lock play inputs and pause catches and arrivals during the sequence. Show a win screen with **OK** after the fish disappears. OK returns to the main menu. Play starts a fresh round with zero pearls, empty catalog ownership, locked casting, the shop marker, both starter rewards pending, a hidden HUD, and a clean set of actors, timers, and effects.

## Visual design and animation

Use a wide, crisp pixel-art view with bright sand and sky, a strong waterline, deep teal water, and a warm shop window. Outfit and bait silhouettes need to read at play size. The underwater shop has an original fish proprietor, a nautical storefront, a visible counter, a pearl sign, and a clear drop bay.

| Feature | Visual cues | Animation beat |
| --- | --- | --- |
| Player fish and shopkeeper | Fish swim loop and tug pose, shopkeeper idle and register pose | Fish squashes on the pull. Shopkeeper stamps the sale with bored efficiency. |
| Beachgoers | One shared walk cycle with bikini and shorts variants, reach and surprised poses, accessory overlays | A greedy double take, arms flailing on the arc, then a dazed blink on the floor. |
| Arrivals | Motorcycle, car, helicopter with two rotor states | Passenger steps out in a reusable animation. Helicopter descends and lifts away. |
| Bait and shop | Hamburguer, Sneaker, Brolex Watch, pearl, balloon, register, counter, drop bay | Each bait stays attached to the line through the cast and settles on its ground contact. Pearl payout pops above the floor. |
| Scene and effects | Road, parking marker, sand, shoreline, water, seabed, reticle, bubbles, splash | One strong splash and a tiny floor bounce sell the catch. Use simple rotation and position offsets for the arc and ascent. |

Keep the catches wide-eyed and comically intact. Give the tug a sharp ping that coincides with the visual timer, the landing a splash, and the sale a short register chime. The balloon ascent starts with a squeak and a wobble before the fish rises out of frame.
