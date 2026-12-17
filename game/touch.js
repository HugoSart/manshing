import { inside } from "./geometry.js";
import { EPSILON, canGrab, castClick, interactCatch, toggleShop } from "./round.js";

export function touchIntent(round, scene, point, cues, mouth, sound) {
  if (!point || round.mode !== "play") return null;
  const [bayX, bayY, bayWidth, bayHeight] = scene.bay;
  if (round.carried && inside(point, [bayX, bayY - 12, bayWidth, bayHeight + 24])) {
    return { kind: "sell", body: round.carried, destination: { x: bayX + bayWidth / 2, y: scene.swimBottom } };
  }
  if (round.cast?.state === "tug" && cues?.reel?.cast === round.cast &&
      cues.reel.bounds.some(bounds => inside(point, bounds))) {
    castClick(round, scene, point, mouth, sound);
    return null;
  }
  if (!round.carried) {
    let selected;
    let best = Infinity;
    for (const { body, bounds } of cues?.catches ?? []) {
      if (body.state !== "settled" || !inside(point, bounds)) continue;
      const distance = Math.hypot(point.x - body.x, point.y - body.y);
      if (distance <= best) {
        best = distance;
        selected = body;
      }
    }
    if (selected) return { kind: "grab", body: selected, destination: scene.swimTarget(selected) };
  }
  if (inside(point, scene.shopZone) || cues?.shop.some(bounds => inside(point, bounds))) {
    const [x, y] = scene.counter;
    return { kind: "shop", destination: { x, y } };
  }
  if (round.hasLine && (round.carried || !round.cast) && scene.castTarget(point)) {
    castClick(round, scene, point, mouth, sound);
    return null;
  }
  // Empty solid ground leaves the current touch intent in place.
  if (scene.solidGround(point)) return undefined;
  return { kind: "swim", destination: scene.swimTarget(point) };
}

export function finishTouchIntent(round, scene, intent) {
  const { fish } = round;
  const { kind, body, destination } = intent;
  const arrived = Math.hypot(fish.x - destination.x, fish.y - destination.y) <= EPSILON;
  if (kind === "grab") {
    if (round.carried || !round.catches.includes(body) || body.state !== "settled") return true;
    if (canGrab(fish, body)) {
      interactCatch(round, scene, body);
      return true;
    }
  } else if (kind === "shop" && inside(fish, scene.shopZone)) {
    toggleShop(round, scene);
    return true;
  } else if (kind === "sell") {
    if (round.carried !== body) return true;
    if (arrived && scene.inBay(body.x)) interactCatch(round, scene);
  }
  return arrived;
}
