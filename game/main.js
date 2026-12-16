import { pointerAt, sceneGeometry, viewport } from "./geometry.js";
import { castClick, freshRound, interactCatch, stepRound, toggleShop } from "./round.js";
import { citizenAsset, fishPose, loadArt } from "./art.js";
import { worldRenderer } from "./render.js";

function gameAudio() {
  let context;
  return {
    unlock() {
      if (!window.AudioContext) return;
      context ??= new AudioContext();
      if (context.state === "suspended") context.resume().catch(() => {});
    },
    play(event) {
      if (context?.state !== "running") return;
      const now = context.currentTime;
      const notes = event === "tug" ? [1050] : event === "sale" ? [660, 990, 1320] : [];
      for (const [index, frequency] of notes.entries()) {
        const start = now + index * 0.055;
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.type = "triangle";
        tone.frequency.value = frequency;
        gain.gain.setValueAtTime(0.075, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
        tone.connect(gain).connect(context.destination);
        tone.start(start);
        tone.stop(start + 0.15);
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
  const round = freshRound(scene);
  const render = worldRenderer(canvas, art, scene);
  const audio = gameAudio();
  const rest = art.atlas.assets[citizenAsset("body", "settle", round.citizens[0].appearance)];
  const restDepth = rest.sockets[0].ground[1] - rest.pivot[1];
  const pressed = new Set();
  const controls = new Set(["w", "a", "s", "d", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "e", "q"]);
  const key = event => event.key.length === 1 ? event.key.toLowerCase() : event.key;
  let pointer = null;

  function resize() {
    const [width, height] = viewport(innerWidth, innerHeight, scene.width, scene.height);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    pointer = null;
  }
  function map(event) {
    return pointerAt(event.clientX, event.clientY, canvas.getBoundingClientRect(),
      scene.width, scene.height);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("blur", () => {
    pressed.clear();
    pointer = null;
  });
  canvas.addEventListener("pointermove", event => { pointer = map(event); });
  canvas.addEventListener("pointerleave", () => { pointer = null; });
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    pointer = map(event);
    if (!pointer) return;
    audio.unlock();
    castClick(round, scene, pointer, fishPose(art.atlas.assets, round).mouth);
  });
  window.addEventListener("keydown", event => {
    const name = key(event);
    if (!controls.has(name)) return;
    event.preventDefault();
    if (event.repeat || pressed.has(name)) return;
    audio.unlock();
    if (name === "q") {
      const previousMode = round.mode;
      toggleShop(round, scene);
      if (round.mode !== previousMode) pressed.clear();
    } else if (round.mode === "play") {
      if (name === "e") interactCatch(round, scene);
      else pressed.add(name);
    }
  });
  window.addEventListener("keyup", event => pressed.delete(key(event)));
  const direction = (letter, arrow) => Number(pressed.has(letter) || pressed.has(arrow));

  const step = 1 / 120;
  let carry = 0;
  let previous = performance.now();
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
    render(round, pointer);
    requestAnimationFrame(frame);
  }
  render(round, pointer);
  requestAnimationFrame(frame);
}

start().catch(error => {
  const message = document.createElement("p");
  message.textContent = "Could not load Manshing. Serve the repository over HTTP. " + error.message;
  canvas.replaceWith(message);
  console.error(error);
});
