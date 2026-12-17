import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { inside, pointerAt, sceneGeometry, viewport } from "./geometry.js";
import {
  REEL, REEL_TRACK_WIDTH, SHOP_DIALOGUE, advanceShop, baitPosition, buy, castClick, catchPayout, freshRound, interactCatch,
  nearestCatch, relocalizeShop, stepAscent, stepRound, stepShop, toggleShop,
} from "./round.js";
import { panelButtons, worldRenderer } from "./render.js";
import { animationFrame, citizenAsset, citizenLayers, drawing } from "./art.js";
import { finishTouchIntent, touchIntent } from "./touch.js";
import { languages, loadLocale, locales, preferredLocale, saveLocale } from "./locales.js";

const atlas = JSON.parse(readFileSync(new URL("../project/art/assets/atlas.json", import.meta.url)));
const scene = sceneGeometry(atlas);
const mouth = { x: 308, y: 125 };
const aim = { x: 200, y: 91 };
const still = { x: 0, y: 0 };
const rest = atlas.assets["beachgoers/beachgoer_body_b1_s1_settle"];
const depth = rest.sockets[0].ground[1] - rest.pivot[1];

test("tutorial copy, fitting, and HUD hit targets across documented viewports", () => {
  const expectedEnglish = [
    "Click on the beach to throw the bait",
    "Tow the human into the $ bay to sell automatically",
    "Buy new baits to catch healthier humans",
    "HINT: If you do a perfect catch (catch while in the inner window), you get extra pearls.",
  ];
  for (const locale of ["en", "pt-BR", "es"]) {
    const copy = locales[locale].tutorial;
    if (locale === "en") assert.deepEqual(copy, expectedEnglish);
    const bounds = [128, 224];
    for (const entry of copy) {
      let line = "";
      for (const word of entry.split(" ")) {
        const candidate = line ? line + " " + word : word;
        const width = [...candidate.normalize("NFC")].reduce((sum, glyph) =>
          sum + (atlas.assets["ui/ui_font_9"].glyphs[glyph] ?? atlas.assets["ui/ui_font_9"].glyphs["?"])[4], 0);
        if (width > bounds[1]) { assert.ok(line.length); line = word; }
        else line = candidate;
      }
    }
  }
  const unlocked = { mode: "play", hasLine: true };
  const actions = panelButtons(unlocked, "en");
  assert.deepEqual(actions.map(({ id }) => id), ["menu", "tutorial"]);
  assert.deepEqual(actions.map(({ bounds: target }) => target), [[8, 174, 28, 28], [40, 174, 28, 28]]);
  for (const [width, height] of [[900, 500], [960, 540], [400, 240], [390, 844], [844, 390]]) {
    const [displayWidth, displayHeight] = viewport(width, height, scene.width, scene.height);
    for (const { bounds: [x, y, w, h] } of actions) {
      const clientX = (width - displayWidth) / 2 + (x + w / 2) * displayWidth / scene.width;
      const clientY = (height - displayHeight) / 2 + (y + h / 2) * displayHeight / scene.height;
      const point = pointerAt(clientX, clientY,
        { left: (width - displayWidth) / 2, top: (height - displayHeight) / 2, width: displayWidth, height: displayHeight },
        scene.width, scene.height);
      assert.ok(inside(point, [x, y, w, h]));
    }
  }
  const close = panelButtons({ mode: "tutorial", hasLine: true }, "en")[0];
  assert.equal(close.id, "tutorial-close");
  assert.equal(close.caption, "Close");
  assert.deepEqual(close.bounds, [292, 49, 64, 24]);
  for (const [width, height] of [[900, 500], [960, 540], [400, 240], [390, 844], [844, 390]]) {
    const [displayWidth, displayHeight] = viewport(width, height, scene.width, scene.height);
    const clientX = (width - displayWidth) / 2 + (close.bounds[0] + close.bounds[2] / 2) * displayWidth / scene.width;
    const clientY = (height - displayHeight) / 2 + (close.bounds[1] + close.bounds[3] / 2) * displayHeight / scene.height;
    const point = pointerAt(clientX, clientY, { left: (width - displayWidth) / 2, top: (height - displayHeight) / 2,
      width: displayWidth, height: displayHeight }, scene.width, scene.height);
    assert.ok(inside(point, close.bounds));
  }
});

function fixture(random = () => 0, hasLine = true) {
  const round = freshRound(scene, random);
  if (hasLine) {
    round.mode = "baitReward";
    advanceShop(round);
  }
  const events = [];
  function advance(seconds, move = still) {
    const frames = Math.round(seconds * 120);
    for (let i = 0; i < frames; i++) stepRound(round, scene, 1 / 120, move, e => events.push(e), depth);
  }
  const click = (point = aim) => castClick(round, scene, point, mouth, e => events.push(e));
  function until(predicate, limit = 6, move = still) {
    for (let i = 0; i < limit * 120 && !predicate(); i++) advance(1 / 120, move);
    assert.ok(predicate(), "condition reached within " + limit + "s");
  }
  return { round, events, advance, click, until };
}

