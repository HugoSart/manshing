import { viewport } from "./geometry.js";

export function setupDisplay(canvas, copy, cancelPresses) {
  const screen = document.querySelector("#screen");
  const display = document.querySelector("#display");
  const stage = document.querySelector("#stage");
  const button = document.querySelector("#fullscreen");
  const hint = document.querySelector("#rotate-hint");
  const status = document.querySelector("#fullscreen-status");
  const visual = window.visualViewport;
  const coarse = matchMedia("(pointer: coarse)");
  const standalone = matchMedia("(display-mode: standalone)");
  const orientation = window.screen.orientation;
  const iphoneSafari = /iPhone.*Safari\//.test(navigator.userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);

  const active = () => (document.fullscreenElement || document.webkitFullscreenElement) === screen;
  function enterRequest() {
    if (screen.requestFullscreen && document.exitFullscreen) {
      return document.fullscreenEnabled === false ? undefined : () => screen.requestFullscreen();
    }
    if (screen.webkitRequestFullscreen && document.webkitExitFullscreen &&
        document.webkitFullscreenEnabled !== false) {
      return () => screen.webkitRequestFullscreen();
    }
  }
  function exitRequest() {
    if (document.fullscreenElement === screen) return () => document.exitFullscreen();
    return () => document.webkitExitFullscreen();
  }

  let fullscreen = active();
  let message;
  let operation;
  let frame;
  let previousRect;
  let menuVisible = false;

  function renderButton(strings) {
    const unavailable = !fullscreen && !enterRequest();
    button.hidden = !menuVisible || unavailable;
    if (!button.hidden) {
      button.setAttribute("aria-label", strings.fullscreen);
      button.setAttribute("aria-pressed", String(fullscreen));
    }
    return unavailable;
  }

  function renderControls(landscape) {
    const strings = copy();
    const unavailable = renderButton(strings);
    const safariTab = iphoneSafari && !standalone.matches && !navigator.standalone;
    hint.hidden = landscape || !coarse.matches;
    if (hint.textContent !== strings.rotateHint) hint.textContent = strings.rotateHint;
    const guidance = safariTab && (unavailable || message === "fullscreenFailed") ? "hideToolbar" :
      message ?? (unavailable ? "fullscreenUnavailable" : null);
    status.hidden = !guidance;
    const content = guidance ? strings[guidance] : "";
    if (status.textContent !== content) status.textContent = content;
  }

  function fit() {
    frame = undefined;
    const width = visual?.width || window.innerWidth;
    const height = visual?.height || window.innerHeight;
    const landscape = width >= height;
    renderControls(landscape);
    display.classList.toggle("landscape", landscape);
    Object.assign(display.style, {
      left: `${visual?.offsetLeft ?? 0}px`,
      top: `${visual?.offsetTop ?? 0}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    const area = stage.getBoundingClientRect();
    const [w, h] = viewport(area.width, area.height, canvas.width, canvas.height,
      fullscreen || (coarse.matches && landscape));
    Object.assign(canvas.style, {
      width: `${w}px`, height: `${h}px`, imageRendering: w < canvas.width ? "auto" : "pixelated",
    });
    const rect = canvas.getBoundingClientRect();
    if (!previousRect || ["left", "top", "width", "height"].some(key => rect[key] !== previousRect[key])) {
      previousRect = rect;
      cancelPresses();
    }
  }

  function scheduleFit() {
    if (frame === undefined) frame = requestAnimationFrame(fit);
  }

  function unlockOrientation() {
    try { orientation?.unlock?.(); } catch { /* The browser may already have unlocked. */ }
  }

  async function lockLandscape() {
    try {
      await orientation?.lock?.("landscape");
      if (!active()) unlockOrientation();
    } catch {
      // Landscape is optional. The scene still fits and portrait remains playable.
    }
  }

  function syncFullscreen() {
    const entered = active();
    if (entered !== fullscreen) {
      fullscreen = entered;
      operation = message = undefined;
      cancelPresses();
      if (entered) lockLandscape();
      else unlockOrientation();
    }
    scheduleFit();
  }

  function failed(request) {
    if (operation !== request) return;
    operation = undefined;
    message = request.exiting ? "exitFullscreenFailed" : "fullscreenFailed";
    scheduleFit();
  }

  async function toggleFullscreen() {
    if (operation) return;
    const exiting = active();
    const toggle = exiting ? exitRequest() : enterRequest();
    if (!toggle) return;
    const request = { exiting };
    operation = request;
    message = undefined;
    try {
      const result = toggle();
      // Legacy WebKit returns void and reports the result through document events.
      if (result) await result;
      syncFullscreen();
      if (!result && operation === request) setTimeout(() => failed(request), 1500);
      else if (operation === request) failed(request);
    } catch {
      failed(request);
    }
  }
  button.addEventListener("click", () => {
    if (!button.hidden) toggleFullscreen();
  });
  window.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !active()) return;
    event.preventDefault();
    if (!event.repeat) toggleFullscreen();
  });
  // Mouse activation leaves the existing game focus in place. Tab still reaches the button.
  button.addEventListener("mousedown", event => event.preventDefault());

  for (const event of ["fullscreenchange", "webkitfullscreenchange"]) {
    document.addEventListener(event, syncFullscreen);
  }
  for (const event of ["fullscreenerror", "webkitfullscreenerror"]) {
    document.addEventListener(event, () => { if (operation) failed(operation); });
  }
  window.addEventListener("resize", scheduleFit);
  window.addEventListener("orientationchange", scheduleFit);
  orientation?.addEventListener?.("change", scheduleFit);
  visual?.addEventListener("resize", scheduleFit);
  visual?.addEventListener("scroll", scheduleFit);
  coarse.addEventListener("change", scheduleFit);
  standalone.addEventListener("change", scheduleFit);
  new ResizeObserver(scheduleFit).observe(stage);
  fit();
  return {
    button,
    update(showMenu) {
      menuVisible = showMenu;
      renderButton(copy());
      scheduleFit();
    },
  };
}
