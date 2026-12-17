import { clamp, inside } from "./geometry.js";
import {
  EPSILON, SHOP_ITEMS, STEP_OUT, baitPosition,
  isShopReward, nearestCatch, reelTick, vehicleApproach, vehicleDeparture,
} from "./round.js";
import { baitAsset, citizenAsset, citizenLayers, drawing, fishAir, fishPose, fishSwim, riderAsset } from "./art.js";
import { languages, locales } from "./locales.js";

const hudLeft = 8;
const hudTop = 206;
const objective = [hudLeft, 234, 200, 28];
const gearHalf = [
  ".......####.......",
  "..##...####...##..",
  ".####..####..####.",
  ".#####.####.#####.",
  "..##############..",
  "...############...",
  "...####....####...",
  "######......######",
  "######......######",
].map(row => [...row.matchAll(/#+/g)].map(run => [run.index, run[0].length]));
const lineIcon = [
  "....####....",
  "...#++++#...",
  "..#++##++#..",
  "..#+#..#+#..",
  "..#+#..#+#..",
  "..#++##++#..",
  "...#++++#...",
  "....####.+..",
  "..........+.",
  "..........+.",
  "........+.+.",
  ".........+..",
];
const vehicles = ["motorcycle", "car", "helicopter"];
const overlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] &&
  a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const box = (x, y, w, h) => [Math.round(x - w / 2), Math.round(y - h / 2), w, h];
const menuButton = { id: "menu", bounds: [hudLeft, hudTop - 32, 28, 28] };
const tutorialButton = { id: "tutorial", bounds: [40, hudTop - 32, 28, 28] };
function menuRow(actions) {
  const width = 88;
  const gap = 8;
  const left = (480 - actions.length * width - (actions.length - 1) * gap) / 2;
  return actions.map((id, index) => ({
    id, bounds: [left + index * (width + gap), 101, width, 24],
  }));
}
const startupActions = menuRow(["play"]);
const pausedActions = menuRow(["resume", "reset"]);
const languageBounds = {
  en: [82, 4, 76, 24], "pt-BR": [168, 4, 144, 24], es: [322, 4, 76, 24],
};
const languageActions = languages.map(({ id, name }) => ({
  id: "locale-" + id, locale: id, caption: name, bounds: languageBounds[id],
}));
const okButton = { id: "ok", bounds: [196, 143, 88, 24] };
const dialogueClose = { id: "close", bounds: [292, 68, 64, 24] };
const catalogClose = { ...dialogueClose, bounds: [292, 49, 64, 24] };
const dialogueContinue = { id: "advance", bounds: [196, 171, 88, 24] };
const rewardContinue = { id: "advance", bounds: [196, 149, 88, 24] };
export const menuTitle = "MANSHING";
// Leave six scene pixels between the button and the right and bottom edges.
export const fullscreenBounds = [280, 230, 194, 34];

export function panelButtons(round, locale = "en") {
  const copy = locales[locale];
  const translated = action => ({ ...action, caption: copy[action.id] });
  if (round.mode === "play") return [translated(menuButton), ...(round.hasLine ? [{ ...tutorialButton, caption: copy.tutorialButton }] : [])];
  if (round.mode === "tutorial") return [{ id: "tutorial-close", caption: copy.close, bounds: [292, 49, 64, 24] }];
  if (round.mode === "menu" || round.mode === "paused") {
    const actions = round.mode === "menu" ? startupActions : pausedActions;
    return [...actions.map(translated), ...languageActions.map(action => ({
      ...action, selected: action.locale === locale,
    }))];
  }
  if (round.mode === "win") return [translated(okButton)];
  if (round.mode === "dialogue") return [translated(dialogueClose), {
    ...dialogueContinue,
    caption: round.shopReveal < copy.dialogue[round.shopEntry].length ? copy.reveal : copy.continue,
  }];
  if (isShopReward(round)) return [{ ...rewardContinue, caption: copy.continue }];
  if (round.mode !== "shop") return [];
  return [translated(catalogClose), ...SHOP_ITEMS.map((item, index) => {
    const owned = round.ownedItems.has(item.id);
    const shortfall = item.price - round.pearls;
    return {
      ...item, name: copy.items[item.id], owned, bounds: [292, item.tier ? 89 + index * 28 : 185, 64, 24],
      disabled: owned || shortfall > 0,
      caption: owned ? copy.bought : shortfall > 0 ? copy.need(shortfall) : copy.buy,
    };
  })];
}

export function worldRenderer(canvas, art, scene) {
  const { assets } = art.atlas;
  const { sprite, panel, text, measure, line, rect, drawOrigin, frameAt, ink, foam, amber, pearl } =
    drawing(canvas, art);
  const terrain = ["terrain_waterline", "terrain_seabed",
    "scene_depth_clusters", "shop_storefront_back"];
  const sides = new Map();
  const muted = "#AABAC6";
  const dialogue = Object.fromEntries(Object.entries(locales).map(([locale, copy]) => [locale, copy.dialogue.map(entry => {
    const rows = [""];
    for (const word of entry.split(/ (?!\.\.\.$)/)) {
      const row = rows.at(-1);
      const next = row ? row + " " + word : word;
      if (measure(next, 9) > 232) rows.push(word);
      else rows[rows.length - 1] = next;
    }
    return rows;
  })]));

  function centered(value, x, y, size = 7, color = foam) {
    text(value, x - Math.floor(measure(value, size) / 2), y, color, size);
  }

  function button({ id, bounds: [x, y, w, h], caption, price, disabled }, pointer, focused, held) {
    const name = "ui/ui_button_" + w;
    const hover = inside(pointer, [x, y, w, h]);
    const pressed = id === held && (hover || (focused && !price));
    const state = disabled ? "disabled" : pressed ? "pressed" :
      focused && !price ? "focus" : hover ? "hover" : price ? "buy" : "rest";
    sprite(name, x, y, assets[name].states.indexOf(state));
    centered(caption, x + w / 2, y + 8 + Number(state === "pressed"), 7, disabled ? muted : foam);
  }

  function drawFlag(locale, x, y) {
    if (locale === "en") {
      rect(x, y, 15, 9, "#24467F");
      line({ x, y }, { x: x + 14, y: y + 8 }, foam);
      line({ x, y: y + 8 }, { x: x + 14, y }, foam);
      rect(x + 5, y, 5, 9, foam);
      rect(x, y + 2, 15, 5, foam);
      rect(x + 6, y, 3, 9, "#BE2036");
      rect(x, y + 3, 15, 3, "#BE2036");
    } else if (locale === "pt-BR") {
      rect(x, y, 15, 9, "#168047");
      [3, 7, 11, 7, 3].forEach((width, row) => rect(x + (15 - width) / 2, y + 2 + row, width, 1, "#FFDB46"));
      rect(x + 6, y + 3, 3, 3, "#254A90");
      rect(x + 6, y + 4, 2, 1, foam);
    } else if (locale === "es") {
      rect(x, y, 15, 9, "#B92030");
      rect(x, y + 2, 15, 5, "#FFCB39");
      rect(x + 4, y + 3, 2, 3, "#B92030");
    }
  }

  function languageButton(action, pointer, paused) {
    const [x, y, width] = action.bounds;
    const textWidth = measure(action.caption);
    const left = x + Math.floor((width - 20 - textWidth) / 2);
    const hover = inside(pointer, action.bounds);
    const color = paused ? (hover ? amber : foam) : (hover ? "#264E80" : ink);
    drawFlag(action.locale, left, y + 7);
    text(action.caption, left + 20, y + 8, color);
    if (action.selected) rect(left + 20, y + 17, textWidth - 1, 1, color);
  }

  function drawFullscreen(caption) {
    const [x, y, w, h] = fullscreenBounds;
    const right = x + w;
    const top = y + h - 19;
    const white = "#FFFFFF";
    const iconX = right - 17;
    const iconY = top + 4;
    const labelX = iconX - 6 - measure(caption);
    rect(labelX - 6, top, right - labelX + 6, 19, ink);
    text(caption, labelX, top + 6, white);
    for (const dx of [0, 7]) {
      for (const dy of [0, 7]) {
        rect(iconX + dx, iconY + (dy ? 9 : 0), 4, 2, white);
        rect(iconX + (dx ? 9 : 0), iconY + dy, 2, 4, white);
      }
    }
  }

  function drawMenu(actions, copy, pointer, focused, held, touch, paused, showFullscreen) {
    drawOrigin("ui/ui_panel_menu");
    sprite("ui/ui_icon_fish", 170, 45);
    centered(menuTitle, 258, 46, 14);
    centered(copy.subtitle, 258, 65, 9, amber);
    for (const action of actions) {
      if (action.locale) languageButton(action, pointer, paused);
      else button(action, pointer, focused && action.id === "play", held);
    }
    (touch ? copy.touchLegend : copy.legend).forEach(([input, action], i) => {
      const y = 148 + 14 * i;
      const width = Math.max(12, measure(input) + 8);
      panel("ui/ui_keycap", 136, y, width);
      centered(input, 136 + width / 2, y + 2);
      text(action, 244, y + 2);
    });
    if (showFullscreen) drawFullscreen(copy.fullscreen);
  }

  function drawMenuGear(pointer) {
    const [x, y] = menuButton.bounds;
    const color = inside(pointer, menuButton.bounds) ? amber : foam;
    const top = y + 5;
    const bottom = top + 2 * gearHalf.length - 1;
    for (const [row, runs] of gearHalf.entries()) {
      for (const [start, width] of runs) {
        const left = x + 5 + start;
        rect(left, top + row, width, 1, color);
        rect(left, bottom - row, width, 1, color);
      }
    }
  }

  function ascent({ fish, ascent: age }) {
    const at = t => (fish.y + 16) * (1 - clamp((t - 0.18) / 2.82, 0, 1)) - 16;
    const y = at(age);
    const x = fish.x + Math.sin(age * 7) * Math.min(4, age * 30);
    for (let i = 1; i <= 5; i++) {
      const born = (Math.floor(age / 0.11) - i) * 0.11;
      const depth = at(born);
      const bubbleY = depth + 8 - (age - born) * 22;
      if (born >= 0 && depth >= scene.water && bubbleY > scene.water + 2) {
        sprite("fx/fx_bubble", fish.x + Math.sin(born * 35) * 8, bubbleY, i % 3);
      }
    }
    const name = y >= scene.water ? fishSwim : fishAir;
    const frame = frameAt(name, age);
    const { pivot, sockets } = assets[name];
    const [sx, sy] = sockets[frame].balloon;
    const anchor = { x: x + (sx - pivot[0]) * fish.facing, y: y + sy - pivot[1] };
    const knot = { x: x + Math.sin(age * 28) * 5 * Math.exp(-age * 4), y: y - 27 };
    line(anchor, knot, foam);
    sprite("props/item_balloon", knot.x, knot.y, 0, 1, Math.sin(age * 28) * 0.3 * Math.exp(-age * 4),
      assets["props/item_balloon"].sockets[0].tether);
    sprite(name, x, y, frame, fish.facing);
  }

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
    const step = age + EPSILON - approach;
    const leaving = clamp((step - STEP_OUT) / vehicleDeparture(citizen.tier), 0, 1);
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

  function label(used, key, target, value, { reel, coral = false } = {}) {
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
          const name = "ui/ui_reel_timer";
          const { cell: [trackWidth, trackHeight], fill: [insetX, insetY, , fillHeight] } = assets[name];
          const tx = lx + Math.floor((width - trackWidth) / 2);
          const ty = ly + 15;
          const x = tx + insetX;
          const y = ty + insetY;
          const { left, right, tick } = reel;
          sprite(name, tx, ty);
          rect(x, y, tick, fillHeight, "#617789");
          rect(x + left, y, right - left, fillHeight, amber);
          rect(x + tick, ty - 1, 1, 2, foam);
          rect(x + tick, ty + trackHeight - 1, 1, 2, foam);
        }
        return bounds;
      }
    }
  }

  function manshingLine(x, y, scale = 1) {
    lineIcon.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") rect(x + i * scale, y + j * scale, scale, scale, row[i] === "+" ? foam : amber);
      }
    });
  }

  function drawHud({ tier, pearls }, [x, y, width, height]) {
    const value = String(pearls);
    const divider = x + width - 46;
    rect(x, y, width, height, ink);
    rect(divider, y + 4, 1, height - 8, "#617789");
    sprite("props/item_pearl", x + 11, y + 11);
    text(value, divider - 6 - measure(value, 9), y + 7, pearl, 9);
    manshingLine(divider + 8, y + 6);
    sprite(baitAsset(tier), divider + 33, y + 12);
  }

  function worldEffects(round, used, playable, copy) {
    for (const e of round.effects) {
      const age = round.time - e.start;
      if (e.kind === "sale") {
        const pop = "fx/fx_sale_pop_burst";
        if (age < 0.2) sprite(pop, e.x, e.y, frameAt(pop, age));
        if (!playable) continue;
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
      } else if (e.kind === "critical" && playable) {
        const y = Math.round(18 - 8 * (1 - clamp(age / 0.16, 0, 1)) ** 2
          - 8 * clamp((age - 0.82) / 0.18, 0, 1));
        const width = Math.max(102, measure(copy.critical) + 8);
        used.push(box(240, y + 7, width + 21, 14));
        panel("ui/ui_prompt_chip", 240 - Math.floor(width / 2), y, width);
        centered(copy.critical, 240, y + 4, 7, amber);
        const spread = Math.ceil(width / 2) + 3 + Math.round(5 * clamp(age / 0.4, 0, 1));
        for (const direction of [-1, 1]) {
          const x = 240 + spread * direction;
          const sparkle = Math.floor(age * 10) % 2 ? foam : amber;
          rect(x - 2, y + 6, 5, 1, sparkle);
          rect(x, y + 4, 1, 5, sparkle);
        }
      }
    }
  }

  return function render(round, pointer, focused, held, touch, locale = "en", showFullscreen = false) {
    const copy = locales[locale];
    const actions = panelButtons(round, locale);
    const playable = round.mode === "play";
    const cues = playable ? { reel: null, sale: null, catches: [], shop: [] } : null;
    drawOrigin("scene/scene_backdrop_decorated");
    drawOrigin("scene/terrain_beach_decorated");
    for (const layer of terrain) drawOrigin("scene/" + layer);
    if (round.mode === "menu") {
      drawOrigin("scene/shop_storefront_front");
      drawMenu(actions, copy, pointer, focused, held, touch, false, showFullscreen);
      sides.clear();
      return;
    }
    const { fish, cast, time, carried } = round;
    const pose = fishPose(assets, round);
    const fishBounds = box(fish.x, fish.y, 28, 20);
    const hud = round.hasLine && round.mode !== "win"
      ? [hudLeft, hudTop, 70 + Math.max(measure("000", 9), measure(String(round.pearls), 9)), 24]
      : null;
    const showObjective = (playable || round.mode === "paused") && round.hasLine;
    const used = [fishBounds, scene.bayStripe];
    if (hud) used.push(hud);
    if (showObjective) used.push(objective);
    if (playable) used.push(menuButton.bounds, ...(round.hasLine ? [tutorialButton.bounds] : []));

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
    if (cast) {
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
      const height = Math.max(12, assets[name].cell[1]);
      used.push(box(bait.x, bait.y + 1 - height / 2, 16, height));
    }

    for (const body of round.catches) {
      const age = time - body.since;
      if (body.state === "launch") {
        actor(body, age < 0.1 ? "launch" : "tumble", age, body.x, body.y, body.facing, body.angle);
      } else if (body.state === "tow") {
        const { pivot: [px, py], sockets: [{ tow: [tx, ty] }] } =
          assets[citizenAsset("body", "carry", body.appearance)];
        const tow = { x: body.x + (tx - px) * fish.facing, y: body.y + ty - py };
        if (round.mode === "play" || round.mode === "shop") line(pose.tow, tow, foam, true);
        actor(body, "carry", age, body.x, body.y, fish.facing);
        used.push(box(body.x, body.y, 24, 32));
      } else {
        sprite("fx/fx_floor_shadow", body.x, scene.floor - 1);
        actor(body, "settle", age, body.x, body.y, body.facing);
        const bounds = box(body.x, body.y + 1, 30, 18);
        used.push(bounds);
        if (playable && body.state === "settled") cues.catches.push({ body, bounds });
      }
    }
    drawOrigin("scene/shop_bay_marker");
    if (round.mode === "ascent") ascent(round);
    else if (round.mode !== "win") sprite(pose.name, fish.x, fish.y, pose.frame, fish.facing);

    let saleMarker;
    if (playable && carried) {
      const [x, top, width] = scene.bay;
      const center = x + width / 2;
      const y = top - 20 + Math.round(3 * Math.sin(time * 5));
      saleMarker = box(center, y, 18, 20);
      used.push(saleMarker);
      cues.sale = box(center, y, 30, 30);
    }

    if (playable && !round.hasLine) {
      const x = scene.keeper[0];
      const y = scene.counter[1] - 59 + Math.round(3 * Math.sin(time * 5));
      rect(x - 4, y, 8, 10, ink);
      rect(x - 3, y + 10, 6, 6, ink);
      rect(x - 2, y + 1, 4, 9, amber);
      rect(x - 2, y + 12, 4, 3, amber);
      const bounds = [x - 4, y, 8, 16];
      used.push(bounds);
      cues.shop.push(bounds);
    }

    if (playable && round.hasLine && pointer && !inside(pointer, menuButton.bounds) && !cast && !carried) {
      const valid = scene.castTarget(pointer);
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
      const prompt = label(used, "reel", box(cast.x, cast.y - 7, 22, 18),
        touch ? copy.tapReel : copy.clickReel, { reel: { ...cast.criticalBand, tick: reelTick(age) } });
      const bounds = [box(markerX, markerY - 5, 16, 18)];
      if (prompt) bounds.push(prompt);
      cues.reel = { cast, bounds };
    }

    worldEffects(round, used, playable, copy);
    if (playable) {
      for (const e of round.effects) {
        if (e.kind !== "blocked" && e.kind !== "failure" && e.kind !== "drop") continue;
        const target = e.kind === "blocked" ? fishBounds : box(e.x, e.y - 1, 18, 14);
        label(used, e.kind, target, copy[e.kind], { coral: e.kind !== "drop" });
      }
      const grab = !carried && nearestCatch(round);
      if (carried) {
        label(used, "drop-action", fishBounds, touch ? copy.tapSell : copy.keyDrop);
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
        const prompt = label(used, "grab", [x - 2, y - 2, w + 4, h + 4], touch ? copy.tapGrab : copy.keyGrab);
        if (prompt) cues.catches.push({ body: grab, bounds: prompt });
      }
      if (inside(fish, scene.shopZone)) {
        const prompt = label(used, "shop", box(...scene.counter, 18, 16), touch ? copy.tapShop : copy.keyShop);
        if (prompt) cues.shop.push(prompt);
      }
      if (saleMarker) {
        const [x, y] = saleMarker;
        rect(...saleMarker, ink);
        text("$", x + 4, y + 3, amber, 14);
      }
    }

    if (round.mode === "tutorial") {
      drawOrigin("ui/ui_shop_scrim");
      drawOrigin("ui/ui_panel_catalog");
      text(copy.tutorialTitle, 124, 57, foam, 9);
      rect(124, 73, 232, 1, "#617789");
      copy.tutorial.forEach((entry, index) => {
        const lines = [];
        let current = "";
        for (const word of entry.split(" ")) {
          const next = current ? current + " " + word : word;
          if (measure(next, 9) > 224) { lines.push(current); current = word; }
          else current = next;
        }
        lines.push(current);
        lines.forEach((value, row) => text(value, 128, 82 + index * 33 + row * 9, foam, 9));
      });
      button(actions[0], pointer, focused, held);
    } else if (round.mode === "dialogue") {
      drawOrigin("ui/ui_shop_scrim");
      drawOrigin("ui/ui_panel_shop");
      text(copy.shopkeeper, 124, 76, amber, 9);
      if (!touch) text("Q", 278, 78);
      rect(124, 92, 232, 1, "#617789");
      let remaining = Math.floor(round.shopReveal);
      for (const [row, words] of dialogue[locale][round.shopEntry].entries()) {
        if (remaining <= 0) break;
        text(words.slice(0, remaining), 124, 104 + row * 12, foam, 9);
        remaining -= words.length + 1;
      }
      if (!touch) text(copy.enter, 152, 179, amber);
      for (const action of actions) button(action, pointer, false, held);
    } else if (isShopReward(round)) {
      drawOrigin("ui/ui_shop_scrim");
      drawOrigin("ui/ui_panel_win");
      const lineReward = round.mode === "lineReward";
      centered(lineReward ? copy.lineReward : copy.items.hamburguer, 240, 103, 9, amber);
      const age = round.rewardAge;
      const bob = Math.round(2 * Math.sin(age * 6));
      const scale = 1 + Math.min(lineReward ? 1 : 2, Math.floor(age * 18));
      if (lineReward) manshingLine(240 - 6 * scale, 129 - 6 * scale + bob, scale);
      else sprite(baitAsset(1), 240, 130 + bob, 0, 1, 0, undefined, scale);
      for (const side of [-1, 1]) {
        const x = 240 + side * (25 + Math.round(4 * Math.sin(age * 6)));
        const y = 129 + side * bob;
        rect(x - 2, y, 5, 1, amber);
        rect(x, y - 2, 1, 5, amber);
      }
      if (!touch) text(copy.enter, 157, 157, amber);
      button(actions[0], pointer, false, held);
    } else if (round.mode === "shop") {
      drawOrigin("ui/ui_shop_scrim");
      drawOrigin("ui/ui_panel_catalog");
      text(copy.shop, 124, 57, foam, 9);
      if (!touch) text("Q", 278, 59);
      rect(124, 73, 232, 1, "#617789");
      text(copy.baits, 124, 77, amber, 9);
      text(copy.transport, 124, 173, amber, 9);
      for (const action of actions) {
        if (action.id === "close") {
          button(action, pointer, false, held);
          continue;
        }
        const [x, y] = action.bounds;
        const icon = action.tier ? baitAsset(action.tier) : "ui/ui_icon_balloon";
        const [w, h] = assets[icon].cell;
        sprite(icon, 132, y + 12, 0, 1, 0, [Math.floor(w / 2), Math.floor(h / 2)]);
        text(action.name, 144, y + 8);
        if (action.price) {
          sprite("props/item_pearl", 256, y + 12);
          text(String(action.price), 284 - measure(String(action.price)), y + 8,
            action.disabled && !action.owned ? muted : pearl);
        }
        if (action.owned) {
          const check = "#80DCBD";
          line({ x: x + 4, y: y + 12 }, { x: x + 7, y: y + 15 }, check);
          line({ x: x + 7, y: y + 15 }, { x: x + 13, y: y + 9 }, check);
          text(action.caption, x + 16, y + 8);
        } else {
          button(action, pointer, focused, held);
        }
      }
      rect(124, 217, 232, 1, "#617789");
      sprite("props/item_pearl", 132, 229);
      text(copy.balance, 144, 224, foam, 9);
      text(String(round.pearls), 204, 222, pearl, 14);
    } else if (round.mode === "win") {
      panel("ui/ui_panel_win", 88, 97, 304);
      copy.victory.forEach((line, index) => centered(line, 240, 105 + index * 12, 9));
      button(actions[0], pointer, focused, held);
      return;
    }
    if (hud) drawHud(round, hud);
    if (showObjective) {
      rect(...objective, ink);
      const [x, y, , height] = objective;
      rect(x, y, 1, height, amber);
      text(copy.objective[0], x + 5, y + 3, amber, 9);
      text(copy.objective[1], x + 5, y + 15, foam, 9);
    }
    if (playable) {
      drawMenuGear(pointer);
      if (round.hasLine) {
        const [x, y, w, h] = tutorialButton.bounds;
        const hover = inside(pointer, tutorialButton.bounds);
        const state = held === "tutorial" && hover ? amber : hover ? amber : focused ? amber : foam;
        rect(x + 4, y + 5, 20, 18, ink);
        for (let px = 0; px < w; px += 2) {
          rect(x + px, y + 3, 2, 2, state);
          rect(x + px, y + 23, 2, 2, state);
        }
        rect(x + 3, y + 5, 2, 18, state);
        rect(x + 23, y + 5, 2, 18, state);
        rect(x + 9, y + 9, 10, 2, state);
        rect(x + 17, y + 11, 2, 4, state);
        rect(x + 13, y + 15, 6, 2, state);
        rect(x + 12, y + 19, 3, 2, state);
      }
    }
    if (round.mode === "paused") {
      drawOrigin("ui/ui_shop_scrim");
      drawMenu(actions, copy, pointer, false, held, touch, true, showFullscreen);
    }
    return cues;
  };
}
