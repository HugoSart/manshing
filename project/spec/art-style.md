# Manshing art style guide

Use crisp, side-on pixel art with three large color masses. Pale sky and sunlit sand make the beach easy to aim at. Deep teal holds the swimming route and landing area together. A small amber-lit storefront draws the eye to the bottom right. The comedy comes from expressive beachgoers and a shopkeeper who treats each sale as routine.

The UI design spec should use this guide's canvas, type sizes, palette roles, and gameplay cue treatments. The art and animation inventory should use its sprite sizes, silhouettes, and motion cues. Gameplay rules and timing come from [the Manshing game spec](manshing.md).

## Canvas and pixel scale

- Use a fixed **480 × 270 logical pixel canvas (16:9)** with the whole scene visible. One source pixel equals one logical canvas pixel. The scene, actors, effects, and in-game UI share that grid.
- Fit the largest whole-number scale in the available display pixels and center the scene with bars as needed. At 2× the scene is 960 × 540. Use nearest-neighbor sampling for integer display scales and inside the logical canvas. Below native size, preserve the aspect ratio and let the browser filter the displayed canvas so thin font strokes survive downscaling. Use the visible canvas bounds to map mouse coordinates back to the logical grid.
- Keep world positions and motion continuous as needed, then snap sprite anchors and UI edges to whole logical pixels for drawing. Sample rotating sprites with nearest-neighbor filtering around a stable pivot, especially during the catch tumble.
- Sizes below describe visible bounds at rest, including outlines. Swinging fins, limbs, rotor states, and impact poses may extend beyond those bounds.

| Asset | Logical pixel size | Read at that size |
| --- | ---: | --- |
| Player fish | 24 × 16 | Eye, wedge tail, mouth where the line attaches |
| Shopkeeper | 26 × 24 | Rounded head, cap, heavy eyelids, fin at register |
| Adult beachgoer | 14–20 × 28–32 | Head, hands and feet, clothing cut, tier accessory |
| Motorcycle / car / helicopter | 36 × 18 / 52 × 23 / 62 × 30 | Two exposed wheels / enclosed cabin / rotor and skids |
| Hamburguer / Sneaker / Brolex Watch | 15 × 11 / 13 × 9 / 13 × 15 | Bun and patty / toe and sole / round dial and linked bracelet |
| Pearl / balloon | 7 × 7 / 18 × 23 | Round gleam / inflated silhouette with knot, plus tether |
| HUD and shop item icons | 16 × 16 alignment box | Use the native bait and pearl art. Draw a compact balloon icon with room for its knot. |

## Shared palette

| Swatch | Hex | Role |
| --- | --- | --- |
| Ink | `#142131` | Land-side actor outlines, HUD and prompt backplates, dark edge of the aim marks |
| Foam | `#F5F8EB` | UI text, bright edge of the aim marks, eye whites, waterline glints |
| Sky | `#A9DFEE` | Broad sky fill |
| Sand | `#F6D493` | Castable sand fill |
| Sand shade | `#D7AA68` | Beach cutaway and sparse sand clusters |
| Asphalt | `#5C6770` | Road and parking. Use Foam for the parking marker. |
| Surface teal | `#398F94` | Continuous waterline band and a few splash accents |
| Water teal | `#175760` | Upper water and sparse depth shapes |
| Deep teal | `#103944` | Main swim field and letterbox fill |
| Floor teal | `#22525A` | Continuous seabed and subdued contact shadows over lighter patches |
| Swim mint | `#80DCBD` | Player body and underwater bubble highlights |
| Coral | `#F77F70` | Hamburguer filling, balloon, and missed or blocked feedback accents |
| Amber | `#FFD17A` | Shop window, tug cue, active UI focus and purchase accents |
| Timber | `#884F3E` | Storefront frame and counter shadow |
| Pearl lilac | `#E0CBFF` | Pearl body, pearl sign, currency icon, and payout text |
| UI muted | `#AABAC6` | Disabled labels and price text on Ink |

