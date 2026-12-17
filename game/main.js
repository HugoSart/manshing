import { inside, pointerAt, sceneGeometry } from "./geometry.js";
import { BAITS, advanceShop, buy, castClick, freshRound, interactCatch, isShopReward, relocalizeShop, stepAscent, stepRound, stepShop, toggleShop } from "./round.js";
import { fishPose, loadArt } from "./art.js";
import { fullscreenBounds, fullscreenRenderer, menuTitle, panelButtons, worldRenderer } from "./render.js";
import { finishTouchIntent, touchIntent } from "./touch.js";
import { loadLocale, locales, saveLocale } from "./locales.js";
import { setupDisplay } from "./display.js";

function gameAudio() {
  let context;
  let shopTone;
  function stopShopText() {
    shopTone?.disconnect();
    shopTone = null;
  }
  return {
    stopShopText,
    unlock() {
      if (!window.AudioContext) return;
      context ??= new AudioContext();
      if (context.state === "suspended") context.resume().catch(() => {});
    },
    play(event) {
      if (context?.state !== "running") return;
      const now = context.currentTime;
      const text = event === "shopText";
      const notes = event === "tug" ? [1050] : event === "sale" ? [660, 990, 1320] :
        event === "critical" ? [523, 659, 784, 1047, 1568] : event === "balloon" ? [540] : text ? [420] : [];
      for (const [index, frequency] of notes.entries()) {
        const start = now + index * 0.055;
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.type = "triangle";
        tone.frequency.value = frequency;
        if (event === "balloon") {
          tone.frequency.exponentialRampToValueAtTime(1650, start + 0.04);
          tone.frequency.exponentialRampToValueAtTime(830, start + 0.13);
        }
        gain.gain.setValueAtTime(text ? 0.04 : 0.075, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + (text ? 0.022 : 0.14));
        tone.connect(gain).connect(context.destination);
        tone.start(start);
        tone.stop(start + (text ? 0.026 : 0.15));
        if (text) {
          stopShopText();
          shopTone = tone;
        }
      }
      if (event === "splash") {
        const buffer = context.createBuffer(1, Math.ceil(0.21 * context.sampleRate), context.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 2 * 0.22;
        }
        const source = context.createBufferSource();
        const filter = context.createBiquadFilter();
        source.buffer = buffer;
        filter.frequency.setValueAtTime(2800, now);
        filter.frequency.exponentialRampToValueAtTime(550, now + 0.21);
        source.connect(filter).connect(context.destination);
        source.start();
      }
    },
  };
}

