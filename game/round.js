import { clamp, inside } from "./geometry.js";
import { locales } from "./locales.js";

export const SHOP_ITEMS = [
  { id: "hamburguer", tier: 1, price: 0 },
  { id: "sneaker", tier: 2, price: 75 },
  { id: "brolex_watch", tier: 3, price: 150 },
  { id: "balloon", tier: null, price: 500 },
];
export const BAITS = SHOP_ITEMS.filter(item => item.tier).map(item => item.id);
export const SHOP_DIALOGUE = locales.en.dialogue;
export const REEL = 1.25;
export const REEL_TRACK_WIDTH = 46;
const CRITICAL_WIDTHS = [10, 7, 4];
const TRAVEL = 0.32;
const RETRACT = 0.22;
const BAIT_GRAVITY = 900;
const GRAVITY = 420;
const ARRIVAL_INTERVAL = 6;
const BEACH_TIME = 18;
const LAND_LIMIT = 6;
export const EPSILON = 1e-9;
const SWIM_SPEED = 96;
export const TOW_OFFSET = 22;

export const vehicleApproach = tier => tier === 3 ? 0.75 : 0.675;
export const vehicleDeparture = tier => tier === 3 ? 0.5 : 0.45;
export const STEP_OUT = 0.3;

function newCitizen(round, x, tier, state) {
  const variant = Math.floor(round.random() * 12);
  return { x, tier, state, facing: 1, since: round.time, walkTime: 0,
    appearance: "b" + (1 + Math.floor(variant / 6)) + "_s" + (1 + Math.floor(variant / 2) % 3),
    outfit: variant % 2 ? "bikini" : "shorts" };
}

export function freshRound(scene, random = Math.random) {
  const round = {
    mode: "play", time: 0, tier: 1, pearls: 0, ownedItems: new Set(),
    hasLine: false, shopEntry: 0, shopReveal: 0, rewardAge: 0,
    fish: { x: 319, y: scene.water + 31, facing: -1 },
    random, nextArrival: ARRIVAL_INTERVAL, arrival: null,
    observedTier: 1, pendingTier: null, absentRolls: 0, citizens: [],
    catches: [], carried: null, cast: null, lastCriticalLeft: null,
    effects: [], stamp: -Infinity, pull: -Infinity,
  };
  round.citizens.push(newCitizen(round, 155, 1, "walk"));
  return round;
}

function catchDistance(fish, body) {
  return Math.hypot(fish.x - body.x, fish.y - body.y);
}

export function canGrab(fish, body, scene) {
  return body.state === "settled" && !inside(body, scene.bay) && catchDistance(fish, body) <= 29;
}

export function nearestCatch({ fish, catches }, scene) {
  let nearest = null;
  let best = Infinity;
  for (const body of catches) {
    if (!canGrab(fish, body, scene)) continue;
    const distance = catchDistance(fish, body);
    if (distance < best) {
      nearest = body;
      best = distance;
    }
  }
  return nearest;
}

function effect(round, kind, x, y, duration, data = {}) {
  round.effects.push({ kind, x, y, start: round.time, end: round.time + duration, ...data });
}

function phase(round, actor, state) {
  actor.state = state;
  actor.since = round.time;
}

export function baitPosition({ cast, time }, mouth) {
  const age = time - cast.since;
  if (cast.state === "travel") {
    const t = clamp(age / TRAVEL, 0, 1);
    if (cast.apex) {
      if (age >= TRAVEL) {
        const fall = age - TRAVEL;
        return { x: cast.x, y: Math.min(cast.y, cast.apex.y + BAIT_GRAVITY * fall ** 2 / 2) };
      }
      const rise = 1 - (1 - t) ** 2;
      return {
        x: cast.from.x + (cast.apex.x - cast.from.x) * rise,
        y: cast.from.y + (cast.apex.y - cast.from.y) * rise,
      };
    }
    return {
      x: cast.from.x + (cast.x - cast.from.x) * t,
      y: cast.from.y + (cast.y - cast.from.y) * t - 36 * Math.sin(Math.PI * t),
    };
  }
  if (cast.state === "retract") {
    const t = clamp(age / RETRACT, 0, 1);
    // Ease off the road so the impact reads before the bait returns to the mouth.
    const pull = cast.sand ? t : t ** 2;
    return { x: cast.x + (mouth.x - cast.x) * pull, y: cast.y + (mouth.y - cast.y) * pull };
  }
  return cast;
}

