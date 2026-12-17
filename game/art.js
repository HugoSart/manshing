import { BAITS } from "./round.js";

export const fishSwim = "actors/fish_player_swim";
export const fishTug = "actors/fish_player_tug";
export const fishAir = "actors/fish_player_air_flop";
export const citizenAsset = (layer, clip, appearance) =>
  "beachgoers/beachgoer_" + layer + "_" + appearance + "_" + clip;
export const baitAsset = tier => "props/bait_" + BAITS[tier - 1];
const rider = "vehicles/vehicle_motorcycle_rider";
export const riderAsset = appearance => rider + "_" + appearance.slice(-2);

export function citizenLayers({ tier, outfit }) {
  const layers = ["body", "outfit_" + outfit, "front_arm"];
  if (tier === 2) layers.push("tier_2_glasses");
  if (tier === 3) layers.push("tier_3_watch", "tier_3_chain");
  return layers;
}

export async function loadArt() {
  const base = new URL("../project/art/assets/", import.meta.url);
  const response = await fetch(new URL("atlas.json", base));
  if (!response.ok) throw new Error("Atlas HTTP " + response.status);
  const atlas = await response.json();
  const names = Object.keys(atlas.assets).filter(name => /^(scene|props|fx|beachgoers|vehicles)\//.test(name)
    || name.startsWith("ui/") || /^(actors\/fish_(player_(swim|tug|air_flop)|shopkeeper_(idle|stamp)))$/.test(name));
  const images = {};
  await Promise.all(names.map(async name => {
    const image = new Image();
    image.src = new URL(atlas.assets[name].png, base).href;
    await image.decode();
    images[name] = image;
  }));
  const riderPose = atlas.assets[rider];
  const skinColors = riderPose.tint_regions.skin.map(hex => Number.parseInt(hex.slice(1), 16));
  for (const [suffix, palette] of [["s1", skinColors], ["s2", [0xc88861, 0x965845]],
    ["s3", [0x925746, 0x693d39]]]) {
    const name = riderAsset(suffix);
    atlas.assets[name] = riderPose;
    if (suffix === "s1") {
      images[name] = images[rider];
      continue;
    }
    const sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = riderPose.cell;
    const brush = sheet.getContext("2d");
    brush.drawImage(images[rider], 0, 0);
    const pixels = brush.getImageData(0, 0, sheet.width, sheet.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const index = skinColors.indexOf(pixels.data[i] << 16 | pixels.data[i + 1] << 8 | pixels.data[i + 2]);
      if (index === -1) continue;
      pixels.data[i] = palette[index] >> 16;
      pixels.data[i + 1] = palette[index] >> 8 & 255;
      pixels.data[i + 2] = palette[index] & 255;
    }
    brush.putImageData(pixels, 0, 0);
    images[name] = sheet;
  }
  return { atlas, images };
}

export function animationFrame(asset, time) {
  const durations = asset.frame_ms;
  if (!durations) return 0;
  let ms = time * 1000;
  if (asset.loop) ms %= durations.reduce((sum, duration) => sum + duration, 0);
  for (let i = 0; i < durations.length; i++) {
    if (durations[i] === null || ms < durations[i]) return i;
    ms -= durations[i];
  }
  return durations.length - 1;
}

export function fishPose(assets, round) {
  const pulling = round.time - round.pull < 0.16;
  const tugging = round.cast?.state === "tug";
  const name = pulling || tugging ? fishTug : fishSwim;
  const frame = pulling ? Number(round.time - round.pull >= 0.06) :
    tugging ? 0 : animationFrame(assets[name], round.time);
  const { x, y, facing } = round.fish;
  const asset = assets[name];
  const [px, py] = asset.pivot;
  const sockets = asset.sockets[frame];
  const point = key => ({
    x: Math.round(x) + (sockets[key][0] - px) * facing,
    y: Math.round(y) + sockets[key][1] - py,
  });
  return { name, frame, mouth: point("mouth"), tow: point("tow") };
}

export function drawing(canvas, { atlas: { assets }, images }) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const ink = "#142131", foam = "#F5F8EB", amber = "#FFD17A", pearl = "#E0CBFF";
  const tinted = new Map();
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  function sprite(name, x, y, frame = 0, facing = 1, angle = 0, anchor, scale = 1) {
    const asset = assets[name];
    const [w, h] = asset.cell;
    const [px, py] = anchor || asset.pivot;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.scale(facing * scale, scale);
    ctx.drawImage(images[name], frame * w, 0, w, h, -px, -py, w, h);
    ctx.restore();
  }

  function panel(name, x, y, width) {
    const [w, h] = assets[name].cell;
    const image = images[name];
    ctx.drawImage(image, 0, 0, 2, h, x, y, 2, h);
    ctx.drawImage(image, 2, 0, w - 4, h, x + 2, y, width - 4, h);
    ctx.drawImage(image, w - 2, 0, 2, h, x + width - 2, y, 2, h);
  }

  const font = size => assets["ui/ui_font_" + size].glyphs;
  const glyph = (size, letter) => font(size)[letter] ?? font(size)["?"];
  const measure = (label, size = 7) =>
    [...label.normalize("NFC")].reduce((width, letter) => width + glyph(size, letter)[4], 0);

  function text(label, x, y, color = foam, size = 7) {
    const name = "ui/ui_font_" + size;
    let image = images[name];
    if (color !== foam) {
      const key = name + color;
      if (!tinted.has(key)) {
        const sheet = document.createElement("canvas");
        [sheet.width, sheet.height] = assets[name].cell;
        const brush = sheet.getContext("2d");
        brush.drawImage(image, 0, 0);
        brush.globalCompositeOperation = "source-in";
        brush.fillStyle = color;
        brush.fillRect(0, 0, sheet.width, sheet.height);
        tinted.set(key, sheet);
      }
      image = tinted.get(key);
    }
    x = Math.round(x);
    y = Math.round(y);
    for (const letter of label.normalize("NFC")) {
      const [sx, sy, w, h, advance] = glyph(size, letter);
      if (w && h) ctx.drawImage(image, sx, sy, w, h, x, y, w, h);
      x += advance;
    }
  }

  function line(a, b, color, outline = false) {
    let x = Math.round(a.x), y = Math.round(a.y);
    const endX = Math.round(b.x), endY = Math.round(b.y);
    const dx = Math.abs(endX - x), dy = -Math.abs(endY - y);
    let error = dx + dy;
    for (;;) {
      if (outline) rect(x, y + 1, 1, 1, ink);
      rect(x, y, 1, 1, color);
      if (x === endX && y === endY) break;
      const step = error * 2;
      if (step >= dy) { error += dy; x += Math.sign(endX - x); }
      if (step <= dx) { error += dx; y += Math.sign(endY - y); }
    }
  }

  const drawOrigin = name => sprite(name, ...(assets[name].origin || [0, 0]));
  const frameAt = (name, age) => animationFrame(assets[name], age);
  return { sprite, panel, text, measure, line, rect, drawOrigin, frameAt, ink, foam, amber, pearl };
}
