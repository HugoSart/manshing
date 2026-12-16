# Manshing pixel-art assets

The PNGs are original 1× production art. [The atlas](atlas.json) gives each file's logical cell size, frame count, pivot, timing and available pose sockets. [The production inventory](../production-inventory.md) gives the state triggers and underlying spec links.

## Draw and animate

- [The 32 × 32 fish icon](ui/ui_icon_fish.png) is a standalone square mark drawn at native size in the main menu.
- Load each PNG as one horizontal strip of equal-sized cells. Frame zero is leftmost. Pivot and socket coordinates are local to each cell. A null frame duration means the state machine holds that pose. The bubble strip contains sizes to choose from rather than consecutive animation frames.
- Draw `scene` layers in terrain order. Draw the shop back below the keeper and its front and register above the keeper's base. Place characters and vehicles by their terrain contact sockets. The bay marker shares the sale floor's logical coordinates.
- Select one beachgoer body/skin suffix, such as `b2_s1`, and one clip. Composite matching strips in this order: body, bikini or shorts, front arm, then tier accessories. Tier 1 uses the outfit with no accessory layer. All layers can mirror together. The settled strip already has a floor-rest pose. Use the ground socket to register it after the bounce, and the tow socket for carry.
- Use the native item sprites in 16 × 16 UI slots. The three font atlases include glyph rectangles and fixed advances. Draw menu, shop, and win text with those fonts over the provided panel and button art. The clock, cast line, tether, scene movement, state-dependent text and payout translation are game-driven. The atlas contains UI dimensions and the reel and payout timing.

## Edit and regenerate

The editable masters are the drawing functions in [draw_assets.py](../source/draw_assets.py), including the layers, palette, pose joints, original bitmap glyphs and export metadata. Run the source with Python and Pillow to regenerate the pack.

```powershell
py project/art/source/draw_assets.py
```