- Use a 1 px outline on small gameplay silhouettes and 2 px only in short clusters that clarify overlaps. Use Ink on sand and against lit shop surfaces. In deep water, carry the outer contour with the actor's light body color or a 1 px lit edge where Ink merges into the background. Baits, catches, and tethered props keep their identifying colors underwater.
- Light from the upper left. Use a base and a clustered shadow per material, with a third highlight for focal features such as eyes, glass, and metal. Keep sprite edges hard. Use the swatches as role anchors and add local ramps for skin, clothing, and props. Keep face and hand highlights readable across the full range of skin tones.
- Build depth with large, low-contrast shapes and sparse pixel clusters. Keep the cast strip, aim corridor, mid-floor landing area, and drop approach clear of high-contrast clutter. Reserve the brightest small clusters for interactables and effects. Place seabed decoration behind catch silhouettes and clear of the floor edge.
- Set HUD, prompts, and shop chrome on opaque Ink. Use Foam for labels, Pearl lilac for currency, Amber with a visible border for focus, and UI muted for disabled prices. Use a pixel font with a minimum 7 px glyph height and 10 px line height. Keep the pearl, line, and bait icons distinct in the HUD. Show each item name beside its icon in the catalog. Pair feedback colors with shapes or short text so validity, timing, and affordability stay readable in grayscale.

## Fixed-screen composition

The diagram marks placement in logical pixels, with the origin at the top left. Labels and arrows are annotations. Coordinates give the art blockout at the scale above.

```text
     +----------------------------------------------------------------------------------+
   0 |          helicopter [A]                              [G] pearls + bait           |
     |             v                 SKY                                                |
     | [A] road/parking   [B] walker   reticle                                          |
  88 |___P____________castable sand_________ *bait__                                    |
  94 |             beach cutaway                \==== [C] waterline ====================|
     |                                        /    : splash  .-' cast line              |
     |                                       /     v           [D] ><>                  |
     |                                     /       connected swim space                 |
 182 |                                   /                                [F] pearl sign|
     |                                  /   [E] catch             open bay   ________   |
     |                                 /      o_  --> carry                 | amber  |  |
 238 |                                 __________________________|======|___|counter_|__|
 269 |                                                 SEABED                           |
     +----------------------------------------------------------------------------------+
```

- **A. Entrance.** Use roughly x 0–71 at the beach grade for the asphalt and parking marker. Keep clear sky above it for helicopter descent. All vehicles unload here and their passengers step onto the sand through the same entrance.
- **B. Aim strip.** Run the castable sand from about x 72 to 268 at y 88, then taper into the shoreline. Leave sky behind heads and feet clearly grounded on the bright sand. Align the sand edge with the valid cast region so the parking boundary and shoreline are visible aiming limits.
- **C. Water entry.** Begin the continuous 2–3 px Surface teal band near x 280 at y 94. Keep Foam glints short and spaced. Use a quiet area around the shoreline so the line and splash can cross the waterline cleanly.
- **D. Swim route.** Connect the surface casting position to the floor and shop with open teal. The beach cutaway slopes down toward the left end of the continuous ocean floor near x 205, y 238. Keep foreground scenery out of the fish and tow path.
- **E. Landing and recovery.** Reserve roughly x 225–344 at y 238 for catches. A subdued floor lip and contact shadow ground the body. Keep the area above clear for the fall, bounce, and grab prompt. Use the face and accessory highlights to locate a settled catch against the teal.
- **F. Shop.** Place the storefront in roughly x 350–469, y 182–238, with an open, roof-free drop approach over x 358–405. Mark that floor span with a continuous Amber stripe and solid end caps aligned to the sale floor. Put the counter and amber window to the right of the bay. Add the pearl sign and timber framing to give the storefront a nautical profile while leaving clear teal behind a carried catch above the bay.
- **G. HUD.** Reserve the bottom-left area for the pearl balance and line and bait icons, with the objective below them. Anchor short contextual prompts near their actor or target with enough offset to preserve the face, bait, and bay markings.

## Character silhouettes and motion

