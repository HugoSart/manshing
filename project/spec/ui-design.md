# Manshing UI design and style

[Game rules](manshing.md) govern actions, prices, and timing. [Art style](art-style.md) governs the pixel grid, palette, and scene composition. Dimensions below are in logical pixels, measured from the top left.

## Canvas and layout

Use the fixed 480 × 270 scene for every screen. Fit the largest whole-number scale that fits the available display area and center it on Deep teal bars. At 960 × 540 the game draws at 2×. A 900 × 500 browser area draws the same composition at 1×. Below 480 × 270, fit the whole scene proportionally and use browser filtering for the final downscale to preserve thin glyph strokes. Snap UI bounds and anchors to the logical grid and map pointer coordinates through the displayed canvas rectangle. Bars receive no game or panel clicks. Every screen retains its layout, hit regions, and controls as the canvas scales.

Draw the same decorated sky and beach layers at their atlas origins in every scene. Leave scenery behind the panels and the shop scrim so visible landmarks keep their positions.

Keep screen panels inside an 8 px safe margin. Anchor the 24 px high opaque HUD at (8, 206). Separate the pearl icon and right-aligned balance from the Manshing Line and equipped bait icons with a 1 px divider. During play, place the 200 × 28 objective plate at (8, 234), 4 px below the HUD. Both appear after the Hamburguer confirmation. The HUD remains visible above the shop scrim and during ascent. It reflects the equipped bait immediately after purchase and the balance on the same frame as a sale or purchase.

## Annotated wireframes

### Main menu

```text
┌────────────────────────── 480 × 270 ──────────────────────────┐
│          Sky, beach and water form a static backdrop           │
│       ┌──────────────────────────────────────────────┐       │
│       │         [Fish icon] MANSHING                 │       │
│       │                     The Revenge              │       │
│       │                                              │       │
│       │                    [ Play ]                  │       │
│       │                                              │       │
│       │ WASD             Swim                        │       │
│       │ Mouse            Aim at sand / sky           │       │
│       │ Left click       Cast / reel                 │       │
│       │ E                Grab / drop                 │       │
│       │ Q                Shop (near counter)         │       │
│       │                                              │       │
│       └──────────────────────────────────────────────┘       │
└───────────────────────────────────────────────────────────────┘
```

Center a 272 × 204 Ink panel at (104, 33). Place the 32 × 32 fish icon beside the title and subtitle. Center the 88 × 24 Play button at (196, 101) below the title block. Start the five single-line legend rows at y = 149 with 14 px between row tops and 20 px below the last keycap. Align keycaps at x = 136 and action labels at x = 244. Give Play initial focus. Activating Play replaces the menu with the fixed playfield.

### Playfield

```text
┌───────────────────────────────────────────────────────────────┐
│ SKY                                                           │
│                                                               │
│ road       walker   [ !  Click to reel ]                     │
│___P________sand_____[ timer track      ]__                    │
│                           *bait          \==== waterline ==== │
│                               ···line······· ><> fish        │
│                                            [ E · Drop ]      │
│                                  [ E · Grab ]*     [Q·Shop]* │
│[ pearl 0 │ line bait ]            catch          bay counter │
│[ Objective: Go to the clouds ] ______o_______|=====|_[shop]_│
│[ Buy the Balloon             ]                                │
└───────────────────────────────────────────────────────────────┘
```

The bait prompt sits beside the reach pose above the sand. Fish prompts travel with the player. The grab prompt sits beside the highlighted catch on the middle seafloor and the shop prompt sits by the counter, clear of the marked floor. The starred labels and carrying cue illustrate alternate states. Apply the eligibility and priority rules below when composing an actual frame. Keep the road, cast strip, waterline, and swim space in view at 1×.

### Shop open

```text
┌───────────────────────────────────────────────────────────────┐
│ Frozen scene                                                  │
│                                                               │
│             ┌──────────────────────────────────┐             │
│             │ Shop               Q   [Close]   │             │
│             │ Baits                            │             │
│             │ [icon] Hamburguer       ✓ Bought │             │
│             │ [icon] Sneaker      75 [Need 63] │             │
│             │ [icon] Brolex Watch 150[Need 138]│             │
│             │ Transport                        │             │
│             │ [icon] Balloon      500[Need 488]│             │
│             │ Pearl · Balance 12               │             │
│             └──────────────────────────────────┘             │
│[ pearl 12 │ line bait ]                     |==bay==|  shop   │
└───────────────────────────────────────────────────────────────┘
```