function fail(round) {
  const cast = round.cast;
  phase(round, cast.citizen, "slip");
  effect(round, "failure", cast.x, cast.y, 1);
  phase(round, cast, "retract");
}

function chooseCriticalBand(round, tier) {
  const width = CRITICAL_WIDTHS[tier - 1];
  const positions = REEL_TRACK_WIDTH - width + 1;
  const previous = round.lastCriticalLeft;
  const skipPrevious = previous !== null && previous < positions;
  let left = Math.floor(round.random() * (positions - Number(skipPrevious)));
  if (skipPrevious && left >= previous) left++;
  round.lastCriticalLeft = left;
  return { left, right: left + width };
}

export function reelTick(elapsed) {
  // A full timer starts at the right border, one pixel past the interior.
  return Math.round(REEL_TRACK_WIDTH * clamp(1 - elapsed / REEL, 0, 1));
}

export function castClick(round, scene, point, mouth, sound) {
  if (round.mode !== "play" || !round.hasLine || !point) return;
  if (round.carried) {
    round.effects = round.effects.filter(e => e.kind !== "blocked");
    effect(round, "blocked", 0, 0, 1);
    return;
  }
  const cast = round.cast;
  if (!cast) {
    const landing = scene.castTarget(point);
    if (landing) {
      const apex = point.y < landing.y ? point : null;
      const fallTime = apex ? Math.sqrt(2 * (landing.y - apex.y) / BAIT_GRAVITY) : 0;
      round.cast = { ...landing, apex, from: mouth, tier: round.tier, travelTime: TRAVEL + fallTime,
        state: "travel", since: round.time };
    }
    return;
  }
  if (cast.state !== "tug") return;
  const elapsed = round.time - cast.since;
  if (elapsed + EPSILON >= REEL) return fail(round);
  const tick = reelTick(elapsed);
  const { left, right } = cast.criticalBand;
  const critical = tick >= left && tick < right;

  const { citizen } = cast;
  round.citizens = round.citizens.filter(walker => walker !== citizen);
  const y = scene.sandY - 15;
  const vy = -214;
  // Target a fixed water entry so all accepted casts land near mid-floor.
  const airTime = (-vy + Math.sqrt(vy ** 2 + 2 * GRAVITY * (scene.water - y))) / GRAVITY;
  round.catches.push({
    tier: citizen.tier, critical, appearance: citizen.appearance, outfit: citizen.outfit,
    facing: citizen.facing, x: citizen.x, y, vy, vx: (303 - citizen.x) / airTime,
    angle: 0, wet: false, state: "launch", since: round.time,
  });
  round.pull = round.time;
  phase(round, cast, "retract");
  if (critical) {
    effect(round, "critical", 0, 0, 1);
    sound("critical");
  }
}

function updateTow(round, scene, sound) {
  const { fish, carried } = round;
  carried.y = clamp(fish.y + 4, scene.water + 15, scene.floor - 16);
  carried.x = clamp(fish.x - fish.facing * TOW_OFFSET, scene.edgeAt(carried.y - 10) + 10, scene.width - 11);
  if (!inside(carried, scene.bay)) return;

  const payout = catchPayout(carried);
  round.carried = null;
  round.catches = round.catches.filter(body => body !== carried);
  round.pearls += payout;
  round.stamp = round.time;
  round.effects = round.effects.filter(e => e.kind !== "blocked" && e.body !== carried);
  effect(round, "sale", carried.x, carried.y, 0.8, { payout });
  sound("sale");
}

export function interactCatch(round, scene, target) {
  if (round.mode !== "play") return;
  if (target && (round.carried || !round.catches.includes(target) || !canGrab(round.fish, target, scene))) return;
  const body = target || round.carried || nearestCatch(round, scene);
  if (!body) return;
  round.effects = round.effects.filter(e => e.kind !== "blocked" && e.body !== body);
  if (round.carried) {
    round.carried = null;
    body.vy = 24;
    phase(round, body, "released");
    effect(round, "drop", body.x, body.y, 0.5, { body });
  } else {
    round.carried = body;
    phase(round, body, "tow");
  }
}

