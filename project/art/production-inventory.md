# Manshing art and animation production inventory

| Pass | Deliverable |
| --- | --- |
| **First** | Fresh playfield through the first Tier 1 catch and +4 sale. Include aim, reel results, recovery, an off-bay drop and re-grab, and the initial shop view. |
| **Round** | Menu through win and restart, with all arrivals, outfits, tiers, upgrades, payouts and the balloon exit. |
| **Polish** | Additional depth shapes after the aim strip, landing area and bay read clearly at play size. |

## Source and export conventions

Use the IDs below as lowercase filename stems. Keep editable, layered pixel-art masters and export transparent RGBA PNGs at 1×. Use a horizontal strip for each authored clip, with the listed suffix, such as `fish_player_swim.png`. Record the cell size, frame order and durations, loop flag, pivot coordinates and per-frame sockets alongside each export. Keep untrimmed cells with room for extended poses. Body, outfits and accessories share cell size, frame order and pivot. Mirror the pose and its sockets together.

Dimensions are logical pixels and describe visible rest bounds unless a canvas or alignment box is specified. Use a 480 × 270 canvas, whole-pixel draw anchors, nearest-neighbor rotation and scaling, upper-left lighting and the style guide's palette. Draw UI plates, lines and other geometry in game. IDs for those pieces name the components. Export the authored icons, masks and sprites under the listed IDs. Sizes and timings marked **~**, and frame budgets beyond the two specified rotor states, are proposed production targets. [Art style](../spec/art-style.md#canvas-and-pixel-scale) · [UI visual system][ui-visual]

## Scene and shop fixtures

