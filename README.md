# Manshing

Play the first cast, catch, and sale in a desktop browser. From the repository root, serve the game and its committed art with Python 3.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). On systems without the Windows Python launcher, use `python3` in place of `py`. Reload for a fresh round.

## Play and verify

Use the browser's responsive viewport tool at 100% page zoom. Repeat the sequence at each size.

| Viewport | Displayed scene |
| --- | --- |
| 900 × 500 | Centered 480 × 270 scene at 1× |
| 960 × 540 | 960 × 540 scene at 2× |
| 400 × 240 | Centered 400 × 225 below-native fit |

1. Check that the whole scene fits and the HUD starts at **0 pearls** with **Record / Tier 1**. Click any surrounding bars, then click the road or water. The bars show no game response and non-sand inside the scene shows the slashed reticle.
2. Click the narrow top edge of the exposed sand near the middle of the beach. Keep the button held through the ping and reel countdown. The attempt should time out with **Too late**. Release and cast again. Click once early, then click again when **Click to reel** and the timer appear.
3. Watch the beachgoer spin over the shoreline, splash, slow down in the water, bounce, and settle. Watch for new passengers from the motorcycle, car, and helicopter. Aim closest to a walker with glasses or a watch and chain to see the required-tier prompt when reeling with the record.
4. Swim toward the catch with WASD, then try the arrow keys. Use two directions together to swim diagonally. When the corner markers and **E · Grab** appear, press E. Click while towing to see **Drop catch to cast**. Press E outside the marked bay. Wait for **E · Grab** to return and check that the balance is still zero.
5. Recover the catch and swim right until the **catch** is over the amber stripe and the prompt says **E · Drop in bay**. The balance should still be zero while towing. Near the counter, Q opens the shop preview and pauses the scene. Q closes it. Drop the catch. On impact the register stamps, bubbles pop, **+4** floats up, and the HUD shows **4**. Wait for the effects to clear and check the balance stays at **4**.

With browser sound enabled, listen for the tug ping, entry splash and register chime. The shop preview pauses the playfield and displays prices. Purchases, the menu and the ending belong to later work.

## Runtime checks

Run with Node.js 24 from the repository root.

```powershell
node --test --test-isolation=none game/round.test.mjs
git diff --check
```

The tests cover viewport mapping, water movement, cast timing and target selection, arrival weights and guarantees, the land cap, walker timeout, shared art registration, and one payout per tier. The simulation advances only in `play` mode. The shared round exposes the equipped tier on `round.tier` for the next gameplay update.