Place the 256 × 200 catalog at (112, 49) above the frozen scene, with the balance in the lower-left footer. The dialogue uses its 256 × 140 frame at (112, 65). Apply an even Ink scrim behind each opaque panel and draw the HUD above the scrim. Keep the bay and shop recognizable along the right and lower edges. Show a **Close** button on both panels and accept purchases only within enabled button bounds.

### Balloon ascent and win

```text
Ascent                                Win, after the sprite clears
┌───────────────────────────────┐     ┌───────────────────────────────┐
│ ↑ balloon                    │     │          quiet scene          │
│ |                             │     │                               │
│ fish   ↑                      │     │       ┌───────────────┐       │
│~~~~~~~~~~~~~~~ waterline ~~~~~│     │       │ Seagull ending│       │
│                               │     │       │ You won!      │       │
│    °                          │     │       │     [ OK ]    │       │
│      ° bubbles                │     │       └───────────────┘       │
│ [ pearl │ line bait ]         │     │                                │
└───────────────────────────────┘     └───────────────────────────────┘
```

Close the shop on purchase, deduct 500 pearls, attach the balloon, and clear the objective, interaction prompts, aim marks, and the active line presentation. Lock play input and pause catches and arrivals. Keep the camera fixed for the roughly 3-second sequence. Start with the balloon wobble, trail bubbles underwater, and show tail flop above water. Reveal the win panel only once the whole fish and balloon assembly has cleared the canvas. Replace the HUD with a centered 304 × 76 panel at (88, 97). Center the localized seagull ending on three lines in the 9 px font. Give the 88 × 24 OK button initial focus and use the full localized message followed by **OK** as the canvas button's accessible name. OK returns to the menu. The next Play creates a fresh round with zero pearls, one Tier 1 walker, both rewards pending, casting locked, the counter marker visible, and the HUD and objective hidden.

## Contextual feedback

Anchor prompts to the actual sprite bounds or shop fixture. Place each label with a 4 px gap, trying above, the side with most room, the opposite side, then below. Snap the label onto the grid and keep it inside the safe margin. Reserve the HUD, faces, reaching hands, bait, fish and tow silhouettes, floor markings, and timer as exclusion bounds. Recheck overlap after fitting to the safe margin. When the close positions fail, use the nearest clear position with a short elbow leader ending just outside the target. Keep the label on its chosen side while that placement fits, so nearby movement does not make it flip each frame.

Place the reel cue first, then timed results or payout, then action prompts. Suppress lower-priority labels when they would overlap a reserved target or higher-priority label. A grab target retains its corner markers if its label is suppressed. Use only one E label at a time, and use the bay-specific drop wording when the carried catch is over the marked bay.

| State or trigger | Cue and placement | Dismissal or transition |
| --- | --- | --- |
| Valid aim with the Manshing Line while idle and empty-handed | Open 9 × 9 reticle at the cursor on exposed sand or in the sky above the beach and road. Ink edge and Foam center marks. | Leave the aim region or start a cast, carry, shop, or ascent. |
| Invalid aim with the Manshing Line while idle and empty-handed | Slashed 9 × 9 reticle in the rest of the playfield, including the road surface. Coral accent with an Ink edge and Foam slash. | Return to the aim region, leave the canvas, or leave idle aim. |
| Cast preview on valid aim | Short dotted segment approaching the reticle from the fish side, with light and dark pixels. Leave a gap around the reticle and the nearest face or hand. | Hide with the valid reticle. |
| Active cast | Draw a 1 px line core from mouth to bait with contrast against the local scene. Keep it slack during travel, the 2-second rest, and the chosen walker's approach. Keep the bait silhouette visible. Early clicks leave this state active. | Straighten the line on tug. Retract on no candidate, failure, or successful reel. Restore aim when idle and eligible. |
| Tug opens the 1.25-second reel window | Bob an outlined Amber exclamation mark beside the bait and reaching hand. Put `Click to reel` or `Tap to reel` and a 48 × 4 timer there on one Ink plate. Start full on the tug ping. Mark the right edge of the shrinking fill with a Foam tick above and below the track. Draw a stationary Amber band inside the track at the position chosen for this tug. | A fresh click or tap on the marker or prompt resolves the attempt, or the empty timer resolves to Too late. Remove the mark, timer, and prompt on resolution. |
| Reel window expires | Coral-edged `Too late` chip by the last bait location. | Hold for 1.0 gameplay second or until superseded by a new reel cue. |
| Reel while the time edge is in the Amber band | Show a compact animated `Critical Catch` chip with Amber text and sparkles at the top center, and play a celebratory chime. | Dismiss after 1 gameplay second. Keep play active. |
| Carrying a catch | Use the fish-side `E · Drop` chip and hide aim marks. An attempted cast adds `Drop catch to cast` at the fish for 1.0 gameplay second. Carrying and the blocked click preserve the tow. | Clear the blocked message on release or timeout. |
| Empty-handed, settled catches in reach | Place four open corner markers 2 px outside the nearest eligible catch silhouette and show `E · Grab` there. Follow changes in the nearest eligible catch. | Remove on grab, loss of eligibility or reach, or the start of carrying. Falling catches have no marker or grab prompt. |
| Carrying over the bay | Show `Sell human for $X`, using the amount payable on impact including any critical bonus. Keep the marked floor and end caps visible. | Restore `E · Drop` when leaving the bay, or clear on release. |
| E releases a carried catch | Brief `Dropped` chip beside the release point for 0.5 gameplay second. Show the body falling and settling, with the normal grab cue returning when eligible. | Clear on timeout, re-grab, or sale of that catch. |
| Catch impacts the marked sale floor | On the register stamp and bubble pop, float a pearl and `+4`, `+8`, or `+16` above impact, beside the bay. Update the balance once on the same beat. | Rise 12 px over 0.8 gameplay seconds, then disappear. A release elsewhere has no payout. |
| Fish enters the counter interaction zone | Show `Q · Shop` beside the counter. | Hide when out of range, in the shop, or during ascent. |