test("hidden pearl sequence through the browser input, HUD and shop", async t => {
  const keys = new EventTarget();
  const canvas = new EventTarget();
  const document = Object.assign(new EventTarget(), { hidden: false, documentElement: {} });
  const description = { textContent: "", lang: "" };
  const labels = new Map();
  const digits = Object.entries(atlas.assets["ui/ui_font_9"].glyphs)
    .filter(([letter]) => /[0-9]/.test(letter));
  const frame = [];
  let now = 0, hud = "", drawnImages = [];
  const noop = () => {};
  function context(drawImage) {
    return new Proxy({ drawImage, getImageData: () => ({ data: [] }) }, {
      get: (target, name) => target[name] ?? noop,
    });
  }
  Object.assign(canvas, {
    width: scene.width, height: scene.height,
    style: {},
    getAttribute: name => labels.get(name) ?? "",
    setAttribute: (name, value) => labels.set(name, value),
    focus: () => { document.activeElement = canvas; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: scene.width, height: scene.height }),
    getContext: () => context((image, sx, sy, w, h, x, y) => {
      drawnImages.push({ src: image.src, sx, sy, w, h, x, y });
      if (y === 213 && image.src?.endsWith("/ui_font_9.png")) {
        hud += digits.find(([, glyph]) => glyph[0] === sx && glyph[1] === sy)?.[0] ?? "";
      }
    }),
  });
  const menu = Object.fromEntries(["menu", "tutorial", "tutorial-close", "resume", "reset", ...languages.map(({ id }) => "locale-" + id)].map(action => [action,
    Object.assign(new EventTarget(), {
      dataset: { action }, style: {}, hidden: true,
      setAttribute: (name, value) => labels.set(action + ":" + name, value),
      removeAttribute: name => labels.delete(action + ":" + name),
      focus() { document.activeElement = this; },
    }),
  ]));
  const elements = {
    canvas, "#screen": { requestFullscreen: () => setFullscreen(elements["#screen"]) },
    "#display": { style: {}, classList: { toggle: noop } },
    "#stage": { getBoundingClientRect: canvas.getBoundingClientRect },
    "#fullscreen": Object.assign(new EventTarget(), {
      style: {}, setAttribute: (name, value) => labels.set("fullscreen:" + name, value),
    }),
    "#fullscreen-art": { width: 194, height: 11, getContext: () => context(noop) },
    "#rotate-hint": {}, "#fullscreen-status": {},
    "#tutorial-description": description,
  };
  function setFullscreen(element) {
    document.fullscreenElement = element;
    document.dispatchEvent(new Event("fullscreenchange"));
  }
  Object.assign(keys, { innerWidth: scene.width, innerHeight: scene.height, screen: {} });
  Object.assign(document, {
    exitFullscreen: () => setFullscreen(null),
    querySelector: selector => elements[selector],
    querySelectorAll: () => Object.values(menu),
    createElement() {
      const sheet = {};
      sheet.getContext = () => context(image => { sheet.src = image.src; });
      return sheet;
    },
  });
  for (const [name, value] of Object.entries({
    window: keys, document, navigator: { languages: ["en-US"], userAgent: "" },
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    ResizeObserver: class { observe() {} },
    Image: class { async decode() {} },
    fetch: async () => ({ ok: true, json: async () => structuredClone(atlas) }),
    performance: { now: () => now },
    requestAnimationFrame: callback => { frame.push(callback); },
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }
  await import("./main.js");
  await new Promise(resolve => setImmediate(resolve));

  function dispatch(target, type, properties) {
    const event = new Event(type, { cancelable: true });
    for (const [name, value] of Object.entries(properties)) Object.defineProperty(event, name, { value });
    target.dispatchEvent(event);
    return event;
  }
  let keyboardTarget;
  const down = (key, repeat = false) =>
    dispatch(keys, "keydown", { key, repeat, timeStamp: now, target: keyboardTarget });
  const up = key => dispatch(keys, "keyup", { key });
  const tap = key => { down(key); up(key); };
  const type = (letters, interval = 0) => {
    for (const letter of letters) { tap(letter); now += interval; }
  };
  function draw(frames = 1) {
    for (let i = 0; i < frames; i++) {
      hud = "";
      drawnImages = [];
      now += 50;
      for (const callback of frame.splice(0)) callback(now);
    }
    return hud;
  }
  const move = (key, frames) => { down(key); draw(frames); up(key); };
  const click = (clientX, clientY) => {
    const pointer = { button: 0, isPrimary: true, pointerId: 1, clientX, clientY };
    dispatch(canvas, "pointerdown", pointer);
    dispatch(keys, "pointerup", pointer);
  };
  const activateControl = (id, type = "mouse") => {
    const control = menu[id];
    const left = parseFloat(control.style.left) * scene.width / 100;
    const top = parseFloat(control.style.top) * scene.height / 100;
    const width = parseFloat(control.style.width) * scene.width / 100;
    const height = parseFloat(control.style.height) * scene.height / 100;
    const clientX = left + width / 2, clientY = top + height / 2;
    if (type === "keyboard") { document.activeElement = control; dispatch(control, "click", { detail: 0 }); }
    else {
      dispatch(control, "pointerdown", { button: 0, isPrimary: true, pointerId: 2, pointerType: type === "touch" ? "touch" : "mouse" });
      dispatch(control, "click", { detail: 1, clientX, clientY });
    }
  };

  const code = "klapaucius";
  const fullscreen = elements["#fullscreen"];
  assert.equal(fullscreen.hidden, false);
  assert.equal(labels.get("fullscreen:aria-label"), "Toggle Full-Screen");
  assert.equal(labels.get("fullscreen:aria-pressed"), "false");
  keyboardTarget = document.activeElement = fullscreen;
  for (const key of ["Enter", " "]) {
    assert.equal(down(key).defaultPrevented, false, key);
    assert.equal(down(key, true).defaultPrevented, true, key);
    up(key);
  }
  assert.equal(down("Tab").defaultPrevented, false);
  fullscreen.dispatchEvent(new Event("click"));
  assert.equal(document.fullscreenElement, elements["#screen"]);
  draw();
  assert.equal(labels.get("fullscreen:aria-label"), "Toggle Full-Screen");
  assert.equal(labels.get("fullscreen:aria-pressed"), "true");
  document.exitFullscreen();
  draw();
  assert.equal(labels.get("fullscreen:aria-pressed"), "false");
  keyboardTarget = undefined;
  canvas.focus();
  assert.ok(!labels.get("aria-label").toLowerCase().includes(code));
  dispatch(menu["locale-pt-BR"], "click", { detail: 1, clientX: 240, clientY: 16 });
  assert.equal(document.documentElement.lang, "en");
  type(code + "kla");
  tap("Enter");
  assert.equal(fullscreen.hidden, true);
  fullscreen.dispatchEvent(new Event("click"));
  assert.equal(document.fullscreenElement, null);
  type("paucius");
  type("kla");
  assert.equal(draw(), "");
  move("d", 22);
  move("s", 18);
  tap("q");
  type(code);
  for (let i = 0; i < 12; i++) tap("Enter");
  type(code);
  tap("Enter");
  type(code);
  tap("Enter");
  assert.equal(draw(), "0");

  type("kla");
  tap("q");
  type(code);
  tap("q");
  type("paucius");
  type("kla");
  keys.dispatchEvent(new Event("blur"));
  type("paucius");
  type("klaxpaucius");
  type("klapauci", 1250);
  now++;
  type("us");
  type("k");
  down("l", true);
  type("apaucius");
  assert.equal(draw(), "0");

  type("kla");
  tap("Shift");
  type("KLAPAUCI", 1250);
  type("US");
  down("s", true);
  assert.equal(draw(), "100");
  type(code);
  assert.equal(draw(), "200");
  tap("q");
  click(310, 125);
  assert.equal(draw(), "125");
  tap("q");
  for (let i = 0; i < 4; i++) type(code);
  tap("q");
  click(310, 193);
  type(code);
  assert.equal(draw(), "25");
  assert.equal(draw(62), "");
  type(code + "kla");
  tap("Enter");
  tap("Enter");
  type("paucius");
  move("d", 22);
  move("s", 18);
  type(code);
  assert.equal(draw(), "");
  tap("q");
  for (let i = 0; i < 14; i++) tap("Enter");
  assert.equal(draw(), "100");

  assert.equal(labels.get("menu:aria-label"), "Menu");
  dispatch(menu.menu, "click", { detail: 0 });
  assert.equal(menu.menu.hidden, true);
  assert.equal(document.activeElement, menu.resume);
  assert.equal(labels.get("resume:aria-label"), "Resume");
  assert.equal(labels.get("reset:aria-label"), "Reset");
  assert.equal(fullscreen.hidden, false);
  fullscreen.dispatchEvent(new Event("click"));
  assert.equal(document.fullscreenElement, elements["#screen"]);
  dispatch(menu["locale-pt-BR"], "click", { detail: 0 });
  assert.equal(document.documentElement.lang, "pt-BR");
  assert.equal(labels.get("locale-pt-BR:aria-pressed"), "true");
  assert.equal(labels.get("resume:aria-label"), "Retomar");
  assert.equal(labels.get("fullscreen:aria-label"), "Alternar tela cheia");
  fullscreen.dispatchEvent(new Event("click"));
  assert.equal(document.fullscreenElement, null);
  click(310, 125);
  tap("q");
  assert.equal(draw(30), "100");
  dispatch(menu.resume, "click", { detail: 0 });
  assert.equal(fullscreen.hidden, true);
  assert.equal(document.activeElement, menu.menu);
  assert.equal(draw(), "100");
  dispatch(menu.menu, "click", { detail: 0 });
  dispatch(menu.reset, "click", { detail: 0 });
  assert.equal(document.activeElement, menu.menu);
  assert.equal(menu.resume.hidden, true);
  assert.equal(menu.tutorial.hidden, true);
  assert.equal(document.documentElement.lang, "pt-BR");
  assert.equal(draw(), "");
  move("d", 22);
  move("s", 18);
  tap("q");
  for (let i = 0; i < 14; i++) tap("Enter");
  assert.equal(draw(), "0");

  await t.test("gameplay hotkeys work after leaving the pause menu", () => {
    keyboardTarget = document.activeElement;
    for (const key of ["w", "a", "s", "d", "e"]) {
      assert.equal(down(key).defaultPrevented, true, key);
      up(key);
    }

    assert.equal(down("q").defaultPrevented, true);
    up("q");
    type(code);
    assert.equal(draw(), "0", "the shop is open");
    tap("q");
    type(code);
    assert.equal(draw(), "100", "play resumed");
    assert.equal(document.activeElement, menu.menu);
  });
  keyboardTarget = undefined;

  assert.equal(menu.menu.hidden, false);
  assert.equal(menu.tutorial.hidden, false);
  assert.equal(labels.get("tutorial:aria-label"), "Tutorial");
  assert.notDeepEqual(menu.menu.style, menu.tutorial.style);
  for (const [id, modality] of [["tutorial", "mouse"], ["tutorial-close", "keyboard"], ["tutorial", "touch"], ["tutorial-close", "mouse"]]) {
    activateControl(id, modality);
    draw();
    assert.equal(menu["tutorial-close"].hidden, id !== "tutorial");
    if (id === "tutorial") {
      assert.equal(document.activeElement, menu["tutorial-close"]);
      assert.equal(labels.get("tutorial-close:aria-label"), "Fechar");
      assert.equal(labels.get("tutorial-close:aria-describedby"), "tutorial-description");
      assert.equal(description.textContent, locales["pt-BR"].tutorial.join(". "));
      assert.equal(description.lang, "pt-BR");
      assert.ok(description.textContent.includes(locales["pt-BR"].tutorial.at(-1)));
    } else assert.equal(document.activeElement, menu.tutorial);
  }
  assert.equal(menu.tutorial.hidden, false);
  activateControl("menu"); draw();
  activateControl("reset"); draw();
  assert.equal(menu.tutorial.hidden, true);
});

test("locale preference order, explicit persistence, and unavailable storage", () => {
  for (const [preferences, expected] of [
    [[], "en"], [["fr-CA", "ja"], "en"], [["de", "es-MX", "pt-BR"], "es"],
    [["pt-PT", "en-CA"], "pt-BR"], [["en-GB", "es-AR"], "en"],
    [["fr", "PT"], "pt-BR"], [["es"], "es"],
  ]) assert.equal(preferredLocale(preferences), expected);

  const unavailable = () => { throw new Error("Storage denied"); };
  assert.equal(loadLocale(unavailable, ["es"]), "es");
  assert.doesNotThrow(() => saveLocale(unavailable, "en"));
  const storage = new Map([["manshing.locale", "invalid"]]);
  const access = () => ({ getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) });
  assert.equal(loadLocale(access, ["es"]), "es");
  saveLocale(access, "en");
  assert.equal(loadLocale(access, ["es"]), "en");
});

