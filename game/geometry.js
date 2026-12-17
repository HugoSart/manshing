export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const inside = (p, [x, y, w, h]) =>
  p && p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;

export function viewport(width, height, w, h) {
  const fit = Math.min(width / w, height / h);
  const scale = fit < 1 ? fit : Math.floor(fit);
  return [w * scale, h * scale];
}

export function pointerAt(x, y, rect, w, h) {
  if (!inside({ x, y }, [rect.left, rect.top, rect.width, rect.height])) return null;
  return {
    x: Math.floor((x - rect.left) * w / rect.width),
    y: Math.floor((y - rect.top) * h / rect.height),
  };
}

export function sceneGeometry({ canvas: [width, height], assets }) {
  const { cast_span: [left, right, sandY], sockets: [{ parking, exit: entrance }] } =
    assets["scene/terrain_beach"];
  const { water_y: water } = assets["scene/terrain_waterline"];
  const { floor_y: floor } = assets["scene/terrain_seabed"];
  const { origin: [bayX], cell: [bayWidth, bayHeight] } = assets["scene/shop_bay_marker"];
  const { origin: [x, y], cell: [, storefrontHeight], sockets: [fixtures] } =
    assets["scene/shop_storefront_back"];
  const fixture = name => [x + fixtures[name][0], y + fixtures[name][1]];
  const [cx, cy] = fixture("counter_prompt");
  // Submerged edge of terrain_beach, from the artwork source.
  const shore = [[water, 280], [112, 272], [145, 256], [194, 235], [floor, 205]];
  function edgeAt(depth) {
    const index = shore.findIndex(([y]) => y >= depth);
    if (index === 0) return shore[0][1];
    if (index < 0) return shore.at(-1)[1];
    const [top, far] = shore[index - 1];
    const [bottom, near] = shore[index];
    return far + (near - far) * (depth - top) / (bottom - top);
  }
  const swimTop = water + 13;
  const swimBottom = floor - 11;
  const swimLeft = y => edgeAt(y - 10) + 14;
  const swimRight = width - 14;
  const swimEdge = [swimTop, ...shore.map(([y]) => y + 10)
    .filter(y => y > swimTop && y < swimBottom), swimBottom];
  function swimTarget(point) {
    const y = clamp(point.y, swimTop, swimBottom);
    if (point.x >= swimLeft(y)) return { x: Math.min(point.x, swimRight), y };
    let nearest;
    let best = Infinity;
    // Project onto each segment of the sloped swim boundary.
    for (let i = 1; i < swimEdge.length; i++) {
      const top = swimEdge[i - 1];
      const bottom = swimEdge[i];
      const x = swimLeft(top);
      const dx = swimLeft(bottom) - x;
      const dy = bottom - top;
      const t = clamp(((point.x - x) * dx + (point.y - top) * dy) / (dx * dx + dy * dy), 0, 1);
      const candidate = { x: x + t * dx, y: top + t * dy };
      const distance = Math.hypot(point.x - candidate.x, point.y - candidate.y);
      if (distance < best) {
        best = distance;
        nearest = candidate;
      }
    }
    return nearest;
  }
  return {
    width, height, sandY, water, floor, edgeAt, parking, entrance,
    swimTop, swimBottom, swimLeft, swimRight, swimTarget,
    sand: [left, sandY, right - left, water - sandY],
    bay: [bayX, floor - storefrontHeight, bayWidth, storefrontHeight + bayHeight],
    bayStripe: [bayX, floor, bayWidth, bayHeight],
    counter: [cx, cy], keeper: fixture("keeper"), register: fixture("register"),
    shopZone: [cx - 22, cy - 27, 62, 37],
  };
}