Pause world cue clocks with the playfield. Hide contextual labels and target marks behind the shop and restore eligible cues on close with the same remaining gameplay time. When ascent starts, clear them for the remainder of the round.

## Shop interaction and states

Q opens the introduction or purchase panel inside the counter's interaction zone. Tapping the counter approaches that zone and opens the panel on arrival. The fish holds position while either panel is open. Q or **Close** dismisses it. Pause movement, catches, arrivals, active casts, and gameplay timers during the introduction, rewards, and purchases. Route taps and clicks to the active panel's enabled controls and require a fresh gesture after close.

While the introduction is pending, bob a yellow exclamation mark above the counter during play and hide all aim marks. The dialogue uses the shop frame and scrim, with each of the six entries wrapped to the full text area. A single button shows **Reveal** while the entry is typing and **Continue** when it finishes. Reveal each entry letter by letter with the existing short text sound. Q and **Close** stop the sound and close the conversation. Reopening resumes the same entry and reveal progress. A fresh Enter performs the same action as the button.

Advancing past the sixth entry opens the centered Manshing Line reveal. A fresh Enter or **Continue** gesture opens a separate centered Hamburguer reveal using the existing bait sprite and starts its animation from zero. Give both reveals their own **Continue** action. Hide the gameplay HUD and objective at startup, throughout dialogue, and through both reveals. Confirming the Hamburguer returns to play, removes the shop marker, unlocks casting, and shows the HUD and objective with the copy `Objective: Go to the clouds` and `Buy the Balloon`. Reserve the visible HUD and objective plates when placing contextual prompts. Later counter interactions open the purchase panel directly.

Keep all four rows visible with fixed positions. Each row contains a native sprite in a 16 × 16 slot and the item name. Paid items show a pearl icon and the full price. Unowned items use a 64 × 24 action button. Owned items show a check mark and `Bought` in the action column. Clicks and hover feedback apply only to enabled purchase buttons.

| Section | Item and price | Action and result |
| --- | --- | --- |
| Baits | Hamburguer, gifted on starter reward confirmation | Check mark and `Bought` from the first catalog visit. |
| Baits | Sneaker, 75 pearls | At 74, disabled `Need 1`. At 75 or more, `Buy` deducts 75 and marks the row `Bought`. |
| Baits | Brolex Watch, 150 pearls | At 149, disabled `Need 1`. At 150 or more, `Buy` deducts 150 and marks the row `Bought`. |
| Transport | Balloon, 500 pearls | At 499, disabled `Need 1`. At 500 or more, `Buy` deducts 500, closes the panel, and starts ascent. |

For a playthrough using ordinary catches, sell 19 Tier 1 catches (4 pearls each) before buying the Sneaker, then 19 Tier 2 catches (8 each) before buying the Brolex Watch. The remaining three pearls plus 32 Tier 3 sales (16 each) cover the balloon.

Refresh the balance and row actions on the purchase frame. Either bait can be purchased first. Keep the panel open after a bait purchase and show the highest owned bait in the HUD. A paused live cast keeps the bait and tier it launched with, including its reel eligibility. The next cast uses the highest owned bait.

## Visual system