function updateCast(round, dt, sound) {
  const cast = round.cast;
  if (!cast) return;
  const elapsed = round.time - cast.since;
  switch (cast.state) {
    case "travel":
      if (elapsed >= cast.travelTime) phase(round, cast, cast.sand ? "rest" : "retract");
      break;
    case "rest": {
      if (elapsed < 2) break;
      let best = Infinity;
      // The citizen array preserves arrival order.
      for (const citizen of round.citizens) {
        if (citizen.state !== "walk" || citizen.tier > cast.tier) continue;
        const distance = Math.abs(citizen.x - cast.x);
        if (distance < best) {
          cast.citizen = citizen;
          best = distance;
        }
      }
      if (!cast.citizen) phase(round, cast, "retract");
      else {
        cast.citizen.facing = cast.x < cast.citizen.x ? -1 : 1;
        phase(round, cast.citizen, "double_take");
        phase(round, cast, "approach");
      }
      break;
    }
    case "approach": {
      if (elapsed < 0.24) break;
      const citizen = cast.citizen;
      if (citizen.state === "double_take") phase(round, citizen, "approach");
      const gap = cast.x - citizen.facing * 11 - citizen.x;
      citizen.x += clamp(gap, -90 * dt, 90 * dt);
      if (Math.abs(gap) <= 90 * dt) {
        phase(round, citizen, "reach");
        cast.criticalBand = chooseCriticalBand(round, citizen.tier);
        phase(round, cast, "tug");
        round.effects = round.effects.filter(e => e.kind !== "failure");
        sound("tug");
      }
      break;
    }
    case "tug":
      if (elapsed + EPSILON >= REEL) fail(round);
      break;
    case "retract":
      if (elapsed >= RETRACT) round.cast = null;
      break;
  }
}

export function catchPayout(body) {
  return 2 ** (body.tier + 1) * (body.critical ? 2 : 1);
}

function updateCatch(round, scene, body, dt, sound, restDepth) {
  const { state } = body;
  if (state === "tow" || state === "settled") return;
  const floor = scene.floor - restDepth;
  if (state === "launch") {
    const gravity = body.wet ? 145 : GRAVITY;
    body.x += body.vx * dt;
    body.y += body.vy * dt + gravity * dt * dt / 2;
    body.vy += gravity * dt;
    body.angle += (body.wet ? 4 : 8) * dt;
    if (!body.wet && body.y >= scene.water) {
      body.wet = true;
      body.vx *= 0.28;
      body.vy *= 0.38;
      effect(round, "splash", body.x, scene.water, 0.24);
      sound("splash");
    }
    if (body.wet) {
      body.vx *= Math.exp(-3 * dt);
      body.vy *= Math.exp(-0.8 * dt);
    }
  } else {
    body.vy += 235 * dt;
    body.y += body.vy * dt;
  }

  if (body.vy <= 0 || body.y < floor) return;
  body.y = floor;
  if (state === "bounce") phase(round, body, "settled");
  else {
    phase(round, body, "bounce");
    body.vy = -36;
  }
}

function updateCitizens(round, scene, dt) {
  const { arrival } = round;
  if (arrival) {
    const approach = vehicleApproach(arrival.citizen.tier);
    const age = round.time - arrival.start + EPSILON;
    if (arrival.citizen.state === "arriving" && age >= approach + STEP_OUT) {
      phase(round, arrival.citizen, "walk");
    }
    if (age >= approach + STEP_OUT + vehicleDeparture(arrival.citizen.tier)) round.arrival = null;
  }
  round.citizens = round.citizens.filter(citizen => {
    if (citizen.state === "departing") {
      citizen.x = Math.max(scene.entrance[0], citizen.x - 42 * dt);
      return citizen.x > scene.entrance[0];
    }
    if (citizen.state === "slip" && round.time - citizen.since >= 0.2) {
      phase(round, citizen, "walk");
    }
    if (citizen.state !== "walk" || citizen.since === round.time) return true;
    citizen.walkTime += dt;
    if (citizen.walkTime + EPSILON >= BEACH_TIME) {
      citizen.facing = -1;
      phase(round, citizen, "departing");
      return true;
    }
    const [left, , width] = scene.sand;
    const low = left + 10;
    const high = left + width - 12;
    citizen.x += citizen.facing * 19 * dt;
    if ((citizen.x <= low && citizen.facing < 0) || (citizen.x >= high && citizen.facing > 0)) {
      citizen.facing = -citizen.facing;
      citizen.x = clamp(citizen.x, low, high);
    }
    return true;
  });
}

