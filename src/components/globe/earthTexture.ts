import * as THREE from "three";

/**
 * Generates a stylized, flat-illustrated Earth texture using Canvas2D.
 * Draws simplified but recognizable continent shapes in the site's pastel palette.
 * Returns a THREE.CanvasTexture ready for use on a sphere/icosahedron.
 */

const W = 1024;
const H = 512;

// Pastel palette matching PizzaDAO brand
const OCEAN = "#9fd4e8";     // soft sky-blue
const LAND = "#a8d5a0";      // sage green
const LAND_ACCENT = "#c5e4a0"; // lighter green for variety
const SAND = "#eedcb0";      // warm sand for deserts/coasts
const ICE = "#e8f0f4";       // polar caps

// Convert lat/lng (degrees) to canvas x/y
function ll(lat: number, lng: number): [number, number] {
  const x = ((lng + 180) / 360) * W;
  const y = ((90 - lat) / 180) * H;
  return [x, y];
}

// Draw a filled polygon from lat/lng coordinate pairs
function drawContinent(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  color: string
) {
  if (coords.length < 3) return;
  ctx.beginPath();
  const [startX, startY] = ll(coords[0][0], coords[0][1]);
  ctx.moveTo(startX, startY);
  for (let i = 1; i < coords.length; i++) {
    const [x, y] = ll(coords[i][0], coords[i][1]);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Ocean background
  ctx.fillStyle = OCEAN;
  ctx.fillRect(0, 0, W, H);

  // ── Ice caps ──
  // Arctic
  ctx.fillStyle = ICE;
  ctx.fillRect(0, 0, W, H * 0.06);
  // Antarctic
  ctx.fillStyle = ICE;
  ctx.fillRect(0, H * 0.92, W, H * 0.08);

  // ── North America ──
  drawContinent(ctx, [
    [72, -168], [74, -140], [70, -130], [68, -115], [62, -110],
    [60, -95], [55, -80], [50, -65], [47, -55], [44, -65],
    [40, -74], [35, -76], [30, -82], [25, -80], [25, -90],
    [20, -100], [18, -96], [15, -88], [15, -92], [18, -105],
    [22, -106], [28, -112], [32, -117], [38, -122], [42, -124],
    [48, -124], [52, -128], [55, -132], [58, -137], [60, -147],
    [62, -155], [65, -163], [70, -165],
  ], LAND);

  // Central America
  drawContinent(ctx, [
    [18, -105], [15, -92], [12, -86], [10, -84], [8, -80],
    [8, -77], [10, -75], [9, -79], [12, -83], [14, -88],
    [15, -90], [17, -97], [20, -100],
  ], LAND);

  // ── South America ──
  drawContinent(ctx, [
    [12, -72], [10, -67], [7, -60], [5, -52], [2, -50],
    [-2, -44], [-5, -35], [-8, -35], [-12, -37], [-15, -39],
    [-18, -40], [-22, -41], [-25, -45], [-28, -49], [-32, -52],
    [-35, -57], [-40, -62], [-42, -64], [-46, -66], [-50, -68],
    [-53, -70], [-55, -68], [-52, -72], [-48, -72], [-44, -66],
    [-40, -64], [-36, -57], [-30, -50], [-25, -48], [-20, -45],
    [-15, -42], [-10, -40], [-5, -42], [-3, -48], [-1, -52],
    [0, -58], [2, -65], [5, -68], [8, -72], [10, -76],
    [12, -80],
  ], LAND);

  // ── Europe ──
  drawContinent(ctx, [
    [72, -25], [71, -10], [70, 0], [68, 10], [65, 12],
    [62, 10], [60, 5], [58, 8], [56, 10], [55, 12],
    [54, 14], [52, 14], [50, 10], [48, 6], [46, 3],
    [44, 0], [42, -3], [40, -5], [38, -6], [36, -5],
    [37, 0], [38, 5], [39, 8], [38, 12], [37, 15],
    [36, 20], [38, 22], [40, 24], [42, 26], [44, 28],
    [46, 30], [48, 28], [50, 25], [52, 22], [54, 24],
    [56, 28], [58, 30], [60, 30], [62, 28], [64, 30],
    [66, 32], [68, 35], [70, 40], [72, 30], [72, 15],
    [72, 0],
  ], LAND);

  // Iberian Peninsula
  drawContinent(ctx, [
    [44, -9], [43, -8], [42, -3], [38, -6], [36, -5],
    [37, -2], [38, 0], [40, -2], [42, -3], [44, -2],
  ], LAND);

  // Italy
  drawContinent(ctx, [
    [46, 8], [45, 10], [44, 12], [43, 13], [42, 14],
    [40, 16], [38, 16], [37, 15], [38, 13], [39, 12],
    [41, 12], [43, 11], [45, 8],
  ], LAND);

  // ── Africa ──
  drawContinent(ctx, [
    [37, -10], [35, -5], [34, -2], [33, 0], [32, 5],
    [30, 10], [28, 15], [25, 20], [22, 25], [20, 30],
    [18, 33], [15, 35], [12, 38], [10, 40], [8, 42],
    [5, 42], [2, 42], [0, 40], [-2, 38], [-5, 36],
    [-8, 35], [-12, 35], [-15, 33], [-18, 30], [-22, 28],
    [-25, 28], [-28, 28], [-30, 28], [-33, 26], [-34, 22],
    [-34, 18], [-30, 18], [-26, 20], [-22, 22], [-18, 22],
    [-15, 18], [-12, 15], [-10, 12], [-8, 10], [-5, 8],
    [-2, 5], [0, 2], [3, 0], [5, -2], [8, -5],
    [12, -8], [15, -12], [18, -15], [22, -16], [25, -16],
    [28, -14], [30, -12], [33, -8], [35, -8],
  ], LAND);

  // ── Asia (simplified) ──
  // Middle East + Central Asia + Russia + East Asia
  drawContinent(ctx, [
    [72, 30], [72, 50], [72, 70], [72, 90], [72, 110],
    [72, 130], [72, 150], [72, 170], [68, 175], [64, 170],
    [60, 160], [55, 140], [50, 135], [46, 140], [43, 145],
    [40, 140], [38, 132], [35, 128], [33, 128], [30, 122],
    [25, 120], [22, 115], [20, 110], [18, 105], [15, 100],
    [10, 100], [8, 105], [5, 105], [2, 104], [0, 100],
    [-2, 105], [-5, 106], [-8, 110], [-8, 115], [-6, 110],
    [0, 105], [5, 98], [8, 95], [12, 92], [15, 90],
    [18, 80], [20, 72], [22, 65], [25, 55], [28, 50],
    [30, 48], [32, 45], [35, 42], [37, 38], [38, 35],
    [40, 30], [42, 28], [44, 28], [48, 30], [50, 30],
    [55, 32], [58, 32], [60, 30], [62, 30], [65, 32],
    [68, 35], [70, 38],
  ], LAND);

  // Indian subcontinent
  drawContinent(ctx, [
    [30, 68], [28, 70], [25, 72], [22, 74], [20, 76],
    [18, 78], [15, 78], [12, 78], [10, 76], [8, 77],
    [7, 78], [8, 80], [12, 80], [15, 80], [18, 82],
    [20, 84], [22, 86], [25, 85], [28, 82], [30, 78],
    [32, 72], [30, 70],
  ], LAND);

  // Japan
  drawContinent(ctx, [
    [45, 140], [42, 142], [38, 140], [34, 136], [32, 132],
    [33, 130], [35, 133], [38, 137], [40, 140], [43, 142],
    [45, 144],
  ], LAND);

  // ── Southeast Asian islands (simplified) ──
  // Sumatra
  drawContinent(ctx, [
    [5, 95], [2, 98], [-2, 100], [-5, 104], [-6, 106],
    [-5, 105], [-3, 102], [0, 99], [3, 96],
  ], LAND);

  // Borneo
  drawContinent(ctx, [
    [6, 108], [4, 112], [2, 114], [0, 116], [-2, 115],
    [-3, 112], [-2, 109], [0, 108], [2, 108], [4, 107],
  ], LAND);

  // ── Australia ──
  drawContinent(ctx, [
    [-12, 130], [-14, 126], [-18, 122], [-22, 114], [-26, 113],
    [-30, 115], [-34, 116], [-36, 118], [-38, 140], [-38, 146],
    [-36, 148], [-34, 150], [-32, 152], [-28, 153], [-24, 152],
    [-20, 148], [-16, 146], [-14, 142], [-12, 138], [-11, 134],
  ], LAND);

  // ── Greenland ──
  drawContinent(ctx, [
    [83, -42], [82, -25], [78, -18], [74, -20], [72, -22],
    [70, -26], [68, -30], [65, -38], [64, -44], [65, -50],
    [68, -54], [72, -55], [76, -52], [80, -48],
  ], LAND);

  // ── New Zealand ──
  drawContinent(ctx, [
    [-35, 173], [-38, 175], [-42, 172], [-46, 167],
    [-45, 168], [-42, 170], [-38, 173], [-36, 175],
  ], LAND);

  // ── Madagascar ──
  drawContinent(ctx, [
    [-12, 49], [-15, 48], [-18, 45], [-22, 44], [-25, 46],
    [-23, 48], [-20, 48], [-16, 50], [-13, 50],
  ], LAND);

  // ── Add desert/sand accents ──
  // Sahara region
  drawContinent(ctx, [
    [30, -8], [28, 0], [25, 10], [22, 18], [20, 25],
    [18, 28], [20, 22], [22, 15], [24, 8], [26, 2],
    [28, -4],
  ], SAND);

  // Arabian desert
  drawContinent(ctx, [
    [28, 38], [25, 42], [22, 48], [18, 52], [15, 50],
    [14, 45], [18, 40], [22, 38], [25, 36],
  ], SAND);

  // Australian interior
  drawContinent(ctx, [
    [-22, 125], [-24, 130], [-28, 135], [-30, 138],
    [-28, 140], [-26, 138], [-24, 134], [-22, 128],
  ], SAND);

  // ── Soften edges with a slight blur pass ──
  // Draw a subtle coastline glow
  ctx.globalCompositeOperation = "source-over";

  // ── Polar gradient overlays ──
  // North pole
  const northGrad = ctx.createLinearGradient(0, 0, 0, H * 0.12);
  northGrad.addColorStop(0, ICE);
  northGrad.addColorStop(1, "rgba(232, 240, 244, 0)");
  ctx.fillStyle = northGrad;
  ctx.fillRect(0, 0, W, H * 0.12);

  // South pole
  const southGrad = ctx.createLinearGradient(0, H * 0.88, 0, H);
  southGrad.addColorStop(0, "rgba(232, 240, 244, 0)");
  southGrad.addColorStop(1, ICE);
  ctx.fillStyle = southGrad;
  ctx.fillRect(0, H * 0.88, W, H * 0.12);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  return texture;
}