- Use a crisp pixel font with at least 7 px visible glyph height on 10 px lines for prompts, prices, controls, and row labels. Use the 9 px font for the HUD balance and panel headings, and 14 px glyphs on 18 px lines for the title. Use tabular lining digits, right-align the HUD count, and reserve space for at least three digits. The HUD grows right for longer balances.
- Use 4 px spacing increments, 8 px panel padding, 4 px icon-to-label gaps, and 1 px borders and dividers. Use opaque Ink (`#142131`) for text backplates with Foam (`#F5F8EB`) text. Use Pearl lilac (`#E0CBFF`) for currency and UI muted (`#AABAC6`) for disabled price and action text. Use Amber (`#FFD17A`) on the critical band and eligible purchase or focus borders. Use Coral (`#F77F70`) on blocked or missed accents. Use Deep teal (`#103944`) for the bars.
- Draw rectangular pixel buttons with 1 px step-cut corners and full rectangular hit regions. Rest uses a pale edge around Ink. Enabled purchase uses an Amber edge and `Buy`. Hover adds an inner corner highlight. Focus adds an Amber outer border and four protruding corner pixels. Pressed shifts the label down 1 px and changes the top highlight to an inset edge. Disabled uses a dashed muted border and explicit `Need N` text. Disabled buttons have no hover, pressed, or focus response. Play and OK support click and Enter or Space while focused. Shop purchases use the pointer.
- Render key tokens in 12 × 12 minimum outlined keycaps with a shared baseline. Use compact labels for Mouse and Left click in the legend. Pair each token with a verb. The reticle's slash, target corners, fixed timer track, shortfall text, and tier text convey state in grayscale.

## UI art and motion inventory

Sizes include visible borders. Build plates and tracks with integer-pixel edges so text can set their width. Reuse the native game sprites where indicated.

| Asset name | Size | Required variants or motion |
| --- | --- | --- |
| Pearl icon | 7 × 7 in 16 × 16 slot | Lilac with Foam gleam. Shared by balance, price, and payout. |
| Hamburguer, Sneaker, Brolex Watch icons | 15 × 11, 13 × 9, 13 × 15 in 16 × 16 slots | Native bait silhouettes. Keep the bun and patty, sole, and watch face and bracelet readable. |
| Balloon shop icon | 12 × 15 in 16 × 16 slot | Compact Coral envelope with gleam and knot. Use the native 18 × 23 balloon for ascent. |
| HUD plate and cells | Variable width × 24 | Balance, divider, line icon, and three equipped bait states. |
| Menu, dialogue, catalog, and win frames | 272 × 204, 256 × 140, 256 × 200, 184 × 76 | Shared border treatment. Shop scrim covers 480 × 270. |
| Play, OK, and purchase buttons | 88 × 24, 88 × 24, 64 × 24 | Rest, hover, focus, press, affordable purchase, and disabled purchase. |
| Input keycaps and prompt chips | 12 × 12 minimum keycaps, 14 px single-line chips | WASD, E, Q, Mouse, and Left click. Chip text and accents follow the feedback table. Include a 1 px elbow leader. |
| Aim marks and cast line | 9 × 9 reticle, 2 × 2 preview dots, 1 px line core | Open valid and slashed invalid reticles, two-tone dotted preview, slack and taut line. |
| Reel marker and timer | 7 × 11 mark, 48 × 4 track with a 46 px interior, 24 px prompt plate height | Bob the mark by 2 px on a 0.4-second loop. Start the tick on the right border and round to the nearest pixel as it sweeps left over 1.25 gameplay seconds. The Amber band fills 10, 7, or 4 interior pixels by citizen tier, from poor to rich. A reel is critical when the tick aligns with a painted Amber column during the reel window. |
| Grab corners and sale-floor marker | Four 4 × 4 corners, 48 px floor stripe span | Corners follow the nearest eligible body. Use a 2 px Amber stripe with solid end caps for the bay. |
| Sale payout and bubble pop | 16 × 16 pearl slot beside one 10 px text line, pop within catch bounds | +4, +8, +16. Pop on impact and register stamp, then raise the payout 12 px. |
| Balloon ascent feedback | 18 × 23 world balloon, 1 px tether, 2–4 px bubbles | Wobble at equip, underwater bubble trail, above-water tail flop, then reveal OK after exit. |

Review the shop marker, longest dialogue entry and Enter prompt, both centered rewards, bottom-left objective and HUD, and all four catalog rows with the balance at 900 × 500, 960 × 540, and 400 × 240. At 1× also check grayscale, overlapping cues near the shoreline and bay, and the shop immediately before and after each purchase threshold. At those three sizes and in the 390 × 844 and 844 × 390 touch viewports, check that the narrowest band stays distinct as the tick approaches, crosses, and leaves it. Confirm the band and timer edge resume from the same positions after closing the shop.