test("dialogue length and both reward gates follow the selected language between visits", () => {
  const { round } = fixture(() => 0, false);
  Object.assign(round.fish, { x: 424, y: 214 });
  let copy = locales.en;
  toggleShop(round, scene);
  stepShop(round, 0.5, () => {}, copy.dialogue);
  const progress = round.shopReveal / copy.dialogue[0].length;
  toggleShop(round, scene);
  relocalizeShop(round, copy.dialogue, locales.es.dialogue);
  copy = locales.es;
  toggleShop(round, scene);
  assert.equal(round.shopEntry, 0);
  assert.equal(round.shopReveal, progress * copy.dialogue[0].length);
  assert.equal(panelButtons(round, "es")[1].caption, copy.reveal);
  advanceShop(round, copy.dialogue);
  toggleShop(round, scene);
  relocalizeShop(round, copy.dialogue, locales["pt-BR"].dialogue);
  copy = locales["pt-BR"];
  toggleShop(round, scene);
  assert.equal(round.shopReveal, copy.dialogue[0].length);
  assert.equal(panelButtons(round, "pt-BR")[1].caption, copy.continue);
  advanceShop(round, copy.dialogue);
  for (let i = 1; i < copy.dialogue.length; i++) {
    stepShop(round, copy.dialogue[i].length * 0.035 + 1, () => {}, copy.dialogue);
    assert.equal(round.shopReveal, copy.dialogue[i].length);
    advanceShop(round, copy.dialogue);
  }
  assert.equal(round.mode, "lineReward");
  advanceShop(round, copy.dialogue);
  assert.equal(round.mode, "baitReward");
  assert.equal(round.hasLine, false);
  advanceShop(round, copy.dialogue);
  assert.equal(round.mode, "play");
  assert.equal(round.hasLine, true);
  assert.deepEqual([...round.ownedItems], ["hamburguer"]);
});

test("pixel fonts cover localized copy and draw a placeholder for unknown glyphs", () => {
  function strings(value) {
    if (typeof value === "string") return [value];
    if (typeof value === "function") return [value(500)];
    return Object.values(value).flatMap(strings);
  }
  const drawn = [];
  const { measure, text } = drawing({
    getContext: () => ({ drawImage: (...args) => drawn.push(args) }),
  }, { atlas, images: {} });
  for (const size of [7, 9, 14]) {
    const glyphs = atlas.assets["ui/ui_font_" + size].glyphs;
    for (const letter of [...strings(locales).join("") + strings(languages).join("")]) {
      assert.ok(glyphs[letter], `missing '${letter}' at size ${size}`);
    }
    assert.equal(measure("o\u0303", size), measure("õ", size));
    assert.equal(measure("🐟", size), measure("?", size));
    text("🐟", 0, 0, undefined, size);
    assert.deepEqual(drawn.pop().slice(1, 5), glyphs["?"].slice(0, 4));
  }
  const { round } = fixture();
  round.mode = "shop";
  for (const locale of Object.keys(locales)) {
    const actions = panelButtons(round, locale);
    assert.equal(actions.at(-1).caption, locales[locale].need(500));
    for (const { bounds: [, , width], caption, owned } of actions) {
      assert.ok(measure(caption) <= width - (owned ? 16 : 4), `${locale}: ${caption}`);
    }
  }
});

