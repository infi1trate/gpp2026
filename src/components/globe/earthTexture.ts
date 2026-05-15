import * as THREE from "three";
import { LAND_POLYGONS } from "./landPolygons";

/**
 * Generates a stylized, flat-illustrated Earth texture using Canvas2D.
 * Uses Natural Earth 110m simplified polygons for accurate geography
 * with the same coastline glow and tonal variation as the original.
 */

const W = 2048;
const H = 1024;

// Palette
const OCEAN = "#6fc4de";
const OCEAN_DEEP = "#5bb4d0";
const LAND = "#8cc87a";
const LAND_DARK = "#6fb562";
const LAND_LIGHT = "#a4d896";
const LAND_HIGHLIGHT = "#b8e6a8";
const SAND = "#e2cf8e";
const SAND_LIGHT = "#ecdba6";
const ICE = "#e4eef4";
const COASTLINE = "#4a8e5c";
const COASTLINE_GLOW = "rgba(74, 142, 92, 0.15)";

function ll(lat: number, lng: number): [number, number] {
  const x = ((lng + 180) / 360) * W;
  const y = ((90 - lat) / 180) * H;
  return [x, y];
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  fill: string,
  stroke?: string,
  lineWidth = 2.5
) {
  if (coords.length < 3) return;
  ctx.beginPath();
  const pts = coords.map((c) => ll(c[0], c[1]));
  const [sx, sy] = pts[0];
  ctx.moveTo(sx, sy);
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mx = (cur[0] + next[0]) / 2;
    const my = (cur[1] + next[1]) / 2;
    ctx.quadraticCurveTo(cur[0], cur[1], mx, my);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawContinent(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  fill: string
) {
  ctx.save();
  ctx.shadowColor = COASTLINE_GLOW;
  ctx.shadowBlur = 8;
  drawPoly(ctx, coords, fill, COASTLINE, 2.5);
  ctx.restore();
  drawPoly(ctx, coords, fill, COASTLINE, 1.8);
}

function drawAccent(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  fill: string
) {
  drawPoly(ctx, coords, fill);
}

// Module-level cache: the texture is fully deterministic and ~16MB of GPU
// memory. Cache it so any globe remount (StrictMode, HMR, route re-entry on
// mobile back-forward cache) reuses the existing canvas instead of repainting
// hundreds of polygons + uploading a new texture.
let _cachedTexture: THREE.CanvasTexture | null = null;

export function createEarthTexture(): THREE.CanvasTexture {
  if (_cachedTexture) return _cachedTexture;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // ── Ocean gradient ──
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
  oceanGrad.addColorStop(0, "#82cce6");
  oceanGrad.addColorStop(0.15, OCEAN);
  oceanGrad.addColorStop(0.35, OCEAN_DEEP);
  oceanGrad.addColorStop(0.5, OCEAN);
  oceanGrad.addColorStop(0.65, OCEAN_DEEP);
  oceanGrad.addColorStop(0.85, OCEAN);
  oceanGrad.addColorStop(1, "#82cce6");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ocean texture
  ctx.globalAlpha = 0.03;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 0.8;
  for (let y = 0; y < H; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(y * 0.05) * 2);
    for (let x = 0; x < W; x += 40) {
      ctx.lineTo(x, y + Math.sin((x + y) * 0.02) * 3);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // ══════════════════════════════════════════
  // NATURAL EARTH LAND POLYGONS
  // ══════════════════════════════════════════
  for (const poly of LAND_POLYGONS) {
    // Classify polygon by lat range for color variation
    const lats = poly.map(c => c[0]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const avgLat = (minLat + maxLat) / 2;

    let fill = LAND;
    // Greenland / arctic islands get lighter color
    if (minLat > 58 && maxLat > 70) {
      fill = LAND_LIGHT;
    }
    // Antarctica gets ice color
    if (maxLat < -60) {
      fill = ICE;
    }

    drawContinent(ctx, poly, fill);
  }

  // ══════════════════════════════════════════
  // GREAT LAKES (water cutouts)
  // ══════════════════════════════════════════
  drawPoly(ctx, [
    [49, -92], [48.5, -90], [47.5, -88], [47, -86], [46.5, -85],
    [47, -84.5], [48, -86], [48.5, -88], [49, -90],
  ], OCEAN_DEEP);
  drawPoly(ctx, [
    [46, -87], [45, -86], [44, -85], [43.5, -84], [42.5, -83],
    [42, -82.5], [42.5, -82], [43.5, -82.5], [45, -84], [46, -85.5],
  ], OCEAN_DEEP);

  // ══════════════════════════════════════════
  // TERRAIN ACCENTS
  // ══════════════════════════════════════════

  // Sahara Desert
  drawAccent(ctx, [
    [32, -4], [30, 0], [28, 6], [26, 12],
    [24, 18], [22, 22], [20, 26],
    [18, 28], [16, 26], [18, 20],
    [20, 14], [22, 8], [24, 4],
    [26, 0], [28, -4], [30, -6],
  ], SAND);

  drawAccent(ctx, [
    [28, 0], [26, 6], [24, 12], [22, 16],
    [24, 14], [26, 8], [28, 2],
  ], SAND_LIGHT);

  // Arabian desert
  drawAccent(ctx, [
    [26, 40], [24, 44], [22, 48], [20, 50],
    [22, 48], [24, 44], [26, 42],
  ], SAND);

  // Thar desert
  drawAccent(ctx, [
    [28, 70], [26, 72], [24, 74], [22, 74],
    [24, 72], [26, 70], [28, 68],
  ], SAND);

  // Amazon basin
  drawAccent(ctx, [
    [-1, -72], [-2, -68], [-3, -64], [-4, -60],
    [-5, -56], [-6, -52], [-8, -52],
    [-10, -54], [-10, -58], [-8, -62],
    [-6, -66], [-4, -70], [-2, -72],
  ], LAND_DARK);

  // Andes
  drawAccent(ctx, [
    [-5, -79], [-10, -77], [-15, -75], [-20, -70],
    [-25, -69], [-30, -70], [-35, -71],
    [-35, -72], [-30, -71], [-25, -70],
    [-20, -71], [-15, -76], [-10, -78], [-5, -80],
  ], LAND_DARK);

  // Congo basin
  drawAccent(ctx, [
    [4, 16], [2, 20], [0, 24], [-2, 28],
    [-4, 28], [-4, 24], [-2, 20], [0, 16], [2, 14],
  ], LAND_DARK);

  // Rocky Mountains
  drawAccent(ctx, [
    [60, -120], [55, -118], [50, -116],
    [45, -112], [40, -108], [35, -106],
    [35, -108], [40, -110], [45, -114],
    [50, -118], [55, -120], [60, -122],
  ], LAND_DARK);

  // European Alps
  drawAccent(ctx, [
    [48, 8], [47, 10], [46, 12], [46, 14],
    [47, 14], [48, 12], [48, 10],
  ], LAND_HIGHLIGHT);

  // Siberian tundra
  drawAccent(ctx, [
    [68, 60], [66, 70], [64, 82], [62, 94],
    [60, 106], [62, 100], [64, 88],
    [66, 76], [68, 66],
  ], LAND_LIGHT);

  // Tibetan plateau
  drawAccent(ctx, [
    [36, 78], [34, 82], [32, 88], [30, 94],
    [28, 96], [30, 96], [32, 92],
    [34, 86], [36, 82],
  ], LAND_DARK);

  // Australian outback
  drawAccent(ctx, [
    [-22, 124], [-24, 128], [-26, 132],
    [-28, 136], [-30, 134], [-28, 130],
    [-26, 126], [-24, 122],
  ], SAND);

  // Eastern highlands (Australia)
  drawAccent(ctx, [
    [-18, 146], [-22, 148], [-26, 150],
    [-30, 150], [-32, 148],
    [-30, 148], [-26, 148], [-22, 146],
    [-18, 144],
  ], LAND_DARK);

  // ══════════════════════════════════════════
  // ICE CAPS
  // ══════════════════════════════════════════
  ctx.fillStyle = ICE;
  ctx.fillRect(0, 0, W, H * 0.035);

  const northGrad = ctx.createLinearGradient(0, 0, 0, H * 0.09);
  northGrad.addColorStop(0, ICE);
  northGrad.addColorStop(1, "rgba(228, 238, 244, 0)");
  ctx.fillStyle = northGrad;
  ctx.fillRect(0, 0, W, H * 0.09);

  ctx.fillStyle = ICE;
  ctx.fillRect(0, H * 0.94, W, H * 0.06);

  const southGrad = ctx.createLinearGradient(0, H * 0.88, 0, H);
  southGrad.addColorStop(0, "rgba(228, 238, 244, 0)");
  southGrad.addColorStop(1, ICE);
  ctx.fillStyle = southGrad;
  ctx.fillRect(0, H * 0.88, W, H * 0.12);

  // ── Build texture ──
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;

  _cachedTexture = texture;
  return texture;
}