const canvas = document.querySelector("canvas");
const menuControls = [...document.querySelectorAll("#round-menu button[data-action]")];
const tutorialDescription = document.querySelector("#tutorial-description");
const storage = () => window.localStorage;
let locale = loadLocale(storage, navigator.languages?.length ? navigator.languages : [navigator.language || "en"]);
document.documentElement.lang = locale;
async function start() {
  const art = await loadArt();
  const scene = sceneGeometry(art.atlas);
  let round = { mode: "menu" };
  const render = worldRenderer(canvas, art, scene);
  const drawFullscreen = fullscreenRenderer(document.querySelector("#fullscreen-art"), art);
  drawFullscreen(locales[locale].fullscreen);
  const audio = gameAudio();
  const rest = art.atlas.assets["beachgoers/beachgoer_body_b1_s1_settle"];
  const restDepth = rest.sockets[0].ground[1] - rest.pivot[1];
  const pressed = new Set();
  const controls = new Set(["w", "a", "s", "d", "e", "q"]);
  const key = event => event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const pearlCode = "klapaucius";
  let pearlCodeIndex = 0;
  let pearlCodeStarted = 0;
  let pointer = null;
  let pointerPress = null;
  let menuPress = null;
  let touchPress = null;
  let intent = null;
  let cues = null;
  let touch = window.matchMedia?.("(any-pointer: coarse)").matches ?? false;
  let keyPress = null;
  let carry = 0;
  let previous = performance.now();
  const currentActions = () => panelButtons(round, locale);
  let canvasLabel;
  const display = setupDisplay(canvas, () => locales[locale], () => {
    // DOM menu clicks validate the original button against its current bounds.
    pointer = pointerPress = keyPress = null;
    touchPress = cues = null;
  });

  function positionControl(control, [x, y, w, h]) {
    Object.assign(control.style, {
      left: `${100 * x / scene.width}%`, top: `${100 * y / scene.height}%`,
      width: `${100 * w / scene.width}%`, height: `${100 * h / scene.height}%`,
    });
  }
  positionControl(display.button, fullscreenBounds);

  function updateCanvasName() {
    const copy = locales[locale];
    let name = copy.controls;
    if (round.mode === "menu") name = `${menuTitle}. ${copy.subtitle}. ${copy.play}. ${name}`;
    else if (round.mode === "tutorial") name = `${copy.tutorialTitle}. ${copy.tutorial.join(". ")}`;
    else if (round.mode === "win") name = `${copy.victory.join(" ")} ${copy.ok}`;
    else if (round.hasLine && round.mode !== "ascent") {
      name += ` ${copy.pearls(round.pearls)}. ${copy.lineReward}. ${copy.items[BAITS[round.tier - 1]]}. ${copy.objective.join(". ")}.`;
    }
    if (name === canvasLabel) return;
    canvasLabel = name;
    canvas.setAttribute("aria-label", name);
    if (tutorialDescription) {
      tutorialDescription.lang = locale;
      tutorialDescription.textContent = round.mode === "tutorial" ? copy.tutorial.join(". ") : "";
    }
  }

  function updateControls(previousMode, moveFocus = true) {
    const single = round.mode === "menu" || round.mode === "win";
    display.update(round.mode === "menu" || round.mode === "paused");
    const actions = currentActions();
    const focusId = round.mode === "tutorial" ? "tutorial-close" :
      previousMode === "tutorial" && round.mode === "play" ? "tutorial" :
      previousMode === "paused" && round.mode === "play" ? "menu" :
      round.mode === "paused" ? "resume" :
      round.mode === "menu" ? "play" : round.mode === "win" ? "ok" : null;
    updateCanvasName();
    canvas.tabIndex = round.mode === "paused" || round.mode === "tutorial" ? -1 : 0;
    canvas.setAttribute("role", single ? "button" : "img");
    for (const control of menuControls) {
      const action = actions.find(item => item.id === control.dataset.action);
      control.hidden = !action;
      if (!action) continue;
      control.setAttribute("aria-label", action.caption);
      if (round.mode === "tutorial") control.setAttribute("aria-describedby", "tutorial-description");
      else control.removeAttribute("aria-describedby");
      if (action.locale) {
        control.setAttribute("lang", action.locale);
        control.setAttribute("aria-pressed", String(action.selected));
      }
      positionControl(control, action.bounds);
    }
    if (moveFocus && focusId) menuControls.find(control => control.dataset.action === focusId && !control.hidden)?.focus({ preventScroll: true });
    if (moveFocus && single) canvas.focus({ preventScroll: true });
  }

  function modeChanged(previousMode) {
    audio.stopShopText();
    pressed.clear();
    pearlCodeIndex = 0;
    pointer = pointerPress = keyPress = null;
    menuPress = touchPress = intent = cues = null;
    carry = 0;
    previous = performance.now();
    updateControls(previousMode);
  }

  function activate(id) {
    const language = currentActions().find(action => action.id === id)?.locale;
    if (language) {
      saveLocale(storage, language);
      if (language === locale) return;
      relocalizeShop(round, locales[locale].dialogue, locales[language].dialogue);
      locale = language;
      document.documentElement.lang = locale;
      drawFullscreen(locales[locale].fullscreen);
      updateControls(undefined, false);
      return;
    }
    const previousMode = round.mode;
    if (id === "play" || id === "reset") round = freshRound(scene);
    else if (id === "menu") round.mode = "paused";
    else if (id === "resume") round.mode = "play";
    else if (id === "tutorial") round.mode = "tutorial";
    else if (id === "ok") round = { mode: "menu" };
    else if (id === "tutorial-close") round.mode = "play";
    else if (id === "close") toggleShop(round, scene);
    else if (id === "advance") {
      audio.stopShopText();
      advanceShop(round, locales[locale].dialogue);
    }
    else buy(round, id, audio.play);
    if (round.mode !== previousMode) modeChanged(previousMode);
  }

  function map(event) {
    return pointerAt(event.clientX, event.clientY, canvas.getBoundingClientRect(),
      scene.width, scene.height);
  }
  modeChanged();
  window.addEventListener("blur", () => {
    pressed.clear();
    pearlCodeIndex = 0;
    pointer = pointerPress = keyPress = null;
    menuPress = touchPress = intent = null;
  });
  canvas.addEventListener("blur", () => { keyPress = null; });
  canvas.addEventListener("pointermove", event => {
    if (event.pointerType !== "touch") pointer = map(event);
  });
  canvas.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch") pointer = null;
  });
  for (const control of menuControls) {
    const { action: id } = control.dataset;
    control.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary) return;
      touch = event.pointerType === "touch";
      pointerPress = touchPress = null;
      menuPress = { id, pointerId: event.pointerId };
    });
    control.addEventListener("pointermove", event => {
      if (event.pointerType !== "touch") pointer = map(event);
    });
    control.addEventListener("pointerleave", () => { pointer = null; });
    control.addEventListener("click", event => {
      const press = menuPress;
      menuPress = null;
      if (control.hidden || (event.detail > 0 && (press?.id !== id || !hitAction(id, map(event))))) return;
      audio.unlock();
      activate(id);
    });
  }
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    menuPress = null;
    touch = event.pointerType === "touch";
    if (round.mode === "paused" || round.mode === "tutorial") {
      event.preventDefault();
      return;
    }
    const point = map(event);
    if (!point) return;
    audio.unlock();
    const action = currentActions().find(item => !item.disabled && inside(point, item.bounds));
    if (action?.id === "menu" || action?.locale) return;
    if (touch) {
      pointer = null;
      touchPress = { id: action?.id, pointerId: event.pointerId, point, cues,
        x: event.clientX, y: event.clientY };
      return;
    }
    pointer = point;
    if (round.mode === "play") {
      intent = null;
      if (!hitAction("menu", point) && !hitAction("tutorial", point)) {
        castClick(round, scene, pointer, fishPose(art.atlas.assets, round).mouth, audio.play);
      }
    } else if (action) pointerPress = { id: action.id, pointerId: event.pointerId };
  });
  function hitAction(id, point) {
    return currentActions().some(item => item.id === id && !item.disabled && inside(point, item.bounds));
  }
  window.addEventListener("pointerup", event => {
    if (event.button !== 0) return;
    if (event.pointerType === "touch") {
      if (touchPress?.pointerId !== event.pointerId) return;
      const press = touchPress;
      touchPress = null;
      const point = map(event);
      if (!point || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) return;
      if (round.mode === "play" && !hitAction("menu", point)) {
        const next = touchIntent(round, scene, press.point, press.cues,
          fishPose(art.atlas.assets, round).mouth, audio.play);
        if (next !== undefined) intent = next;
      } else if (hitAction(press.id, point)) activate(press.id);
      return;
    }
    if (pointerPress?.pointerId !== event.pointerId) return;
    const { id } = pointerPress;
    pointerPress = null;
    if (hitAction(id, map(event))) activate(id);
  });
  window.addEventListener("pointercancel", event => {
    if (menuPress?.pointerId === event.pointerId) menuPress = null;
    if (pointerPress?.pointerId === event.pointerId) pointerPress = null;
    if (touchPress?.pointerId === event.pointerId) touchPress = null;
  });
  window.addEventListener("keydown", event => {
    if (event.defaultPrevented) return;
    const name = key(event);
    if ((name === "Enter" || name === " ") &&
      (event.target === display.button || menuControls.includes(event.target))) {
      if (event.repeat) event.preventDefault();
      return;
    }
    if (round.mode === "paused" || round.mode === "tutorial") return;
    if (round.mode === "play" && !event.repeat && name !== "Shift" && name !== "CapsLock") {
      if (event.timeStamp - pearlCodeStarted > 10_000 || name !== pearlCode[pearlCodeIndex]) {
        pearlCodeIndex = 0;
      }
      if (name === pearlCode[pearlCodeIndex]) {
        if (pearlCodeIndex === 0) pearlCodeStarted = event.timeStamp;
        if (++pearlCodeIndex === pearlCode.length) {
          round.pearls += 100;
          pearlCodeIndex = 0;
        }
      }
    }
    if (name === "Enter" && (round.mode === "dialogue" || isShopReward(round))) {
      event.preventDefault();
      if (event.repeat) return;
      audio.unlock();
      activate("advance");
      return;
    }
    if ((name === "Enter" || name === " ") && document.activeElement === canvas &&
      (round.mode === "menu" || round.mode === "win")) {
      event.preventDefault();
      if (!event.repeat && !keyPress) {
        audio.unlock();
        keyPress = { name, id: currentActions()[0].id };
      }
      return;
    }
    if (!controls.has(name)) return;
    event.preventDefault();
    if (event.repeat || pressed.has(name)) return;
    audio.unlock();
    intent = null;
    if (name === "q") {
      const previousMode = round.mode;
      toggleShop(round, scene);
      if (round.mode !== previousMode) modeChanged(previousMode);
    } else if (round.mode === "play") {
      if (name === "e") interactCatch(round);
      else pressed.add(name);
    }
  });
  window.addEventListener("keyup", event => {
    const name = key(event);
    pressed.delete(name);
    if (keyPress?.name !== name) return;
    const { id } = keyPress;
    keyPress = null;
    activate(id);
  });
  const direction = letter => Number(pressed.has(letter));

  const step = 1 / 120;
  function frame(now) {
    const elapsed = Math.min(0.06, Math.max(0, (now - previous) / 1000));
    previous = now;
    carry = round.mode === "play" && !document.hidden ? carry + elapsed : 0;
    const swim = {
      x: direction("d") - direction("a"),
      y: direction("s") - direction("w"),
    };
    while (carry >= step) {
      const previousMode = round.mode;
      stepRound(round, scene, step, swim, audio.play, restDepth, intent?.destination);
      carry -= step;
      // Let a new gesture finish before committing the previous touch action.
      if (!touchPress && intent && finishTouchIntent(round, scene, intent)) intent = null;
      if (round.mode !== previousMode) modeChanged(previousMode);
    }
    if (round.mode !== "tutorial" && !document.hidden) stepShop(round, elapsed, audio.play, locales[locale].dialogue);
    if (round.mode === "ascent" && !document.hidden) {
      stepAscent(round, elapsed);
      if (round.mode === "win") modeChanged();
    }
    updateCanvasName();
    cues = render(round, touchPress?.id ? touchPress.point : pointer, document.activeElement === canvas,
      keyPress?.id ?? pointerPress?.id ?? touchPress?.id, touch, locale);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

start().catch(error => {
  const message = document.createElement("p");
  message.textContent = locales[locale].loadError + " " + error.message;
  canvas.replaceWith(message);
  console.error(error);
});
