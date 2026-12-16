import { inside, pointerAt, sceneGeometry, viewport } from "./geometry.js";
import { advanceShop, buy, castClick, freshRound, interactCatch, isShopReward, stepAscent, stepRound, stepShop, toggleShop } from "./round.js";
import { fishPose, loadArt } from "./art.js";
import { menuSubtitle, menuTitle, panelButtons, worldRenderer } from "./render.js";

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
async function start() {
  const art = await loadArt();
  const scene = sceneGeometry(art.atlas);
  let round = { mode: "menu" };
  const render = worldRenderer(canvas, art, scene);
  const audio = gameAudio();
  const rest = art.atlas.assets["beachgoers/beachgoer_body_b1_s1_settle"];
  const restDepth = rest.sockets[0].ground[1] - rest.pivot[1];
  const pressed = new Set();
  const controls = new Set(["w", "a", "s", "d", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "e", "q"]);
  const key = event => event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const pearlCode = "klapaucius";
  let pearlCodeIndex = 0;
  let pearlCodeStarted = 0;
  let pointer = null;
  let pointerPress = null;
  let keyPress = null;
  let carry = 0;
  let previous = performance.now();
  const controlsLabel = canvas.getAttribute("aria-label");

  function modeChanged() {
    audio.stopShopText();
    pressed.clear();
    pearlCodeIndex = 0;
    pointer = pointerPress = keyPress = null;
    carry = 0;
    previous = performance.now();
    const single = round.mode === "menu" || round.mode === "win";
    canvas.setAttribute("role", single ? "button" : "img");
    canvas.setAttribute("aria-label", round.mode === "menu" ?
      `${menuTitle}. ${menuSubtitle}. Play. ${controlsLabel}` :
      round.mode === "win" ? "You escaped! OK" : controlsLabel);
    if (single) canvas.focus({ preventScroll: true });
  }

  function activate(id) {
    const previousMode = round.mode;
    if (id === "play") round = freshRound(scene);
    else if (id === "ok") round = { mode: "menu" };
    else buy(round, id, audio.play);
    if (round.mode !== previousMode) modeChanged();
  }

  function resize() {
    const [width, height] = viewport(innerWidth, innerHeight, scene.width, scene.height);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.style.imageRendering = width < scene.width ? "auto" : "pixelated";
    pointer = pointerPress = null;
  }
  function map(event) {
    return pointerAt(event.clientX, event.clientY, canvas.getBoundingClientRect(),
      scene.width, scene.height);
  }
  resize();
  modeChanged();
  window.addEventListener("resize", resize);
  window.addEventListener("blur", () => {
    pressed.clear();
    pearlCodeIndex = 0;
    pointer = pointerPress = keyPress = null;
  });
  canvas.addEventListener("blur", () => { keyPress = null; });
  canvas.addEventListener("pointermove", event => { pointer = map(event); });
  canvas.addEventListener("pointerleave", () => { pointer = null; });
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    pointer = map(event);
    if (!pointer) return;
    audio.unlock();
    if (round.mode === "play") {
      castClick(round, scene, pointer, fishPose(art.atlas.assets, round).mouth, audio.play);
    } else {
      const action = panelButtons(round).find(item => !item.disabled && inside(pointer, item.bounds));
      if (action) pointerPress = { id: action.id, pointerId: event.pointerId };
    }
  });
  window.addEventListener("pointerup", event => {
    if (event.button !== 0 || pointerPress?.pointerId !== event.pointerId) return;
    const { id } = pointerPress;
    pointerPress = null;
    const point = map(event);
    if (panelButtons(round).some(item => item.id === id && !item.disabled && inside(point, item.bounds))) {
      activate(id);
    }
  });
  window.addEventListener("pointercancel", event => {
    if (pointerPress?.pointerId === event.pointerId) pointerPress = null;
  });
  window.addEventListener("keydown", event => {
    const name = key(event);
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
      audio.stopShopText();
      const previousMode = round.mode;
      advanceShop(round);
      if (round.mode !== previousMode) modeChanged();
      return;
    }
    if ((name === "Enter" || name === " ") && document.activeElement === canvas &&
      (round.mode === "menu" || round.mode === "win")) {
      event.preventDefault();
      if (!event.repeat && !keyPress) {
        audio.unlock();
        keyPress = { name, id: panelButtons(round)[0].id };
      }
      return;
    }
    if (!controls.has(name)) return;
    event.preventDefault();
    if (event.repeat || pressed.has(name)) return;
    audio.unlock();
    if (name === "q") {
      const previousMode = round.mode;
      toggleShop(round, scene);
      if (round.mode !== previousMode) modeChanged();
    } else if (round.mode === "play") {
      if (name === "e") interactCatch(round, scene);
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
  const direction = (letter, arrow) => Number(pressed.has(letter) || pressed.has(arrow));

  const step = 1 / 120;
  function frame(now) {
    const elapsed = Math.min(0.06, Math.max(0, (now - previous) / 1000));
    previous = now;
    carry = round.mode === "play" && !document.hidden ? carry + elapsed : 0;
    const swim = {
      x: direction("d", "ArrowRight") - direction("a", "ArrowLeft"),
      y: direction("s", "ArrowDown") - direction("w", "ArrowUp"),
    };
    while (carry >= step) {
      stepRound(round, scene, step, swim, audio.play, restDepth);
      carry -= step;
    }
    if (!document.hidden) stepShop(round, elapsed, audio.play);
    if (round.mode === "ascent" && !document.hidden) {
      stepAscent(round, elapsed);
      if (round.mode === "win") modeChanged();
    }
    render(round, pointer, document.activeElement === canvas, keyPress?.id ?? pointerPress?.id);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

start().catch(error => {
  const message = document.createElement("p");
  message.textContent = "Could not load Manshing. Serve the repository over HTTP. " + error.message;
  canvas.replaceWith(message);
  console.error(error);
});
