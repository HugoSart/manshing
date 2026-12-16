import { clamp, inside } from "./geometry.js";
import { BAITS, REEL, STEP_OUT, baitPosition, nearestCatch, vehicleApproach } from "./round.js";
import { baitAsset, citizenAsset, citizenLayers, drawing, fishPose, riderAsset } from "./art.js";

const HUD = [328, 12, 144, 32];
const vehicles = ["motorcycle", "car", "helicopter"];
const overlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] &&
  a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const box = (x, y, w, h) => [Math.round(x - w / 2), Math.round(y - h / 2), w, h];

export function worldRenderer(canvas, art, scene) {
  const { assets } = art.atlas;
  const { sprite, panel, text, measure, line, rect, drawOrigin, frameAt, ink, foam, amber, pearl } =
    drawing(canvas, art);
  const terrain = ["scene_backdrop", "terrain_beach", "terrain_waterline", "terrain_seabed",
    "scene_depth_clusters", "shop_storefront_back"];
  const sides = new Map();

  function actor(body, clip, age, x, y, facing, angle = 0, socket) {
    const name = citizenAsset("body", clip, body.appearance);
    const frame = frameAt(name, age);
    const anchor = socket && assets[name].sockets[frame][socket];
    for (const layer of citizenLayers(body)) {
      sprite(citizenAsset(layer, clip, body.appearance), x, y, frame, facing, angle, anchor);
    }
  }

  function drawArrival({ citizen, start }, time, used) {
    const age = time - start;
    const approach = vehicleApproach(citizen.tier);
    const step = age - approach;
    const leaving = clamp((step - STEP_OUT) / approach, 0, 1);
    const name = "vehicles/vehicle_" + vehicles[citizen.tier - 1];
    const helicopter = citizen.tier === 3;
    const [parkX, parkY] = scene.parking;
    const { pivot: [px, py], cell: [w, h], sockets: [sockets] } = assets[name];
    const offset = (1 - clamp(age / approach, 0, 1)) ** 2 + leaving ** 2;
    const x = helicopter ? parkX : parkX - (parkX + w - px) * offset;
    const y = helicopter ? parkY - (parkY + 1) * offset : parkY;
    sprite(name, x, y);
    if (helicopter) {
      const [rx, ry] = sockets.rotor;
      const rotor = name + "_rotor";
      sprite(rotor, x + rx - px, y + ry - py, frameAt(rotor, age));
    }
    if (citizen.state === "arriving") {
      const [ex, ey] = sockets.exit || sockets.seat;
      const exitX = x + ex - px;
      const exitY = y + ey - py;
      if (step < 0 && citizen.tier === 1) {
        sprite(riderAsset(citizen.appearance), exitX, exitY);
      } else if (step >= 0) {
        const progress = clamp(step / STEP_OUT, 0, 1);
        const [entranceX, entranceY] = scene.entrance;
        actor(citizen, "step_out", step, exitX + (entranceX - exitX) * progress,
          exitY + (entranceY - exitY) * progress, 1, 0, "ground");
        if (citizen.tier !== 1) sprite(name + "_exit_mask", x, y);
      }
    }
    used.push([x - px, y - py, w, h]);
  }

  function label(used, key, target, value, { reel = 0, coral = false } = {}) {
    const height = reel ? 24 : 14;
    const width = Math.max(reel ? 62 : 12, measure(value) + 8);
    const [x, y, w, h] = target;
    const center = x + w / 2;
    const middle = y + h / 2;
    const side = center < scene.width / 2 ? 1 : 3;
    const order = [...new Set([sides.get(key) ?? 0, 0, side, 4 - side, 2])];
    for (const gap of [4, 12, 20, 28]) {
      for (const index of order) {
        const positions = [
          [center - width / 2, y - height - gap],
          [x + w + gap, middle - height / 2],
          [center - width / 2, y + h + gap],
          [x - width - gap, middle - height / 2],
        ];
        const [left, top] = positions[index];
        const lx = Math.round(clamp(left, 8, scene.width - width - 8));
        const ly = Math.round(clamp(top, 8, scene.height - height - 8));
        const bounds = [lx, ly, width, height];
        if (overlap(bounds, target) || used.some(other => overlap(bounds, other))) continue;
        if (gap > 4) {
          const start = { x: clamp(center, lx, lx + width - 1), y: clamp(middle, ly, ly + height - 1) };
          const end = { x: clamp(start.x, x - 2, x + w + 1), y: clamp(start.y, y - 2, y + h + 1) };
          const elbow = { x: end.x, y: start.y };
          line(start, elbow, foam);
          line(elbow, end, foam);
        }
        sides.set(key, index);
        used.push(bounds);
        panel(reel ? "ui/ui_reel_prompt" : "ui/ui_prompt_chip" + (coral ? "_coral" : ""), lx, ly, width);
        text(value, lx + 4, ly + 4);
        if (reel) {
          const tx = lx + Math.floor((width - 48) / 2);
          sprite("ui/ui_reel_timer", tx, ly + 15);
          rect(tx + 1, ly + 16, Math.ceil(46 * reel), 2, amber);
        }
        return;
      }
    }
  }

  function hud({ tier, pearls }) {
    drawOrigin("ui/ui_hud");
    const value = String(pearls);
    const width = measure(value);
    if (width > 27) {
      rect(328 - (width - 27), 13, width - 26, 30, ink);
      rect(328, 16, 16, 20, ink);
    }
    sprite("props/item_pearl", 338 - Math.max(0, width - 27), 23);
    text(value, 369 - width, 24, pearl);
    sprite(baitAsset(tier), 387, 27);
    text(BAITS[tier - 1], 401, 18);
    text("Tier " + tier, 401, 29);
  }

  function worldEffects(round, used) {
    for (const e of round.effects) {
      const age = round.time - e.start;
      if (e.kind === "sale") {
        const pop = "fx/fx_sale_pop_burst";
        if (age < 0.2) sprite(pop, e.x, e.y, frameAt(pop, age));
        const y = e.y - 14 - age * 12 / 0.8;
        const value = "+" + e.payout;
        const bounds = [Math.round(e.x - 12), Math.round(y - 3), 14 + measure(value), 14];
        used.push(bounds);
        rect(...bounds, ink);
        sprite("props/item_pearl", e.x - 6, y + 3);
        text(value, e.x, y, pearl);
      } else if (e.kind === "splash") {
        const splash = "fx/fx_water_splash_entry";
        sprite(splash, e.x, e.y + 2, frameAt(splash, age));
      }
    }
  }

  return function render(round, pointer) {
    const { fish, cast, time, carried } = round;
    const pose = fishPose(assets, round);
    const playable = round.mode === "play";
    const fishBounds = box(fish.x, fish.y, 28, 20);
    const used = [HUD, fishBounds, scene.bay];
    for (const layer of terrain) drawOrigin("scene/" + layer);

    const stamping = time - round.stamp < 0.24;
    const keeper = "actors/fish_shopkeeper_" + (stamping ? "stamp" : "idle");
    sprite(keeper, ...scene.keeper, frameAt(keeper, stamping ? time - round.stamp : time));
    drawOrigin("scene/shop_storefront_front");
    sprite("scene/shop_register", ...scene.register);

    if (round.arrival) drawArrival(round.arrival, time, used);
    for (const citizen of round.citizens) {
      if (citizen.state === "arriving") continue;
      const clip = citizen.state === "approach" || citizen.state === "departing" ? "walk" : citizen.state;
      actor(citizen, clip, time - citizen.since, citizen.x, scene.sandY,
        citizen.facing, 0, "ground");
      used.push(box(citizen.x + citizen.facing * 2, scene.sandY - 22, 23, 26));
    }
    if (cast && round.mode !== "ascent") {
      const bait = baitPosition(round, pose.mouth);
      const name = baitAsset(cast.tier);
      const { ground, line: tie } = assets[name].sockets[0];
      const end = { x: bait.x + tie[0] - ground[0], y: bait.y + tie[1] - ground[1] };
      if (cast.state === "tug" || cast.state === "retract") line(pose.mouth, end, foam, true);
      else {
        let previous = pose.mouth;
        for (let i = 1; i <= 10; i++) {
          const t = i / 10;
          const next = { x: pose.mouth.x + (end.x - pose.mouth.x) * t,
            y: pose.mouth.y + (end.y - pose.mouth.y) * t + 44 * t * (1 - t) };
          line(previous, next, foam, true);
          previous = next;
        }
      }
      sprite(name, bait.x, bait.y, 0, 1, 0, ground);
      used.push(box(bait.x, bait.y - 5, 16, 12));
    }

    for (const body of round.catches) {
      const age = time - body.since;
      if (body.state === "launch") {
        actor(body, age < 0.1 ? "launch" : "tumble", age, body.x, body.y, body.facing, body.angle);
      } else if (body.state === "tow") {
        const { pivot: [px, py], sockets: [{ tow: [tx, ty] }] } =
          assets[citizenAsset("body", "carry", body.appearance)];
        const tow = { x: body.x + (tx - px) * fish.facing, y: body.y + ty - py };
        line(pose.tow, tow, foam, true);
        actor(body, "carry", age, body.x, body.y, fish.facing);
        used.push(box(body.x, body.y, 24, 32));
      } else {
        sprite("fx/fx_floor_shadow", body.x, scene.floor - 1);
        actor(body, "settle", age, body.x, body.y, body.facing);
        used.push(box(body.x, body.y + 1, 30, 18));
      }
    }
    drawOrigin("scene/shop_bay_marker");
    sprite(pose.name, fish.x, fish.y, pose.frame, fish.facing);

    if (playable && pointer && !cast && !carried) {
      const valid = inside(pointer, scene.sand);
      if (valid) {
        const dx = fish.x - pointer.x;
        const dy = fish.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        for (let length = 8; length < 31; length += 5) {
          const x = Math.round(pointer.x + dx / distance * length);
          const y = Math.round(pointer.y + dy / distance * length);
          if (!used.some(bounds => overlap([x, y, 2, 2], bounds))) sprite("ui/ui_cast_preview", x, y);
        }
      }
      sprite("ui/ui_aim_reticle", pointer.x, pointer.y, valid ? 0 : 1);
    }

    if (playable && cast?.state === "tug") {
      const age = time - cast.since;
      const markerX = cast.x + cast.citizen.facing * 8;
      const markerY = cast.y - 14 - Math.round(1 + Math.sin(age * Math.PI * 5));
      sprite("ui/ui_reel_marker", markerX, markerY);
      used.push(box(markerX, markerY - 5, 8, 12));
      label(used, "reel", box(cast.x, cast.y - 7, 22, 18), "Click to reel", { reel: 1 - age / REEL });
    }

    worldEffects(round, used);
    if (playable) {
      for (const e of round.effects) {
        if (!e.label) continue;
        const target = e.kind === "blocked" ? fishBounds : box(e.x, e.y - 1, 18, 14);
        label(used, e.kind, target, e.label, { coral: e.kind !== "drop" });
      }
      const grab = !carried && nearestCatch(round);
      if (carried) {
        label(used, "drop-action", fishBounds, scene.inBay(carried.x) ? "E · Drop in bay" : "E · Drop");
      } else if (grab) {
        const bounds = box(grab.x, grab.y + 1, 30, 18);
        const [x, y, w, h] = bounds;
        for (const flipX of [1, -1]) {
          for (const flipY of [1, -1]) {
            const name = "ui/ui_grab_corners";
            const left = flipX === 1 ? x - 2 : x + w + 2;
            const top = flipY === 1 ? y - 2 : y + h + 2;
            // Rotate the horizontally mirrored sprite by a half-turn for bottom corners.
            sprite(name, left, top, 0, flipX * flipY, flipY === -1 ? Math.PI : 0);
          }
        }
        label(used, "grab", [x - 2, y - 2, w + 4, h + 4], "E · Grab");
      }
      if (inside(fish, scene.shopZone)) {
        label(used, "shop", box(...scene.counter, 18, 16), "Q · Shop");
      }
    }

    if (round.mode === "shop") {
      drawOrigin("ui/ui_shop_scrim");
      drawOrigin("ui/ui_panel_shop");
      text("Shop", 124, 77, foam, 9);
      text("Q · Close", 302, 79);
      text("Equipped · " + BAITS[round.tier - 1] + " / Tier " + round.tier, 124, 98);
      if (round.tier < 3) {
        sprite(baitAsset(round.tier + 1), 133, 125);
        text(BAITS[round.tier] + " · Tier " + (round.tier + 1), 148, 116);
        sprite("props/item_pearl", 152, 132);
        text(round.tier === 1 ? "12" : "24", 160, 129, pearl);
      } else text("Max bait tier", 124, 122);
      sprite("props/item_balloon", 133, 170);
      text("Balloon", 148, 152);
      sprite("props/item_pearl", 152, 168);
      text("100", 160, 165, pearl);
    }
    hud(round);
  };
}