test("integer fit, fractional fit, edge coordinates and inert bars", () => {
  assert.deepEqual(viewport(800, 405, 480, 270, true), [720, 405]);
  assert.deepEqual(viewport(800, 405, 480, 270), [480, 270]);
  for (const [width, height, w, h] of [[900, 500, 480, 270],
    [960, 540, 960, 540], [400, 240, 400, 225]]) {
    assert.deepEqual(viewport(width, height, 480, 270), [w, h]);
    const left = (width - w) / 2, top = (height - h) / 2;
    const map = (x, y) => pointerAt(x, y, { left, top, width: w, height: h }, 480, 270);
    assert.deepEqual(map(left + 200.5 * w / 480, top + 91.5 * h / 270), aim);
    assert.equal(map(left - 0.1, top), null);
    assert.equal(map(left + w, top), null);
    assert.equal(map(left, top + h), null);
    const { round } = fixture();
    Object.assign(round.fish, { x: 424, y: 214 });
    toggleShop(round, scene);
    round.pearls = 500;
    const actions = panelButtons(round);
    const hit = (x, y) => {
      const point = map(left + x * w / 480, top + y * h / 270);
      return actions.find(action => !action.disabled && inside(point, action.bounds))?.id;
    };
    for (const { id, disabled, bounds: [x, y, bw, bh] } of actions) {
      assert.equal(hit(x + bw / 2, y + bh / 2), disabled ? undefined : id);
      assert.equal(hit(x - 0.5, y + bh / 2), undefined);
      assert.equal(hit(x + bw + 0.5, y + bh / 2), undefined);
      assert.equal(hit(x + bw / 2, y + bh + 0.5), undefined);
    }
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

test("fixed catalog, exact thresholds, and one-time purchases in either bait order", () => {
  const tiers = [["sneaker", 75, 2], ["brolex_watch", 150, 3]];
  for (const order of [tiers, [...tiers].reverse()]) {
    const { round, events } = fixture();
    const buyItem = id => buy(round, id, event => events.push(event));
    round.pearls = 500;
    toggleShop(round, scene);
    buyItem("sneaker");
    assert.equal(round.mode, "play");
    assert.equal(round.pearls, 500);
    Object.assign(round.fish, { x: 424, y: 214 });
    toggleShop(round, scene);
    const layout = () => panelButtons(round).map(({ id, bounds }) => [id, bounds]);
    const initialLayout = layout();
    assert.deepEqual(initialLayout.map(([id]) => id), ["close", "hamburguer", "sneaker", "brolex_watch", "balloon"]);
    const offer = id => panelButtons(round).find(action => action.id === id);
    assert.deepEqual([...round.ownedItems], ["hamburguer"]);
    assert.equal(offer("hamburguer").caption, "Bought");
    assert.equal(offer("hamburguer").disabled, true);
    for (const invalid of ["hamburguer", "upgrade", "constructor", "unknown", ["balloon"], undefined]) {
      buyItem(invalid);
      assert.equal(round.pearls, 500);
      assert.equal(round.mode, "shop");
      assert.deepEqual([...round.ownedItems], ["hamburguer"]);
    }
    let activeTier = 1;
    for (const [id, price, tier] of order) {
      round.pearls = 0;
      assert.equal(offer(id).price, price);
      assert.equal(offer(id).caption, "Need " + price);
      round.pearls = price - 1;
      assert.equal(offer(id).caption, "Need 1");
      assert.equal(offer(id).disabled, true);
      buyItem(id);
      assert.equal(round.pearls, price - 1);
      assert.equal(round.tier, activeTier);
      round.pearls++;
      assert.equal(offer(id).caption, "Buy");
      assert.equal(offer(id).disabled, false);
      buyItem(id);
      activeTier = Math.max(activeTier, tier);
      assert.equal(round.pearls, 0);
      assert.equal(round.tier, activeTier);
      assert.equal(round.mode, "shop");
      assert.equal(offer(id).caption, "Bought");
      assert.equal(offer(id).disabled, true);
      assert.deepEqual(layout(), initialLayout);
      round.pearls = 500;
      buyItem(id);
      assert.equal(round.pearls, 500);
      assert.equal(round.tier, activeTier);
    }
    assert.deepEqual([...round.ownedItems], ["hamburguer", ...order.map(([id]) => id)]);
    assert.deepEqual(events, []);
  }
});

test("touch swims to a reachable destination and takes only the selected action", () => {
  const { round, events } = fixture();
  const sound = event => events.push(event);
  let intent;
  const tap = (point, cues = null) => { intent = touchIntent(round, scene, point, cues, mouth, sound); };
  const tick = () => {
    stepRound(round, scene, 1 / 120, still, sound, depth, intent?.destination);
    if (intent && finishTouchIntent(round, scene, intent)) intent = null;
  };
  const arrive = () => {
    for (let i = 0; intent && i < 600; i++) tick();
    assert.equal(intent, null);
  };
  const counter = { x: 424, y: 220 };
  const water = { x: 350, y: 150 };
  tap(counter);
  for (let i = 0; i < 20; i++) tick();
  tap(water);
  arrive();
  tick();
  assert.equal(round.mode, "play");
  assert.deepEqual({ x: round.fish.x, y: round.fish.y }, water);

  tap({ x: 250, y: 165 });
  arrive();
  assert.ok(round.fish.y > 165, "nearest point on the sloping shore is deeper");
  assert.equal(round.fish.x, scene.swimLeft(round.fish.y));

  const first = { x: 310, y: 229, state: "settled", tier: 1, critical: false };
  const second = { ...first, x: 318, critical: true };
  round.catches = [first, second];
  Object.assign(round.fish, { x: 291, y: 216 });
  const cues = { shop: [], catches: [
    { body: first, bounds: [295, 220, 30, 18] }, { body: second, bounds: [303, 220, 30, 18] },
  ] };
  assert.equal(nearestCatch(round), first);
  tap({ x: 318, y: 230 }, cues);
  arrive();
  assert.equal(round.carried, second);
  tap(water);
  arrive();
  assert.equal(round.carried, second);
  tap(aim);
  assert.equal(round.cast, null);
  assert.equal(round.carried, second);
  // This point is inside both the bay tap area and shop zone.
  tap({ x: 404, y: 228 });
  arrive();
  assert.equal(round.mode, "play");
  assert.equal(round.carried, null);
  for (let i = 0; i < 120; i++) tick();
  assert.deepEqual(round.catches, [first]);
  assert.equal(round.pearls, 8);
  assert.equal(events.filter(e => e === "sale").length, 1);
  tap(counter);
  arrive();
  assert.equal(round.mode, "shop");
});

test("touch sale targets work from both sides and preserve the distinct counter", () => {
  const [left, top, width, height] = scene.bay;
  const center = left + width / 2;
  const marker = [center - 15, top - 35, 30, 30];
  const [x, y] = scene.counter;
  const counter = { x, y };
  const overlap = { x: left + width - 1, y };
  const stripe = { x: center, y: scene.floor };
  const cues = { sale: marker, shop: [marker] };

  for (const point of [overlap, stripe, { ...stripe, y: stripe.y + 1 }, { x: center, y: top - 20 }]) {
    for (const start of [left - 50, left + width + 50]) {
      const { round, events } = fixture();
      const body = { x: start, y: top - 24, state: "settled", tier: 2, critical: false };
      round.catches.push(body);
      Object.assign(round.fish, { x: body.x, y: body.y });
      interactCatch(round);
      assert.equal(touchIntent(round, scene, counter, cues, mouth).kind, "shop");
      const intent = touchIntent(round, scene, point, cues, mouth);
      assert.equal(intent.kind, "sell");
      for (let i = 0; i < 240; i++) {
        stepRound(round, scene, 1 / 120, still, e => events.push(e), depth, intent.destination);
        if (finishTouchIntent(round, scene, intent)) break;
      }
      assert.equal(round.pearls, 8);
      assert.equal(round.mode, "play");
      assert.equal(round.carried, null);
      assert.deepEqual(events, ["sale"]);
      assert.equal(touchIntent(round, scene, counter, cues, mouth).kind, "shop");
      assert.equal(touchIntent(round, scene, stripe, cues, mouth), undefined);
      assert.equal(touchIntent(round, scene, { x: center, y: top + height / 2 }, null, mouth).kind, "swim");
    }
  }
});

test("touch casts and reels only on a live rendered tug cue", () => {
  const { round, events, until, advance } = fixture(() => 0.99);
  const sound = event => events.push(event);
  const tap = (point, cues = null) => touchIntent(round, scene, point, cues, mouth, sound);
  assert.equal(tap(aim), null);
  const cast = round.cast;
  assert.equal(cast.from, mouth);
  assert.equal(tap(aim).kind, "swim");
  assert.equal(round.cast, cast);
  until(() => cast.state === "tug");
  const button = { x: 210, y: 56 };
  const cues = { reel: { cast, bounds: [[200, 50, 60, 24]] }, shop: [] };
  assert.equal(tap({ x: 330, y: 140 }, cues).kind, "swim");
  assert.equal(cast.state, "tug");
  advance(0.1);
  assert.equal(tap(button, cues), null);
  assert.equal(round.catches.length, 1);
  assert.equal(round.catches[0].critical, true);
  assert.equal(tap(button, cues).kind, "swim");
  assert.equal(round.catches.length, 1);
});

test("direct watch purchase preserves a paused tug and its launch bait", () => {
  const { round, events, advance, click, until } = fixture();
  click();
  until(() => round.cast.state === "tug");
  const cast = round.cast;
  const band = cast.criticalBand;
  const time = round.time;
  Object.assign(round.fish, { x: 424, y: 214 });
  toggleShop(round, scene);
  round.pearls = 150;
  buy(round, "brolex_watch", event => events.push(event));
  assert.equal(round.tier, 3);
  advance(2, { x: 1, y: 1 });
  click();
  assert.equal(round.time, time);
  assert.equal(round.cast, cast);
  assert.equal(cast.tier, 1);
  assert.equal(cast.criticalBand, band);
  toggleShop(round, scene);
  assert.equal(cast.criticalBand, band);
  advance(1.24);
  assert.equal(cast.state, "tug");
  click();
  assert.equal(round.catches[0].tier, 1);
  until(() => round.cast === null);
  click();
  assert.equal(round.cast.tier, 3);
});

test("shop introduction resumes and keeps casting locked through both starter rewards", () => {
  const { round, events, advance, click } = fixture(undefined, false);
  const reveal = (elapsed = 0.035) => stepShop(round, elapsed, event => events.push(event));
  click();
  assert.equal(round.cast, null);
  toggleShop(round, scene);
  reveal();
  assert.equal(round.mode, "play");
  assert.equal(round.shopReveal, 0);
  Object.assign(round.fish, { x: 424, y: 214 });
  toggleShop(round, scene);
  assert.equal(round.mode, "dialogue");
  round.pearls = 500;
  buy(round, "balloon", event => events.push(event));
  assert.equal(round.pearls, 500);
  assert.deepEqual(panelButtons(round).map(({ id }) => id), ["close", "advance"]);
  for (let i = 1; i <= 5; i++) {
    reveal();
    assert.equal(round.shopReveal, i);
  }
  assert.deepEqual(events, Array(4).fill("shopText"));
  advance(2, { x: 1, y: 0 });
  assert.equal(round.time, 0);
  assert.equal(round.fish.x, 424);

  assert.equal(SHOP_DIALOGUE.length, 6);
  SHOP_DIALOGUE.forEach((entry, index) => {
    reveal();
    const progress = round.shopReveal;
    toggleShop(round, scene);
    assert.equal(round.mode, "play");
    reveal();
    click();
    assert.equal(round.cast, null);
    toggleShop(round, scene);
    assert.equal(round.shopEntry, index);
    assert.equal(round.shopReveal, progress);
    advanceShop(round);
    assert.equal(round.mode, "dialogue");
    assert.equal(round.shopEntry, index);
    assert.equal(round.shopReveal, entry.length);
    reveal(10);
    assert.equal(round.shopEntry, index);
    advanceShop(round);
  });
  for (const mode of ["lineReward", "baitReward"]) {
    assert.equal(round.mode, mode);
    assert.equal(round.hasLine, false);
    assert.deepEqual([...round.ownedItems], []);
    assert.equal(round.rewardAge, 0);
    assert.deepEqual(panelButtons(round).map(({ id }) => id), ["advance"]);
    reveal(10);
    assert.equal(round.rewardAge, 10);
    advance(2);
    toggleShop(round, scene);
    click();
    buy(round, "balloon", event => events.push(event));
    assert.equal(round.time, 0);
    assert.equal(round.mode, mode);
    assert.equal(round.cast, null);
    assert.equal(round.pearls, 500);
    advanceShop(round);
  }

  assert.equal(round.mode, "play");
  assert.equal(round.hasLine, true);
  assert.deepEqual([...round.ownedItems], ["hamburguer"]);
  assert.equal(round.cast, null);
  click();
  assert.equal(round.cast.state, "travel");
  assert.equal(round.cast.tier, 1);
  toggleShop(round, scene);
  assert.equal(round.mode, "shop");
  assert.equal(panelButtons(round).length, 5);
  assert.equal(panelButtons(round)[1].caption, "Bought");
  const soundCount = events.length;
  reveal();
  advanceShop(round);
  assert.equal(round.mode, "shop");
  assert.equal(events.length, soundCount);
});

test("balloon works with any bait, freezes play, and resets ownership on a fresh round", () => {
  for (const baits of [[], [["sneaker", 75]], [["brolex_watch", 150], ["sneaker", 75]]]) {
    const { round, events, advance, click } = fixture();
    const buyBalloon = () => buy(round, "balloon", event => events.push(event));
    click();
    Object.assign(round.fish, { x: 424, y: 214 });
    toggleShop(round, scene);
    for (const [id, price] of baits) {
      round.pearls = price;
      buy(round, id, event => events.push(event));
    }
    assert.equal(panelButtons(round).at(-1).caption, "Need 500");
    round.pearls = 499;
    const balloon = panelButtons(round).at(-1);
    assert.equal(balloon.price, 500);
    assert.equal(balloon.caption, "Need 1");
    assert.equal(balloon.disabled, true);
    buyBalloon();
    assert.equal(round.mode, "shop");
    assert.equal(round.ownedItems.has("balloon"), false);
    assert.equal(round.pearls, 499);
    round.pearls++;
    assert.equal(panelButtons(round).at(-1).disabled, false);
    buyBalloon();
    buyBalloon();
    assert.equal(round.mode, "ascent");
    assert.equal(round.ascent, 0);
    assert.ok(round.ownedItems.has("balloon"));
    assert.equal(round.pearls, 0);
    assert.equal(round.cast, null);
    assert.deepEqual(round.effects, []);
    assert.deepEqual(events, ["balloon"]);
    const walker = { ...round.citizens[0] };
    stepAscent(round, 2.99);
    advance(3, { x: -1, y: 1 });
    assert.equal(round.mode, "ascent");
    assert.deepEqual(round.citizens[0], walker);
    assert.equal(round.fish.x, 424);
    assert.equal(round.time, 0);
    stepAscent(round, 0.02);
    assert.equal(round.mode, "win");
    const fresh = freshRound(scene);
    assert.deepEqual([fresh.time, fresh.tier, fresh.pearls], [0, 1, 0]);
    assert.deepEqual([...fresh.ownedItems], []);
    assert.equal(fresh.hasLine, false);
    assert.equal(fresh.rewardAge, 0);
    castClick(fresh, scene, aim, mouth, () => {});
    Object.assign(fresh.fish, { x: 424, y: 214 });
    toggleShop(fresh, scene);
    assert.equal(fresh.mode, "dialogue");
    assert.equal(fresh.shopEntry, 0);
    assert.equal(fresh.shopReveal, 0);
    assert.deepEqual(fresh.citizens.map(c => [c.state, c.tier]), [["walk", 1]]);
    assert.deepEqual([fresh.cast, fresh.carried, fresh.catches, fresh.effects], [null, null, [], []]);
    for (const _ of SHOP_DIALOGUE) {
      advanceShop(fresh);
      advanceShop(fresh);
    }
    assert.equal(fresh.mode, "lineReward");
    advanceShop(fresh);
    assert.equal(fresh.mode, "baitReward");
    assert.equal(fresh.hasLine, false);
    advanceShop(fresh);
    assert.equal(fresh.mode, "play");
    assert.equal(fresh.hasLine, true);
    assert.deepEqual([...fresh.ownedItems], ["hamburguer"]);
  }
});

test("invalid aim, early clicks, two-second rest and no candidate retraction", () => {
  const { round, events, advance, click, until } = fixture();
  for (const bad of [null, { x: 71, y: 91 }, { x: 300, y: 30 }, { x: 200, y: 94 }]) click(bad);
  assert.equal(round.cast, null);
  round.citizens[0].tier = 2;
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
  assert.equal(round.citizens[0].state, "walk");
  assert.deepEqual(round.effects, []);
  assert.deepEqual(events, []);
  assert.equal(round.pearls, 0);
});

test("mouse and scaled touch aim above the road and land at the exposed sand edge", () => {
  for (const [width, height, touch] of [[960, 540, false], [390, 844, true], [844, 390, true]]) {
    const [w, h] = viewport(width, height, scene.width, scene.height);
    const left = (width - w) / 2;
    const top = (height - h) / 2;
    const map = (x, y) => pointerAt(left + (x + 0.5) * w / scene.width,
      top + (y + 0.5) * h / scene.height, { left, top, width: w, height: h }, scene.width, scene.height);
    const { round, click, advance, until, events } = fixture();
    const aimAt = (x, y) => {
      const point = map(x, y);
      if (touch) return touchIntent(round, scene, point, null, mouth, e => events.push(e));
      return click(point);
    };
    aimAt(71, 88);
    assert.equal(round.cast, null);
    aimAt(72, 88);
    assert.equal(round.cast?.x, 72);
    assert.equal(round.cast?.y, 88);
    round.cast = null;

    for (const y of [64, 24]) {
      aimAt(71, y);
      const cast = round.cast;
      assert.deepEqual(baitPosition(round, mouth), mouth);
      advance(0.325);
      const falling = baitPosition(round, mouth);
      assert.equal(falling.x, 71);
      assert.ok(Math.abs(falling.y - y) < 0.1);
      advance(0.1);
      assert.ok(baitPosition(round, mouth).y > falling.y);
      until(() => cast.state === "retract");
      assert.deepEqual(baitPosition(round, mouth), { x: 71, y: 86 });
      assert.equal(cast.citizen, undefined);
      until(() => round.cast === null);
    }
    assert.deepEqual(events, []);
    assert.equal(round.catches.length, 0);

    aimAt(278, 32);
    const cast = round.cast;
    until(() => cast.state === "rest");
    const landed = baitPosition(round, mouth);
    assert.deepEqual({ x: landed.x, y: landed.y }, { x: 278, y: 93 });
    advance(1.9);
    assert.equal(cast.state, "rest");
    until(() => cast.state === "tug");
    assert.deepEqual(events, ["tug"]);
  }
});

test("empty bank and seabed taps preserve idle, swim and pending shop intent", () => {
  const { round } = fixture();
  const sound = () => {};
  const initial = { ...round.fish };
  let intent = null;
  function tap(point) {
    const next = touchIntent(round, scene, point, null, mouth, sound);
    if (next !== undefined) intent = next;
  }
  function tick() {
    stepRound(round, scene, 1 / 120, still, sound, depth, intent?.destination);
    if (intent && finishTouchIntent(round, scene, intent)) intent = null;
  }
  const ground = [{ x: 256, y: 145 }, { x: 300, y: 238 }, { x: 300, y: 257 }];
  for (const point of ground) {
    tap(point);
    tick();
    assert.deepEqual(round.fish, initial);
    assert.equal(intent, null);
  }
  for (const [point, mode] of [[{ x: 258, y: 145 }, "play"], [{ x: 424, y: 220 }, "shop"]]) {
    tap(point);
    const pending = intent;
    assert.ok(pending);
    tick();
    for (const point of ground) {
      tap(point);
      assert.equal(intent, pending);
      tick();
    }
    for (let i = 0; intent && i < 600; i++) tick();
    assert.equal(intent, null);
    assert.equal(round.mode, mode);
    if (mode === "play") {
      const { x, y } = pending.destination;
      assert.deepEqual({ x: round.fish.x, y: round.fish.y }, { x, y });
      const stopped = { ...round.fish };
      tick();
      assert.deepEqual(round.fish, stopped);
    }
  }
});

test("closest compatible walker wins, ties favor arrival order, and upgrades preserve cast eligibility", () => {
  const { round, events, advance, click, until } = fixture();
  const opening = round.citizens[0];
  const first = { ...opening, x: 125 };
  const second = { ...first };
  const closer = { ...opening, x: 156, tier: 2 };
  const farther = { ...opening, x: 100 };
  round.citizens = [farther, first, second, closer];
  click();
  advance(1);
  Object.assign(round.fish, { x: 424, y: 214 });
  toggleShop(round, scene);
  round.pearls = 151;
  buy(round, "brolex_watch", event => events.push(event));
  assert.equal(round.tier, 3);
  assert.equal(round.pearls, 1);
  advance(3);
  toggleShop(round, scene);
  until(() => round.cast.state === "approach");
  assert.ok(Math.abs(closer.x - aim.x) < Math.abs(first.x - aim.x));
  assert.equal(closer.state, "walk");
  // Place a later arrival right on the cast after target selection.
  round.citizens.push({ ...opening, x: aim.x });
  assert.equal(round.cast.citizen, first);
  until(() => round.cast.state === "tug");
  assert.deepEqual(events, ["tug"]);
  assert.equal(round.cast.citizen, first);
  advance(0.31);
  click();
  assert.equal(round.catches[0].tier, 1);
  assert.deepEqual(round.effects, []);
  assert.equal(round.pearls, 1);
  until(() => round.cast === null);
  click();
  assert.equal(round.cast.tier, 3);
});

test("critical bands reach both interior extremes and change on consecutive tugs", () => {
  const timer = atlas.assets["ui/ui_reel_timer"];
  assert.equal(REEL_TRACK_WIDTH, timer.fill[2]);
  assert.equal(REEL * 1000, timer.total_ms);
  for (const [tier, width] of [[1, 10], [2, 7], [3, 4]]) {
    const last = REEL_TRACK_WIDTH - width;
    const almostOne = 1 - Number.EPSILON;
    const rolls = [0, 0, almostOne, almostOne, 0];
    let draws = 0;
    const { round, click, until } = fixture(() => {
      const roll = draws++ === 0 ? 0 : rolls.shift();
      assert.notEqual(roll, undefined, "one random draw per tug");
      return roll;
    });
    round.nextArrival = Infinity;
    round.tier = 3;
    const walker = round.citizens[0];
    walker.tier = tier;
    for (const [index, left] of [0, 1, last, last - 1, 0].entries()) {
      click();
      until(() => round.cast.state === "approach");
      assert.equal(draws, index + 1);
      until(() => round.cast.state === "tug");
      assert.equal(draws, index + 2);
      assert.equal(round.cast.tier, 3);
      assert.equal(round.cast.citizen, walker);
      assert.deepEqual(round.cast.criticalBand, { left, right: left + width });
      until(() => round.cast === null);
      assert.equal(round.effects[0].kind, "failure");
    }
  }
});

test("critical feedback follows the painted tick column through a shop pause", t => {
  const fills = [];
  const noop = () => {};
  const context = new Proxy({
    fillRect(x, y, width, height) { fills.push([x, y, width, height, this.fillStyle]); },
  }, { get: (target, name) => target[name] ?? noop });
  const canvas = { getContext: () => context };
  const document = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { createElement: () => ({ getContext: () => ({ drawImage: noop, fillRect: noop }) }) },
  });
  t.after(() => {
    if (document) Object.defineProperty(globalThis, "document", document);
    else delete globalThis.document;
  });
  const cases = [
    { roll: 0.5, left: 18, reels: [[28, 28, false], [27.51, 28, false], [27.49, 27, true],
      [23, 23, true], [18, 18, true], [17.99, 18, true], [17.51, 18, true], [17.49, 17, false]] },
    { roll: 0.99, left: 36, reels: [[46, 46, false], [45.51, 46, false], [45.49, 45, true]] },
    { roll: 0, left: 0, reels: [[0.01, 0, true]] },
  ];
  for (const { roll, left, reels } of cases) for (const [edge, tick, critical] of reels) {
    const { round, events, advance, click, until } = fixture(() => roll);
    click();
    advance(1);
    click();
    assert.deepEqual(round.effects, []);
    assert.deepEqual(events, []);
    until(() => round.cast.state === "tug");
    const cast = round.cast;
    const band = cast.criticalBand;
    assert.deepEqual(band, { left, right: left + 10 });
    round.time = cast.since + REEL * (1 - edge / REEL_TRACK_WIDTH);
    const time = round.time;
    Object.assign(round.fish, { x: 424, y: 214 });
    const render = worldRenderer(canvas, { atlas, images: {} }, scene);
    function checkTimer() {
      fills.length = 0;
      const { reel } = render(round, null, false, null, false);
      const [px, py, width] = reel.bounds[1];
      const x = px + Math.floor((width - 48) / 2) + 1;
      assert.deepEqual(fills.filter(([, y, w, h, color]) =>
        (y === py + 14 || y === py + 18) && w === 1 && h === 2 && color === "#F5F8EB"), [
        [x + tick, py + 14, 1, 2, "#F5F8EB"], [x + tick, py + 18, 1, 2, "#F5F8EB"],
      ]);
      assert.deepEqual(fills.find(([, y, , h, color]) => y === py + 16 && h === 2 && color === "#FFD17A"),
        [x + left, py + 16, 10, 2, "#FFD17A"]);
    }
    checkTimer();
    toggleShop(round, scene);
    advance(2);
    click();
    assert.equal(round.time, time);
    assert.equal(round.cast.criticalBand, band);
    assert.deepEqual(events, ["tug"]);
    toggleShop(round, scene);
    assert.equal(round.cast.criticalBand, band);
    checkTimer();
    click();
    click();
    assert.equal(round.catches.length, 1);
    assert.equal(round.catches[0].critical, critical);
    assert.deepEqual(events, critical ? ["tug", "critical"] : ["tug"]);
    assert.deepEqual(round.effects.map(e => e.kind), critical ? ["critical"] : []);
    advance(0.9);
    assert.equal(round.effects.some(e => e.kind === "critical"), critical);
    advance(0.2);
    assert.equal(round.effects.some(e => e.kind === "critical"), false);
    assert.equal(round.mode, "play");
  }
});

test("the leftmost band stays critical until the 1.25-second window expires", () => {
  for (const resolve of ["before expiry", "click at expiry", "step to expiry"]) {
    const { round, events, click, until } = fixture();
    click();
    until(() => round.cast.state === "tug");
    assert.equal(round.cast.criticalBand.left, 0);
    if (resolve === "before expiry") {
      stepRound(round, scene, REEL - 0.001, still, event => events.push(event), depth);
      click();
      assert.equal(round.catches[0].critical, true);
      assert.deepEqual(events, ["tug", "critical"]);
      continue;
    }
    if (resolve === "click at expiry") {
      round.time = round.cast.since + REEL;
      click();
    } else {
      stepRound(round, scene, REEL, still, event => events.push(event), depth);
    }
    assert.equal(round.cast.state, "retract");
    assert.equal(round.effects[0].kind, "failure");
    assert.equal(round.catches.length, 0);
    assert.deepEqual(events, ["tug"]);
    click();
    assert.equal(round.effects.length, 1);
  }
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
  interactCatch(round);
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
  assert.ok(Math.abs(round.time - time - REEL) < 1e-9);
  assert.equal(round.effects[0].kind, "failure");
  until(() => round.cast === null);
  click();
  until(() => round.cast.state === "tug");
  advance(1.15);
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
  until(() => round.cast === null);
  Object.assign(round.fish, { x: body.x + 1, y: body.y - 3, facing: 1 });
  const farther = { ...body, x: body.x + 15 };
  round.catches.unshift(farther);
  assert.equal(nearestCatch(round), body);
  interactCatch(round);
  assert.equal(round.carried, body);
  click();
  assert.ok(round.effects.some(e => e.kind === "blocked"));
  interactCatch(round);
  until(() => body.state === "settled");
  assert.equal(round.pearls, 0);
  round.catches.shift();
  interactCatch(round);
  assert.equal(round.carried, body);
  round.tier = 3;
  until(() => round.carried === null, 2, { x: 1, y: 0 });
  assert.ok(inside(body, scene.bay));
  assert.equal(round.pearls, 8);
  assert.equal(round.stamp, round.time);
  assert.equal(round.catches.length, 0);
  assert.ok(round.effects.some(e => e.kind === "sale" && e.payout === 8));
  advance(1);
  assert.equal(round.pearls, 8);
  assert.deepEqual(events, ["tug", "tug", "critical", "splash", "sale"]);
});

test("arrival weights use all three tiers at their exact boundaries", () => {
  for (const [roll, tier] of [[0, 1], [0.549, 1], [0.55, 2], [0.849, 2], [0.85, 3], [0.999, 3]]) {
    const { round, advance } = fixture(() => roll);
    advance(6 - 1 / 120);
    assert.equal(round.citizens.length, 1);
    advance(1 / 120);
    const passenger = round.citizens[1];
    assert.equal(passenger.tier, tier);
    assert.equal(passenger.state, "arriving");
    const approach = tier === 3 ? 0.75 : 0.675;
    const departure = tier === 3 ? 0.5 : 0.45;
    advance(approach + 0.3 - 1 / 120);
    assert.equal(passenger.state, "arriving");
    advance(1 / 120);
    assert.equal(passenger.state, "walk");
    assert.equal(passenger.x, scene.entrance[0]);
    advance(departure - 1 / 120);
    assert.equal(round.arrival.citizen, passenger);
    advance(1 / 120);
    assert.equal(round.arrival, null);
  }
});

test("direct watch purchase guarantees a Tier 3 arrival through pause and cap", () => {
  let draws = 0;
  const { round, advance } = fixture(() => { draws++; return 0; });
  const opening = round.citizens[0];
  round.citizens.push(...["arriving", "walk", "double_take", "reach", "departing"].map(state =>
    ({ ...opening, x: state === "departing" ? scene.entrance[0] + 42 * 7 : opening.x, state })));
  Object.assign(round.fish, { x: 424, y: 214 });
  toggleShop(round, scene);
  round.pearls = 150;
  buy(round, "brolex_watch", () => {});
  assert.equal(round.tier, 3);
  assert.equal(round.ownedItems.has("sneaker"), false);
  advance(9);
  assert.equal(round.time, 0);
  assert.equal(draws, 1);
  toggleShop(round, scene);
  advance(6);
  assert.equal(round.citizens.length, 6);
  assert.equal(draws, 1);
  assert.equal(round.absentRolls, 0);
  advance(6);
  assert.equal(round.citizens.at(-1).tier, 3);
  assert.equal(draws, 2);
  // Leave room for another roll, with the newly equipped tier now available.
  round.citizens.shift();
  advance(6);
  assert.equal(round.citizens.at(-1).tier, 1);
  assert.equal(draws, 4);
});

test("three eligible weighted rolls without an equipped-tier walker force the fourth", () => {
  let draws = 0;
  const { round, advance } = fixture(() => { draws++; return 0.6; });
  round.citizens.length = 0;
  advance(18);
  assert.deepEqual(round.citizens.map(c => c.tier), [2, 2, 2]);
  assert.equal(draws, 7);
  advance(6);
  assert.equal(round.citizens.at(-1).tier, 1);
  assert.equal(draws, 8);
  advance(6);
  assert.equal(round.citizens.at(-1).tier, 2);
});

test("shop pauses vehicle and passenger progress and keeps the next six-second tick", () => {
  let draws = 0;
  const { round, advance } = fixture(() => { draws++; return 0.9; });
  advance(6.25);
  const arrival = round.arrival;
  const passenger = arrival.citizen;
  const pause = () => {
    const time = round.time;
    const pose = { ...passenger };
    Object.assign(round.fish, { x: 424, y: 214 });
    toggleShop(round, scene);
    assert.equal(round.mode, "shop");
    advance(12);
    toggleShop(round, scene);
    assert.equal(round.mode, "play");
    assert.equal(round.time, time);
    assert.equal(round.arrival, arrival);
    assert.deepEqual(passenger, pose);
    assert.equal(draws, 3);
  };
  pause();
  advance(0.65);
  assert.equal(passenger.state, "arriving");
  pause();
  advance(0.15 - 1 / 120);
  assert.equal(passenger.state, "arriving");
  advance(1 / 120);
  assert.equal(passenger.state, "walk");
  assert.equal(passenger.x, scene.entrance[0]);

  advance(12 - 7.05 - 1 / 120);
  assert.equal(round.arrival, null);
  assert.equal(round.citizens.length, 2);
  assert.equal(draws, 3);
  advance(1 / 120);
  assert.equal(round.citizens.length, 3);
  assert.equal(round.arrival.citizen, round.citizens[2]);
  assert.equal(draws, 5);
});

test("arrivals cannot take bait and beach time pauses during approach and tug", () => {
  const { round, advance, click, until } = fixture(() => 0.9);
  const opening = round.citizens[0];
  advance(3.8);
  opening.state = "departing";
  click({ x: 75, y: 91 });
  until(() => round.cast.state === "retract");
  assert.equal(round.citizens.at(-1).state, "arriving");
  until(() => round.cast === null);
  advance(1);
  const walker = round.citizens.find(c => c !== opening);
  round.tier = walker.tier;
  click({ x: 125, y: 91 });
  until(() => round.cast.state === "approach");
  const walkTime = walker.walkTime;
  until(() => round.cast.state === "tug");
  until(() => round.cast.state === "retract");
  assert.equal(walker.walkTime, walkTime);
  assert.equal(round.effects[0].kind, "failure");
  until(() => walker.state === "departing", 20);
  assert.ok(Math.abs(walker.walkTime - 18) < 1 / 120);
  until(() => !round.citizens.includes(walker));
  assert.equal(walker.x, scene.entrance[0]);
});

test("ordinary and critical catches preserve their art and pay once on tow entry", () => {
  for (const [tier, delay, payout] of [[1, 0.5, 4], [2, 0.5, 8], [3, 0.5, 16],
    [1, 0.05, 8], [2, 0.05, 16], [3, 0.05, 32]]) {
    const { round, advance, click, until } = fixture(() => 0.99);
    const walker = round.citizens[0];
    walker.tier = tier;
    round.tier = 3;
    click();
    until(() => round.cast.state === "tug");
    advance(delay);
    const active = round.citizens.length;
    click();
    assert.equal(round.citizens.length, active - 1);
    const body = round.catches[0];
    const identity = ({ tier, appearance, outfit }) => [tier, appearance, outfit];
    assert.deepEqual(identity(body), identity(walker));
    until(() => body.state === "settled");
    Object.assign(round.fish, { x: body.x, y: body.y, facing: 1 });
    interactCatch(round);
    assert.equal(round.carried, body);
    round.tier = 1;
    Object.assign(round.fish, { x: scene.bay[0] + 30, y: 214 });
    advance(1 / 120);
    assert.ok(inside(body, scene.bay));
    assert.deepEqual(identity(body), identity(walker));
    assert.equal(catchPayout(body), payout);
    assert.equal(round.pearls, payout);
    assert.equal(round.catches.length, 0);
    advance(3);
    assert.equal(round.pearls, payout);
  }
});

test("sale rectangle ends where the two-pixel floor stripe begins", () => {
  assert.deepEqual(scene.bay, [358, 181, 48, 57]);
  assert.deepEqual(scene.bayStripe, [358, 238, 48, 2]);
  for (const [x, y, expected] of [
    [358, 181, true], [405, 237, true],
    [357, 181, false], [406, 181, false],
    [358, 180, false], [358, 238, false], [405, 239, false],
  ]) {
    assert.equal(inside({ x, y }, scene.bay), expected, `sale rectangle at (${x}, ${y})`);
  }
});

test("only a towed human entering the sale rectangle earns a payout", () => {
  const [left, top] = scene.bay;
  const { round, events, advance } = fixture();
  const body = { x: left - 25, y: top - 1, state: "settled", tier: 1, critical: false };
  const fresh = { x: left + 4, y: top - 1, state: "launch", vx: 0, vy: 150, wet: true, angle: 0 };
  round.catches.push(body, fresh);
  Object.assign(round.fish, { x: body.x, y: body.y - 4, facing: 1 });
  interactCatch(round);
  advance(0.5, { x: 1, y: 0 });
  assert.ok(inside(fresh, scene.bay));
  assert.equal(round.pearls, 0, "a tow one pixel above the bay and a fresh reel inside earn zero");
  assert.equal(round.carried, body);
  advance(0.5, { x: -1, y: 0 });
  advance(8 / 120, { x: 0, y: 1 });
  advance(0.375, { x: 1, y: 0 });
  assert.ok(inside(round.fish, scene.bay));
  assert.ok(body.x < left);
  assert.equal(round.pearls, 0, "fish arrival leaves the trailing human outside");
  advance(0.2, { x: 1, y: 0 });
  assert.equal(round.pearls, 4);
  assert.equal(round.carried, null);
  assert.deepEqual(round.catches, [fresh]);
  advance(0.4, { x: -1, y: 0 });
  advance(0.4, { x: 1, y: 0 });
  assert.equal(round.pearls, 4);
  assert.equal(events.filter(event => event === "sale").length, 1);
});

test("a released catch settles inside the bay and can be recovered and sold once", () => {
  for (const touch of [false, true]) {
    const { round, events, advance, until } = fixture();
    const body = { x: 368, y: 174, state: "settled", tier: 1, critical: false };
    Object.assign(round.fish, { x: 390, y: 170, facing: 1 });
    round.catches.push(body);
    interactCatch(round);
    advance(1 / 120);
    assert.equal(round.carried, body);
    assert.equal(inside(body, scene.bay), false);
    interactCatch(round);
    assert.equal(body.state, "released");
    until(() => body.state === "settled");
    assert.ok(inside(body, scene.bay));
    assert.equal(round.pearls, 0);
    assert.deepEqual(events, []);

    Object.assign(round.fish, { x: 350, y: 217, facing: 1 });
    if (touch) {
      const cues = { catches: [{ body, bounds: [353, body.y - 8, 30, 18] }] };
      const grab = touchIntent(round, scene, body, cues, mouth);
      assert.equal(grab.kind, "grab");
      assert.equal(finishTouchIntent(round, scene, grab), true);
    } else interactCatch(round);
    assert.equal(round.carried, body);
    assert.equal(round.pearls, 0);

    until(() => round.carried === null, 2, { x: 1, y: 0 });
    assert.ok(inside(body, scene.bay));
    assert.deepEqual(round.catches, []);
    advance(0.5, { x: -1, y: 0 });
    advance(0.5, { x: 1, y: 0 });
    assert.equal(round.pearls, 4);
    assert.deepEqual(events, ["sale"]);
  }
});

test("each available appearance has aligned layers through the full catch", () => {
  for (let choice = 0; choice < 12; choice++) {
    const citizen = freshRound(scene, () => choice / 12).citizens[0];
    for (const tier of [1, 2, 3]) {
      for (const clip of ["step_out", "walk", "double_take", "reach", "slip", "launch", "tumble", "settle", "carry"]) {
        const body = atlas.assets[citizenAsset("body", clip, citizen.appearance)];
        for (const layer of citizenLayers({ ...citizen, tier })) {
          const overlay = atlas.assets[citizenAsset(layer, clip, citizen.appearance)];
          for (const field of ["cell", "pivot", "frames", "frame_ms"]) {
            assert.deepEqual(overlay[field], body[field]);
          }
        }
      }
    }
  }
  const rotor = atlas.assets["vehicles/vehicle_helicopter_rotor"];
  assert.deepEqual([0.03, 0.09, 0.15].map(age => animationFrame(rotor, age)), [0, 1, 0]);
});