| Subject | Silhouette and identifying detail | Motion cue |
| --- | --- | --- |
| Player fish | Mint body shaped like a short teardrop, pointed tail, oversized forward eye, line attached at the mouth | Alternate tail beats on the swim loop. Brace and squash on the tug, then snap back to full length on a successful reel. Keep the carried human visibly trailing with a small gap. |
| Shopkeeper | Original round, broad-headed fish with a flat sailor cap, heavy lids, and a short fin that reaches the register. Frame it with the lit window and counter. | Small idle blink, then one brisk stamp at the register when the catch hits the marked floor. Return to the same bored expression. |
| All beachgoers | Readable hands and feet, clear poses, generous face pixels. Use bikini and shorts outfit variants around a shared walk cycle. | Plant the feet for a double take, then beeline toward the bait. Reach with a clear hand shape before the tug. On a mismatch, let go, straighten, and resume the walk. |
| Tier 1 | Simple bikini or shorts profile. Motorcycle has two exposed wheels, handlebars, and a rider silhouette. | Bike rolls in and stops at the marker. Passenger steps onto the sand. |
| Tier 2 | Oversized sunglasses that extend past the temples, with a bridge and broad lens clusters. Car has a cabin over two partly enclosed wheels. | Car brakes, passenger steps out. Preserve the glasses shape while turning and reaching. |
| Tier 3 | Oversized watch with a squared face and bright cuff, plus one bold accessory such as a chain. Helicopter has skids and a wide rotor. | Alternate two rotor states during descent and lift-off. Reuse the step-out pose. Keep the watch-side arm readable in the walk, reach, and settled poses. |

Vary body shape, face, skin tone, and beachwear color within each tier. Test the accessory overlays on the full range of variants at native size and on both sand and teal. The vehicle establishes the tier on arrival. Clothing and accessories carry it after the vehicle leaves. Keep Tier 1's simpler outline, Tier 2's face-level glasses, and Tier 3's wrist or neck accents distinguishable even with the colors removed.

Give the launched human a wide-eyed face and flailing arms, with the head, body, and limbs visibly intact throughout the tumble. Use a shoulder-led reach, a stretched slingshot pose, and a loose tumble around the torso. At water entry, show a single splash and slow the fall. Follow with a tiny floor bounce, then hold an intact, loose-limbed pose with a dazed blink. Preserve clothing and tier accessories on the floor and in tow. The settled pose and grab prompt identify readiness. Use bubble shapes for the sale pop.

## Bait, currency, and effects

| Element | Shape and treatment | Motion and feedback |
| --- | --- | --- |
| Tier 1 Hamburguer | Rounded toasted bun with sesame seeds over a dark patty and bright filling | Tie the line to the upper bun and rest the lower bun on the sand. |
| Tier 2 sneaker | Original low-top profile with a raised heel, blunt toe, and continuous light sole | Tip down and land sole-first. |
| Tier 3 Brolex Watch | Gold bracelet links and a round bezel around a dark dial with bright hands | Tie the line to the upper bracelet and rest its lower end on the sand. |
| Pearl | Round lilac cluster with an offset Foam gleam | On sale, pop the pearl and payout above the bay, then float them upward. Update the HUD on the same sale beat. |
| Balloon | Round Coral envelope with a hard gleam, obvious knot, and thin tether to the fish | Wobble before rising. Leave a bubble trail underwater and let the tether and tail flop in the air. Keep the whole fish and balloon readable through the waterline and out of frame. |
| Aim and line | Open 9 × 9 reticle with Foam center marks and an Ink edge. Use a short dotted preview with the same light and dark treatment. | Show the reticle and preview on valid sand. Give the cast line a 1 px core whose value reads against the local background. Straighten it on the tug. |
| Tug and reel feedback | Amber exclamation mark with an Ink edge, fixed Amber band, moving Foam tick on the shrinking timer edge, and **Click to reel** in Foam on Ink | Bob the mark and start the timer on the tug ping. Keep the band and track visible as the fill shrinks. Show **Too late** when it expires. On a critical reel, animate a compact **Critical Catch** chip with Amber text and sparkles. |
| Splash, floor contact, and bubbles | One Foam-edged splash fan at the crossing, a small contact shadow on the floor, and short strings of mint or Foam bubbles | Open and collapse the splash as the human enters. Use a single small bounce before settling. Time the sale bubble pop and payout to the register stamp. |

## Play-size review

- At 1× and 2×, read the entrance, valid sand, shoreline, settled catch, bay, and HUD in one frame.
- Check a cast with several nearby beachgoers, including different skin tones and body shapes within each tier. The aim marks, bait, reaching hand, and timer should each remain visible.
- Compare the falling, settled, and carried poses over teal. Follow the carried catch into the shop and verify that its silhouette, the bay floor marks, and the payout remain visible in sequence.
- Check the HUD and shop treatments in color and grayscale. Bait shapes, tier labels, currency, focus, and disabled prices should each be identifiable.