| ID | Pass | Size, layers and registration | Source |
| --- | --- | --- | --- |
| `scene_backdrop_decorated` | First | 480 × 270 opaque plate at origin with the sun, clouds, distant ship, and mountains. Use it in every scene state. Keep editable sky, upper water and deep teal layers. Reserve the bottom-left HUD area and helicopter airspace above the parking marker. | [Composition][composition] |
| `terrain_beach_decorated` | First | Registered 480 × 270 transparent layer with a coconut tree and chairs. Use it in every scene state. Road and Foam parking marker at x 0–71. Castable sand at x 72–268 near y 88, with shoreline taper and shaded cutaway. The base `terrain_beach` atlas entry supplies the geometry and passenger entrance. | [Playfield][playfield] · [Composition][composition] |
| `terrain_waterline` | First | Registered 480 × 270 layer, with 2–3 px Surface teal band from near (280, 94) and sparse Foam glints. Draw below the line, actors and splash. Use the waterline to register the splash and ascent phase change. | [Composition][composition] |
| `terrain_seabed` | First | Registered 480 × 270 layer. Continuous floor from near (205, 238), with x 225–344 clear for catches. Keep lip and detail behind settled silhouettes. | [Composition][composition] |
| `shop_storefront`, `shop_register`, `shop_bay_marker` | First | Storefront about 120 × 57 at (350, 182). Rear amber window, timber and pearl sign behind keeper, front counter over keeper's base. Register ~11 × 9, bottom-centered on counter, with a fin contact pixel. Leave the approach over x 358–405 roof-free. Place a 48 × 2 Amber stripe with solid end caps on y 238, aligned to the sale floor. Mark keeper root and counter prompt anchor. | [Sale][sale] · [Composition][composition] · [UI components][ui-components] |
| `scene_depth_clusters` | Polish | Registered 480 × 270 transparent layer of sparse, low-contrast shapes behind actors. Keep clear of the cast strip, landing area and bay. | [Palette](../spec/art-style.md#shared-palette) |

## Characters, outfits and vehicles

| ID | Pass | Size, variants, layers and pivots | Source |
| --- | --- | --- | --- |
| `fish_player` | First / Round | 24 × 16 mint fish with wedge tail and large eye. Body-center pivot, per-pose mouth socket, rear tow anchor and upper tether socket. Keep tail editable for Round air flop. | [Character style][characters] |
| `fish_shopkeeper` | First | 26 × 24 original round fish with sailor cap and heavy lids. Base pivot behind counter. Keep lids and forward fin editable. Match stamp fin to register contact. | [Sale][sale] · [Character style][characters] |
| `beachgoer_body`, `beachgoer_outfit_bikini`, `beachgoer_outfit_shorts` | First / Round | Body 14–20 × 28–32. First uses one body and either outfit. Round adds the other outfit and variation in body shape, face, skin tone and clothing colors across tiers. Use one pose grid with a torso rotation pivot, ground contact and face, wrist, neck, reach-hand and tow sockets. Composite rear limbs, body, outfit, then foreground limbs and visible accessories. Match overlay masks to pose occlusion. | [Citizens][citizens] · [Character style][characters] |
| `beachgoer_tier_2_glasses`, `beachgoer_tier_3_watch`, `beachgoer_tier_3_chain` | Round | Body-cell overlays registered at face, wrist and neck. Use broad lenses beyond the temples and a bright square watch cuff. Tier 1 reuses body and outfit without an accessory export. Keep silhouettes readable in both directions, while reaching, tumbling, settling and towing. | [Citizens][citizens] · [Character style][characters] |
| `vehicle_motorcycle` | Round | 36 × 18. Ground pivot between exposed wheels. Separate rider silhouette at the seat socket, matched to the passenger's palette. | [Citizens][citizens] · [Character style][characters] |
| `vehicle_car` | Round | 52 × 23. Ground pivot between wheels. Cabin foreground mask covers the initial exit pose registered to the door sill. | [Citizens][citizens] · [Character style][characters] |
| `vehicle_helicopter` | Round | 62 × 30 including rotor. Fuselage and skids, near-side doorway mask, exit socket and separate rotor strip on a common hub. | [Citizens][citizens] · [Character style][characters] |

## Props and effects

| ID | Pass | Size, layers and pivots | Source |
| --- | --- | --- | --- |
| `bait_hamburguer`, `bait_sneaker`, `bait_brolex_watch` | First / Round | 15 × 11 bun and patty, 13 × 9 original low-top, 13 × 15 gold bracelet and round dial. The line ties at the upper bun, heel and upper bracelet. Sand contact is at the lower bun, sole and lower bracelet. Native sprites also serve as HUD and shop icons. | [Citizens][citizens] · [Bait and effects][effects] |
| `item_pearl`, `item_balloon`, `ui_icon_balloon` | First / Round | Pearl 7 × 7, centered, shared by balance, prices and payout. World balloon 18 × 23, Coral envelope with gleam and knot pivot, joined to fish by game-drawn 1 px tether. Separate compact 12 × 15 shop balloon icon. Pearl and icon are First, world balloon is Round. | [Ending][ending] · [Bait and effects][effects] · [UI components][ui-components] |
| `fx_water_splash`, `fx_floor_shadow`, `fx_sale_pop`, `fx_bubble` | First / Round | ~24 × 12 Foam-edged splash, bottom-center at water entry. ~16 × 3 shadow behind settled catch on floor. Sale pop fits within catch bounds and uses centered 2–4 px mint or Foam bubble sprites. Reuse those bubbles for Round ascent. | [Sale][sale] · [Bait and effects][effects] · [UI components][ui-components] |

## Interface and feedback

Center icons in 16 × 16 slots at native size. Use opaque Ink for plates, Foam for labels, Pearl lilac for currency, Amber for focus and active timing, UI muted for disabled text and Coral for failure accents.

| ID | Pass | Bounds, anchor and states | Source |
| --- | --- | --- | --- |
| `ui_font`, `ui_keycap`, `ui_button` | First / Round | Body glyphs at least 7 px on 10 px lines, headings 9/12, title 14/18. Use tabular digits, arrows and middle-dot glyphs. Deliver font file and license or bitmap atlas and metrics. Keycaps 12 × 12 minimum. Play and OK 88 × 24, purchase 64 × 24. Shared step-cut corners, rest, hover, focus and pressed treatment. Purchase uses Amber enabled `Buy` or dashed muted disabled `Need N`. | [UI visual system][ui-visual] |
| `ui_panel_menu`, `ui_panel_win` | Round | Menu 272 × 204 at (104, 33), decorated scene, title, focused Play, and five control rows. Win 184 × 76 at (148, 97), decorated scene, “You're now a cloud citizen!” and focused OK. Win replaces HUD. OK returns to menu, and Play starts fresh with zero pearls, one Tier 1 walker, and both starter rewards pending. | [Ending][ending] · [UI screens][ui-layout] |
| Gameplay HUD | First / Round | Runtime plate at (8, 238), 24 px high, with a pearl count and separate line and bait icons. Right-align the count and expand the plate to the right for larger values. Show after the Hamburguer confirmation and refresh on the sale or purchase frame. Keep above the shop scrim and visible during ascent. | [HUD][ui-canvas] |
| `ui_panel_shop`, `ui_panel_catalog`, `ui_shop_scrim` | First / Round | Dialogue frame is 256 × 140 at (112, 65). Catalog is 256 × 200 at (112, 49) over the same full-canvas Ink scrim. The header holds Shop and `Q · Close`. Fixed rows show Hamburguer, Sneaker at 75, Brolex Watch at 150, and Balloon at 500, with the pearl balance at bottom left. Reuse native item icons and show a check mark with `Bought` for owned items. Keep the panel open for bait purchases and close on Balloon purchase. | [Citizens][citizens] · [Shop states][ui-shop] |
| `ui_aim_reticle`, `ui_cast_preview`, `fx_cast_line` | First | Centered 9 × 9 open valid and slashed invalid masks, 2 × 2 two-tone preview dots on valid sand, 1 px line core. Generate slack and taut line between mouth and bait sockets. Hide aim outside idle, empty-handed play. Keep a preview gap at the reticle and near faces or hands. | [Playfield][playfield] · [Context cues][ui-feedback] |
| `ui_reel_marker`, `ui_reel_timer`, `ui_reel_prompt` | First | 7 × 11 Amber outlined exclamation mark, 48 × 4 timer track and fill, 24 px plate with `Click to reel`. Anchor beside bait and reaching hand. | [Context cues][ui-feedback] · [UI components][ui-components] |
| `ui_prompt_chip`, `ui_prompt_leader`, `ui_grab_corners` | First | 14 px text-width chips and 1 px elbow leader. Result chips `Too late`, `Requires Tier 2` and `Requires Tier 3` at last bait location. `E · Grab` at catch, `E · Drop` or `E · Drop in bay` at fish, `Drop catch to cast` at fish, `Dropped` at release and `Q · Shop` beside counter. Draw four 4 × 4 corners, 2 px outside the nearest eligible settled catch. Keep marks when only the label is suppressed. | [Context cues][ui-feedback] |
| `ui_sale_payout` | First / Round | 16 × 16 pearl slot and one 10 px text line starting above impact, beside the bay. First uses `+4`. Round reuses the component for `+8` and `+16`. | [Sale][sale] · [Context cues][ui-feedback] |

Place prompts 4 px from targets inside an 8 px safe margin. Try above, roomier side, opposite side and below, keeping the chosen side while it fits. Use the leader when the nearest clear placement is farther away. Preserve faces, hands, bait, fish and tow silhouette, bay markers, timer and HUD. Reel cue gets priority, then timed results and payout, then action prompts. Show one E chip. Pause cue clocks in shop, hide labels and target marks, and restore eligible cues at the same remaining time on close. Clear interaction cues, aim and active line on ascent. [Context cues][ui-feedback]

## Animation and timing

Each named strip uses the asset stem and clip suffix shown below. A loop is listed where needed. Play other clips once and use the gameplay clock for playfield motion and feedback.

| Beat and pass | Trigger and authored budget | Timing and game-driven motion | Source |
| --- | --- | --- | --- |
| Swim and tug · First | `fish_player_swim` 4 tail poses. `fish_player_tug` 2 poses, braced squash and extended snap. | Loop swim at ~0.32 s. Game drives eight-way movement and horizontal mirroring. Brace at ping, hold through tug, show snap ~0.10 s on success and resume swim at resolution. | [Catch][catch] · [Character style][characters] |
| Arrival and passenger exit · Round | Each spawn roll can start one static chassis. `vehicle_helicopter_rotor` is 2 states. `beachgoer_body_step_out` is 3 shared poses from seat or door to plant and step. | Translate and brake bike and car at marker over ~0.45 s. Descend and lift helicopter in ~0.5 s each direction, rotor alternating every ~0.06 s. Exit once over ~0.30 s, move from socket to sand and clear vehicle after unloading. | [Citizens][citizens] · [Character style][characters] |
| Wander, double take and approach · First / Round | `beachgoer_body_walk` 4 shared poses. `beachgoer_body_double_take` 3 poses, plant, glance and wide-eyed stare. | Loop walk at ~0.40 s, reuse ~0.28 s loop on beeline. After 2 s bait rest, selected walker double-takes once for ~0.24 s then moves to bait. Reuse walk for departure after about 18 s wandering, with countdown suspended during approach and tug. | [Catch][catch] · [Citizens][citizens] |
| Bait flight and contact · First / Round | All three baits reuse their native sprites throughout the cast. | Valid click drives flight and slack line. Anchor the sprite by its ground socket and draw the line to its tie socket. Hold bait through rest and approach. Retract on no candidate or resolution. Early clicks preserve the cast. Live bait retains launch sprite and tier through an upgrade. | [Catch][catch] · [Bait and effects][effects] |
| Reach and reel · First | `beachgoer_body_reach` 2 drawings, shoulder lead and grasp. | Reach once over ~0.16 s. At grasp, hold pose, straighten line and start tug ping and 1.25 s timer. Bob mark 2 px on a 0.4 s loop. Sweep the time edge right to left past the fixed critical band. Clear cue at click resolution or expiry. | [Catch][catch] · [UI components][ui-components] |
| Slip and expiry · First | `beachgoer_body_slip` 2 drawings, open hand and straighten. Reuse on timeout. | Release once over ~0.20 s, resume walk and retract line and bait. Show required tier on insufficient bait or `Too late` on expiry for 1.0 gameplay second, or until superseded by a new tug cue. | [Catch][catch] · [Context cues][ui-feedback] |
| Launch, tumble and splash · First | `beachgoer_body_launch` 1 stretched snap, `beachgoer_body_tumble` 2 intact flail poses, `fx_water_splash_entry` 3 poses from open fan to collapse. | Successful fresh click triggers snap ~0.10 s and retract. Drive up/seaward impulse and gravity. Rotate around torso and alternate flail poses every ~0.10 s. At first crossing add water drag and play one ~0.24 s splash with sound. Land in the reachable middle floor. | [Catch][catch] · [Character style][characters] |
| Floor bounce and dazed settle · First | `beachgoer_body_settle` 2 loose-limbed eye poses, open and blink. Add floor shadow. | One ordinary impact rebound driven by position, ~3 px over ~0.18 s. Hold settled indefinitely with a ~0.10 s blink every ~2.4 s. Enable grab only after settling. Sale-floor impact triggers sale. | [Catch][catch] · [Sale][sale] |
| Carry and drop · First | `beachgoer_body_carry` 1 pose derived from settle. Reuse falling and settling art after release. | E grabs nearest eligible catch. Drive tow position and slight rotation from fish rear with a visible gap. When a cast is attempted, show blocked cue for 1.0 gameplay second or until release. E releases to gravity. Show `Dropped` for 0.5 gameplay second or until re-grab or sale. Passing through bay preserves tow. | [Sale][sale] · [Context cues][ui-feedback] |
| Register, bubble pop and payout · First / Round | `fish_shopkeeper_idle` 2 lid poses. `fish_shopkeeper_stamp` 3 poses, contact, lift and recovery. `fx_sale_pop_burst` 3 stages. | Idle blink ~0.10 s every ~2.8 s. Released catch hitting marked floor triggers contact, catch removal, pop, register chime, payout and HUD increment together. Stamp ~0.24 s and pop ~0.20 s. Rise 12 px over 0.8 gameplay seconds. Reuse for 4, 8 and 16 pearls. | [Sale][sale] · [Context cues][ui-feedback] |
| Balloon equip, ascent and win · Round | Balloon and player brace reused at equip. `fish_player_air_flop` 2 tail poses. Reuse bubble sprites. | At purchase, attach balloon, start squeak and ~0.25 s knot wobble. Drive rise on fixed camera, about 3 s through full exit. Emit rising strings every ~0.12 s underwater. At waterline stop spawning bubbles and use ~0.24 s tail loop and game-driven tether sway. Pause catches and arrivals, lock play and reveal OK only after whole assembly clears. | [Ending][ending] · [Bait and effects][effects] · [UI screens][ui-layout] |

## Production review

- **First.** Check failed and successful reels, one splash and bounce, nearest-catch grab, off-bay drop and re-grab, and a valid sale with +4 and HUD update on the same beat. Check the initial shop view during an active timer and resume at the same point.
- **Round.** Check every arrival and tier silhouette on sand and teal, both required-tier messages, both bait purchase orders, all three payouts, shortfalls and affordability boundaries, owned row states, the paused cast, and direct Balloon purchase through OK and fresh Play.
- Check at 1×, 2×, and below native. Review color and grayscale, pivots, attachment drift, overlay occlusion, and cue overlap at the shoreline and bay. [Style review](../spec/art-style.md#play-size-review) · [UI components][ui-components]

[playfield]: ../spec/manshing.md#screen-layout-and-controls
[catch]: ../spec/manshing.md#cast-and-catch
[sale]: ../spec/manshing.md#recover-and-sell-a-catch
[citizens]: ../spec/manshing.md#citizens-and-bait
[ending]: ../spec/manshing.md#ending-and-restart
[composition]: ../spec/art-style.md#fixed-screen-composition
[characters]: ../spec/art-style.md#character-silhouettes-and-motion
[effects]: ../spec/art-style.md#bait-currency-and-effects
[ui-canvas]: ../spec/ui-design.md#canvas-and-layout
[ui-layout]: ../spec/ui-design.md#annotated-wireframes
[ui-feedback]: ../spec/ui-design.md#contextual-feedback
[ui-shop]: ../spec/ui-design.md#shop-interaction-and-states
[ui-visual]: ../spec/ui-design.md#visual-system
[ui-components]: ../spec/ui-design.md#ui-art-and-motion-inventory
