import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { pointerAt, sceneGeometry, viewport } from "./geometry.js";
import { REEL, castClick, freshRound, interactCatch, nearestCatch, stepRound, toggleShop } from "./round.js";

const atlas = JSON.parse(readFileSync(new URL("../project/art/assets/atlas.json", import.meta.url)));
const scene = sceneGeometry(atlas);
const mouth = { x: 308, y: 125 };
const aim = { x: 200, y: 91 };
const still = { x: 0, y: 0 };
const rest = atlas.assets["beachgoers/beachgoer_body_b1_s1_settle"];
const depth = rest.sockets[0].ground[1] - rest.pivot[1];

function fixture() {
  const round = freshRound(scene);
  const events = [];
  function advance(seconds, move = still) {
    const frames = Math.round(seconds * 120);
    for (let i = 0; i < frames; i++) stepRound(round, scene, 1 / 120, move, e => events.push(e), depth);
  }
  const click = (point = aim) => castClick(round, scene, point, mouth);
  function until(predicate, limit = 6) {
    for (let i = 0; i < limit * 120 && !predicate(); i++) advance(1 / 120);
    assert.ok(predicate(), "condition reached within " + limit + "s");
  }
  return { round, events, advance, click, until };
}

test("integer fit, fractional fit, edge coordinates and inert bars", () => {
  for (const [width, height, w, h] of [[900, 500, 480, 270],
    [960, 540, 960, 540], [400, 240, 400, 225]]) {
    assert.deepEqual(viewport(width, height, 480, 270), [w, h]);
    const left = (width - w) / 2, top = (height - h) / 2;
    const map = (x, y) => pointerAt(x, y, { left, top, width: w, height: h }, 480, 270);
    assert.deepEqual(map(left + 200.5 * w / 480, top + 91.5 * h / 270), aim);
    assert.equal(map(left - 0.1, top), null);
    assert.equal(map(left + w, top), null);
    assert.equal(map(left, top + h), null);
  }
});

test("fresh round, normalized diagonal swimming and water bounds", () => {
  const { round, advance } = fixture();
  assert.equal(round.pearls, 0);
  assert.equal(round.tier, 1);
  assert.deepEqual(round.citizens.map(c => [c.state, c.tier]), [["walk", 1]]);
  const start = { ...round.fish };
  advance(0.2, { x: 1, y: 1 });
  assert.ok(Math.abs(Math.hypot(round.fish.x - start.x, round.fish.y - start.y) - 19.2) < 0.0001);
  advance(9, { x: -1, y: -1 });
  assert.equal(round.fish.y, scene.water + 13);
  assert.ok(round.fish.x >= scene.edgeAt(round.fish.y - 10) + 14);
  advance(9, { x: -1, y: 1 });
  assert.equal(round.fish.y, scene.floor - 11);
  assert.ok(round.fish.x < 240);
  assert.equal(freshRound(scene).time, 0);
});

test("sand-only casts, early clicks, two-second rest and no candidate retraction", () => {
  const { round, advance, click, until } = fixture();
  for (const bad of [null, { x: 71, y: 91 }, { x: 200, y: 87 }, { x: 200, y: 94 }]) click(bad);
  assert.equal(round.cast, null);
  round.citizens[0].state = "departing";
  click();
  const cast = round.cast;
  advance(1);
  click();
  assert.equal(round.cast, cast);
  assert.equal(cast.state, "rest");
  advance(1.3);
  assert.equal(cast.state, "rest");
  until(() => cast.state === "retract");
  assert.ok(round.time - 0.32 >= 2);
  until(() => round.cast === null);
  assert.equal(round.pearls, 0);
});

test("closest available walker is chosen once, ties favor arrival order, live tier is retained", () => {
  const { round, events, click, until } = fixture();
  const first = { x: 180, facing: -1, state: "walk", tier: 2 };
  const second = { x: 200, facing: 1, state: "walk", tier: 1 };
  const closer = { x: 190, state: "departing", tier: 1 };
  const farther = { x: 100, facing: -1, state: "walk", tier: 1 };
  round.citizens = [farther, first, second, closer];
  click({ x: 190, y: 91 });
  round.tier = 2;
  until(() => round.cast.state === "approach");
  // Place a later arrival right on the cast after target selection.
  round.citizens.push({ x: 190, facing: 1, state: "walk", tier: 1 });
  assert.equal(round.cast.citizen, first);
  until(() => round.cast.state === "tug");
  assert.deepEqual(events, ["tug"]);
  click();
  assert.equal(round.effects[0].label, "Requires Tier 2");
  assert.equal(round.catches.length, 0);
  assert.equal(round.pearls, 0);
});

test("miss, retry, pause, launch, tow, off-bay recovery and exactly one sale", () => {
  const { round, events, advance, click, until } = fixture();
  click();
  until(() => round.cast.state === "tug");
  Object.assign(round.fish, { x: 424, y: 214 });
  const time = round.time;
  toggleShop(round, scene);
  advance(3, { x: 1, y: 1 });
  click();
  interactCatch(round, scene);
  assert.equal(round.time, time);
  assert.equal(round.fish.x, 424);
  assert.equal(round.cast.state, "tug");
  toggleShop(round, scene);
  round.mode = "ascent";
  advance(2);
  click();
  assert.equal(round.time, time);
  assert.equal(round.cast.state, "tug");
  round.mode = "play";
  advance(1.24);
  assert.equal(round.cast.state, "tug");
  until(() => round.cast.state === "retract");
  assert.ok(round.time - time >= REEL);
  assert.equal(round.effects[0].label, "Too late");
  until(() => round.cast === null);
  click();
  until(() => round.cast.state === "tug");
  click();
  const body = round.catches[0];
  assert.equal(body.state, "launch");
  assert.notEqual(body.vx, 0);
  until(() => body.wet);
  assert.ok(body.angle > Math.PI);
  until(() => body.state === "bounce");
  assert.equal(nearestCatch(round), null);
  until(() => body.state === "settled");
  assert.ok(body.x >= 280 && body.x < 358);
  click();
  assert.ok(round.cast);
  until(() => round.cast === null);
  Object.assign(round.fish, { x: body.x + 1, y: body.y - 3, facing: 1 });
  const farther = { ...body, x: body.x + 15 };
  round.catches.unshift(farther);
  assert.equal(nearestCatch(round), body);
  interactCatch(round, scene);
  assert.equal(round.carried, body);
  click();
  assert.ok(round.effects.some(e => e.kind === "blocked"));
  interactCatch(round, scene);
  until(() => body.state === "settled");
  assert.equal(round.pearls, 0);
  round.catches.shift();
  interactCatch(round, scene);
  assert.equal(round.carried, body);
  advance(1, { x: 1, y: 0 });
  assert.ok(scene.inBay(body.x));
  assert.equal(round.pearls, 0);
  round.tier = 3;
  interactCatch(round, scene);
  until(() => round.pearls > 0);
  assert.equal(round.pearls, 4);
  assert.equal(round.stamp, round.time);
  assert.equal(round.catches.length, 0);
  assert.ok(round.effects.some(e => e.kind === "sale" && e.payout === 4));
  advance(1);
  assert.equal(round.pearls, 4);
  assert.deepEqual(events, ["tug", "tug", "splash", "sale"]);
});