function rollArrival(round, scene) {
  const available = round.citizens.some(citizen => citizen.tier === round.tier && citizen.state === "walk");
  if (round.observedTier !== round.tier) {
    round.observedTier = round.tier;
    round.pendingTier = available ? null : round.tier;
    round.absentRolls = 0;
  }
  if (available) round.absentRolls = 0;
  if (round.time + EPSILON < round.nextArrival) return;
  round.nextArrival += ARRIVAL_INTERVAL;
  if (round.citizens.length >= LAND_LIMIT) return;

  let tier = round.pendingTier;
  if (tier === null && round.absentRolls === 3) tier = round.tier;
  if (tier === null) {
    const roll = round.random();
    tier = roll < 0.55 ? 1 : roll < 0.85 ? 2 : 3;
    if (!available) round.absentRolls++;
  } else {
    round.pendingTier = null;
    round.absentRolls = 0;
  }
  const citizen = newCitizen(round, scene.entrance[0], tier, "arriving");
  round.citizens.push(citizen);
  round.arrival = { citizen, start: round.time };
}

export function stepRound(round, scene, dt, swim, sound, restDepth, destination) {
  if (round.mode !== "play") return;
  round.time += dt;
  const { fish } = round;
  const dx = destination ? destination.x - fish.x : swim.x;
  const dy = destination ? destination.y - fish.y : swim.y;
  const distance = Math.hypot(dx, dy);
  const travel = SWIM_SPEED * dt;
  const scale = destination && distance <= travel ? 1 : travel / (distance || 1);
  fish.y = clamp(fish.y + dy * scale, scene.swimTop, scene.swimBottom);
  fish.x = clamp(fish.x + dx * scale, scene.swimLeft(fish.y), scene.swimRight);
  if (Math.abs(dx) > EPSILON) fish.facing = Math.sign(dx);
  updateCitizens(round, scene, dt);
  if (round.carried) updateTow(round, scene, sound);
  for (const body of round.catches) updateCatch(round, scene, body, dt, sound, restDepth);
  updateCast(round, dt, sound);
  rollArrival(round, scene);
  round.effects = round.effects.filter(e => e.end > round.time);
}

export function toggleShop(round, scene) {
  if (round.mode === "shop" || round.mode === "dialogue") {
    round.mode = "play";
  } else if (round.mode === "play" && inside(round.fish, scene.shopZone)) {
    round.mode = round.hasLine ? "shop" : "dialogue";
  }
}

export function isShopReward(round) {
  return round.mode === "lineReward" || round.mode === "baitReward";
}

export function relocalizeShop(round, before, after) {
  if (round.hasLine || round.shopEntry === undefined) return;
  const entry = round.shopEntry;
  const progress = Math.min(1, round.shopReveal / before[entry].length);
  round.shopReveal = progress * after[entry].length;
}

export function stepShop(round, elapsed, sound, dialogue = SHOP_DIALOGUE) {
  if (isShopReward(round)) {
    round.rewardAge += elapsed;
    return;
  }
  if (round.mode !== "dialogue") return;
  const shopMessage = dialogue[round.shopEntry];
  if (round.shopReveal >= shopMessage.length) return;
  const before = Math.floor(round.shopReveal);
  round.shopReveal = Math.min(shopMessage.length, round.shopReveal + elapsed / 0.035);
  if (shopMessage.slice(before, Math.floor(round.shopReveal)).trim()) sound("shopText");
}

export function advanceShop(round, dialogue = SHOP_DIALOGUE) {
  if (round.mode === "lineReward") {
    round.rewardAge = 0;
    round.mode = "baitReward";
  } else if (round.mode === "baitReward") {
    round.rewardAge = 0;
    round.ownedItems.add("hamburguer");
    round.hasLine = true;
    round.mode = "play";
  } else if (round.mode === "dialogue") {
    const length = dialogue[round.shopEntry].length;
    if (round.shopReveal < length) round.shopReveal = length;
    else if (round.shopEntry === dialogue.length - 1) {
      round.rewardAge = 0;
      round.mode = "lineReward";
    } else {
      round.shopEntry++;
      round.shopReveal = 0;
    }
  }
}

export function buy(round, id, sound) {
  if (round.mode !== "shop") return;
  const item = SHOP_ITEMS.find(item => item.id === id);
  if (!item || round.ownedItems.has(id) || round.pearls < item.price) return;
  round.pearls -= item.price;
  round.ownedItems.add(id);
  if (item.tier) {
    round.tier = Math.max(round.tier, item.tier);
    return;
  }
  round.mode = "ascent";
  round.ascent = 0;
  round.cast = null;
  round.effects = [];
  round.pull = -Infinity;
  sound("balloon");
}

export function stepAscent(round, elapsed) {
  round.ascent = Math.min(3, round.ascent + elapsed);
  if (round.ascent === 3) round.mode = "win";
}
