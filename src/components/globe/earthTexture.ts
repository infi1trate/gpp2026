import * as THREE from "three";

/**
 * Generates a stylized, flat-illustrated Earth texture using Canvas2D.
 * High-detail continent outlines with coastline glow and tonal variation.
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
  // Use quadratic curves through midpoints for smooth coastlines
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

/** Draw a continent with coastline glow for depth */
function drawContinent(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  fill: string
) {
  // Outer glow pass
  ctx.save();
  ctx.shadowColor = COASTLINE_GLOW;
  ctx.shadowBlur = 8;
  drawPoly(ctx, coords, fill, COASTLINE, 2.5);
  ctx.restore();
  // Clean fill pass on top
  drawPoly(ctx, coords, fill, COASTLINE, 1.8);
}

/** Draw internal terrain accent (no coastline) */
function drawAccent(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  fill: string
) {
  drawPoly(ctx, coords, fill);
}

export function createEarthTexture(): THREE.CanvasTexture {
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
  // NORTH AMERICA — highly detailed
  // ══════════════════════════════════════════
  drawContinent(ctx, [
    // Alaska north coast
    [71, -168], [71, -162], [71, -156], [70, -152],
    [66, -164], [64, -166], [62, -164], [60, -162],
    [58, -156], [56, -154], [58, -152], [60, -150],
    // Alaska panhandle south
    [62, -150], [60, -146], [58, -138], [57, -136],
    [56, -133], [55, -131], [54, -130],
    // BC coast
    [53, -129], [51, -128], [50, -127], [49, -126],
    [48, -124],
    // US Pacific coast (detailed)
    [47, -124], [46, -124], [45, -124], [44, -124],
    [43, -124], [42, -124], [41, -124],
    [40, -124], [39, -123], [38, -123], [37, -122],
    [36, -122], [35, -121], [34, -120],
    [33, -118], [32, -117],
    // Baja California tip
    [31, -116], [30, -115], [28, -113],
    [26, -111], [24, -110], [23, -110],
    // Mexico Pacific coast
    [22, -106], [20, -105], [19, -104],
    [18, -103], [17, -101], [16, -98],
    [15, -96], [15, -93], [15, -91],
    // Yucatan
    [18, -91], [20, -90], [21, -87], [21, -86],
    [19, -88], [18, -89],
    // Gulf of Mexico coast
    [20, -91], [22, -90], [24, -90], [26, -90],
    [27, -89], [28, -89], [29, -89],
    [29.5, -90], [30, -90], [30, -89],
    // Mississippi delta
    [29, -89], [30, -88], [30, -86],
    // Florida panhandle
    [30, -85], [30, -84], [30, -82],
    // Florida peninsula
    [29, -81], [28, -81], [27, -80], [26, -80],
    [25, -80], [25, -81], [25, -82],
    [26, -82], [27, -82], [28, -82],
    [29, -82], [30, -82],
    // SE US coast
    [31, -81], [32, -80], [33, -79], [34, -78],
    [35, -76], [36, -76],
    // Mid-Atlantic
    [37, -76], [38, -75], [39, -74],
    [40, -74], [41, -72],
    // New England
    [42, -71], [42, -70], [43, -70],
    [44, -68], [44, -67],
    [45, -67], [47, -65],
    // Maritime Canada
    [47, -61], [46, -60], [45, -61],
    [44, -64], [46, -63],
    [47, -60], [47, -56],
    // Newfoundland
    [48, -53], [49, -54], [50, -56], [51, -56],
    [52, -55],
    // Labrador coast
    [53, -56], [54, -58], [56, -60],
    [58, -62], [60, -64],
    // Hudson Bay east side
    [62, -66], [63, -72], [62, -76],
    [60, -78], [58, -80], [56, -82],
    // Hudson Bay south
    [55, -83], [54, -82], [53, -80],
    [52, -80], [51, -82], [51, -84],
    // Hudson Bay west side
    [52, -86], [54, -86], [56, -88],
    [58, -90], [60, -92], [62, -94],
    // Northern Canada
    [63, -96], [64, -96], [65, -100],
    [66, -104], [68, -108], [69, -112],
    [70, -118], [70, -125], [71, -130],
    [72, -138], [73, -145],
    // Arctic coast back to Alaska
    [72, -150], [71, -158], [71, -168],
  ], LAND);

  // Great Lakes (ocean cutouts)
  // Superior
  drawPoly(ctx, [
    [49, -92], [48, -90], [47, -88], [47, -86], [46, -85],
    [47, -85], [48, -86], [49, -88], [49, -90],
  ], OCEAN_DEEP);
  // Michigan + Huron
  drawPoly(ctx, [
    [46, -87], [45, -86], [44, -85], [43, -84], [42, -83],
    [42, -82], [43, -82], [44, -83], [45, -84], [46, -85],
  ], OCEAN_DEEP);

  // Greenland
  drawContinent(ctx, [
    [84, -40], [83, -28], [82, -22], [80, -18],
    [78, -19], [76, -20], [74, -22], [72, -24],
    [70, -26], [68, -30], [66, -36], [64, -42],
    [62, -46], [62, -50], [64, -52], [66, -54],
    [68, -56], [70, -56], [72, -55], [74, -52],
    [76, -48], [78, -44], [80, -42], [82, -40],
  ], LAND_LIGHT);

  // Greenland ice accent
  drawAccent(ctx, [
    [80, -36], [78, -28], [76, -24], [74, -26],
    [72, -32], [70, -38], [68, -42],
    [70, -44], [72, -46], [74, -44],
    [76, -40], [78, -36],
  ], ICE);

  // ── CENTRAL AMERICA ──
  drawContinent(ctx, [
    [18, -103], [17, -100], [16, -97], [15, -94],
    [14, -90], [13, -88], [12, -86], [11, -84],
    [10, -83], [9, -80], [8, -78], [8, -77],
    [9, -78], [10, -80], [11, -82], [12, -84],
    [13, -86], [14, -88], [15, -91], [16, -94],
    [17, -98], [18, -101],
  ], LAND);

  // Cuba
  drawContinent(ctx, [
    [23, -84], [22.5, -83], [22, -81], [21.5, -80],
    [21, -78], [20, -76], [20, -75],
    [20.5, -76], [21, -77], [21.5, -79],
    [22, -80], [22.5, -82], [23, -83],
  ], LAND);

  // Hispaniola
  drawContinent(ctx, [
    [20, -73], [19.5, -72], [19, -70], [18.5, -69],
    [19, -69], [19.5, -70], [20, -72],
  ], LAND);

  // ══════════════════════════════════════════
  // SOUTH AMERICA
  // ══════════════════════════════════════════
  drawContinent(ctx, [
    // N coast Venezuela/Guyana
    [12, -72], [11, -70], [10.5, -68], [10, -66],
    [9, -62], [8, -60], [7, -58], [6, -56],
    [5, -53], [4, -51], [3, -50], [2, -49],
    // Brazil NE bulge (very recognizable)
    [0, -47], [-1, -45], [-2, -43], [-3, -40],
    [-4, -38], [-5, -36], [-6, -35], [-7, -35],
    [-8, -35], [-9, -35],
    // Brazil east coast
    [-10, -36], [-12, -37], [-13, -38], [-14, -39],
    [-16, -39], [-18, -39], [-19, -40],
    [-20, -40], [-21, -41], [-22, -41],
    [-23, -43], [-24, -44],
    // S Brazil / Uruguay
    [-25, -46], [-27, -48], [-28, -49],
    [-30, -50], [-32, -52], [-33, -53],
    // Argentina coast
    [-34, -55], [-35, -57], [-37, -57],
    [-38, -58], [-39, -60], [-40, -62],
    [-41, -63], [-43, -65], [-45, -66],
    // Patagonia
    [-47, -66], [-49, -67], [-51, -69],
    [-52, -70], [-53, -70], [-54, -68],
    // Tierra del Fuego
    [-55, -66], [-55, -64], [-54, -66],
    [-53, -70], [-52, -72],
    // Chile coast northward
    [-50, -74], [-48, -74], [-46, -74],
    [-44, -73], [-42, -73], [-40, -72],
    [-38, -73], [-36, -72], [-34, -72],
    [-32, -71], [-30, -71],
    [-28, -70], [-26, -70], [-24, -70],
    // Peru coast
    [-22, -70], [-20, -70], [-18, -72],
    [-16, -75], [-14, -76], [-12, -77],
    [-10, -78], [-8, -79], [-6, -80],
    [-4, -80], [-2, -80], [0, -80],
    // Ecuador / Colombia
    [0, -78], [2, -77], [4, -77],
    [6, -76], [8, -74], [10, -74],
    [11, -73], [12, -72],
  ], LAND);

  // Amazon basin darker accent
  drawAccent(ctx, [
    [-1, -72], [-2, -68], [-3, -64], [-4, -60],
    [-5, -56], [-6, -52], [-8, -52],
    [-10, -54], [-10, -58], [-8, -62],
    [-6, -66], [-4, -70], [-2, -72],
  ], LAND_DARK);

  // Andes highlight
  drawAccent(ctx, [
    [-5, -79], [-10, -77], [-15, -75], [-20, -70],
    [-25, -69], [-30, -70], [-35, -71],
    [-35, -72], [-30, -71], [-25, -70],
    [-20, -71], [-15, -76], [-10, -78], [-5, -80],
  ], LAND_DARK);

  // ══════════════════════════════════════════
  // EUROPE — detailed
  // ══════════════════════════════════════════

  // Iberian Peninsula
  drawContinent(ctx, [
    [44, -9], [43.5, -8], [43, -6], [43, -3],
    [42, -2], [41, 0], [40, 0],
    [39, -1], [38, -3], [37, -5], [36, -6],
    [36, -5], [36, -3], [37, -1], [38, 0],
    [39, 2], [40, 3], [41, 3],
    [42, 3], [43, 3], [43.5, 2],
    [44, 0], [44, -2],
  ], LAND);

  // France / Benelux / Germany / Central Europe + Scandinavia mega block
  drawContinent(ctx, [
    // France Atlantic coast
    [48, -4], [47, -3], [46, -2], [44, -1],
    [44, 1], [44, 3],
    // Riviera
    [43, 5], [43, 7],
    // Up through Switzerland
    [46, 8], [47, 7], [48, 7],
    // Benelux
    [49, 4], [51, 4], [52, 5], [53, 6],
    // Denmark
    [54, 8], [55, 9], [56, 9], [57, 10],
    // Southern Sweden
    [56, 13], [55, 14],
    // Germany / Poland Baltic coast
    [54, 14], [54, 16], [54, 18], [54, 20],
    // Baltics
    [56, 22], [58, 24], [59, 26],
    // Finland
    [60, 26], [62, 28], [64, 28],
    [66, 26], [68, 24], [70, 22],
    // Norway north cape
    [71, 26], [71, 22], [70, 18],
    [70, 14], [69, 10], [68, 8],
    // Norway coast south
    [66, 6], [64, 6], [62, 6],
    [60, 6], [59, 6], [58, 6],
    // Back to Denmark
    [57, 8], [56, 8],
    // North Sea coast
    [54, 8], [53, 5], [52, 4],
    [51, 3], [50, 2], [49, 0],
    [48, -2], [48, -4],
  ], LAND);

  // Central/Eastern Europe + Balkans
  drawContinent(ctx, [
    [54, 14], [52, 16], [50, 18], [48, 18],
    [46, 16], [46, 18], [46, 20],
    // Balkans
    [44, 22], [43, 24], [42, 24],
    [40, 22], [39, 20], [38, 22],
    [36, 22], [36, 24], [38, 26],
    [40, 26], [40, 28], [42, 28],
    // Romania/Ukraine
    [44, 28], [46, 30], [48, 32],
    [50, 32], [52, 30], [54, 28],
    [54, 24], [54, 20], [54, 18],
    [54, 16],
  ], LAND);

  // Italy boot
  drawContinent(ctx, [
    [46, 8], [45, 10], [44.5, 11], [44, 12],
    [43, 13], [42, 14], [41, 15],
    [40, 16], [39, 16], [38, 16],
    [38, 15], [37.5, 15],
    // Toe
    [38, 16], [38, 15.5],
    [39, 14], [40, 13],
    [41, 12], [42, 12],
    [43, 11], [44, 10], [45, 9],
  ], LAND);

  // Sicily
  drawContinent(ctx, [
    [38, 12], [37.5, 13], [37, 14], [37, 15],
    [38, 15], [38.5, 14], [38, 13],
  ], LAND);

  // Sardinia
  drawContinent(ctx, [
    [41, 9], [40, 9.5], [39, 9.5], [39, 9],
    [40, 8.5], [41, 8.5],
  ], LAND);

  // Corsica
  drawContinent(ctx, [
    [43, 9], [42.5, 9.5], [42, 9.5], [42, 9],
    [42.5, 8.5], [43, 8.5],
  ], LAND);

  // Greece / Peloponnese
  drawContinent(ctx, [
    [40, 22], [39, 22], [38.5, 22], [38, 23],
    [37.5, 22], [37, 22], [36.5, 22.5],
    [37, 24], [38, 24], [39, 24], [40, 24],
    [40, 23],
  ], LAND);

  // Crete
  drawContinent(ctx, [
    [35.5, 24], [35, 25], [35, 26], [35.5, 26], [35.5, 25],
  ], LAND);

  // United Kingdom - Great Britain
  drawContinent(ctx, [
    [58.5, -5], [58, -3], [57, -2], [56, -3],
    [55, -2], [54, -1], [53, 0], [52.5, 0.5],
    [52, 1], [51.5, 1], [51, 0.5],
    [50.5, -1], [50, -3], [50, -5],
    [50.5, -5], [51, -4], [52, -4],
    [53, -3], [54, -4], [55, -5],
    [56, -5], [57, -6], [58, -6], [58.5, -5],
  ], LAND);

  // Ireland
  drawContinent(ctx, [
    [55.5, -10], [55, -8], [54, -6], [53, -6],
    [52, -7], [51.5, -9], [52, -10],
    [53, -10.5], [54, -10], [55, -10],
  ], LAND);

  // Iceland
  drawContinent(ctx, [
    [66.5, -22], [66, -18], [65, -14], [64, -14],
    [63.5, -16], [64, -20], [65, -24], [66, -23],
  ], LAND_LIGHT);

  // ══════════════════════════════════════════
  // AFRICA — detailed
  // ══════════════════════════════════════════
  drawContinent(ctx, [
    // Morocco / N coast
    [36, -6], [35.5, -3], [35, 0], [34.5, 2],
    [34, 5], [33, 8], [32, 10],
    // Tunisia
    [34, 10], [37, 10], [37, 11],
    [34, 11], [33, 12],
    // Libya
    [32, 14], [31, 16], [30, 18], [30, 22],
    // Egypt
    [30, 25], [31, 28], [30, 30], [29, 32],
    [27, 34], [25, 35], [23, 36],
    // Sudan
    [20, 38], [18, 40], [15, 42],
    // Horn of Africa
    [12, 44], [10, 46], [8, 48],
    [6, 49], [4, 48], [2, 46],
    [1, 44], [0, 42],
    // East coast
    [-2, 41], [-4, 40], [-6, 39],
    [-8, 38], [-10, 40], [-12, 40],
    [-14, 40],
    // Mozambique
    [-16, 38], [-18, 36], [-20, 36],
    [-22, 35], [-24, 34], [-26, 33],
    // South Africa
    [-28, 30], [-30, 28], [-32, 26],
    [-34, 24], [-34.5, 20], [-34, 18],
    // West coast S Africa
    [-32, 16], [-28, 14], [-24, 12],
    [-20, 12], [-16, 12], [-12, 10],
    // Gulf of Guinea
    [-8, 8], [-5, 6], [-3, 5], [0, 5],
    [3, 5], [5, 4], [5, 2],
    // West Africa bulge
    [6, -2], [6, -4], [5, -6],
    [6, -8], [8, -10], [10, -13],
    [12, -16], [14, -17], [15, -17],
    // Senegal
    [14, -17], [13, -16], [12, -16],
    [13, -16], [14, -17],
    [16, -16], [18, -16], [20, -16],
    [22, -16], [24, -14],
    [26, -13], [28, -12], [30, -10],
    [32, -8], [34, -6], [36, -6],
  ], LAND);

  // Sahara Desert accent
  drawAccent(ctx, [
    [32, -4], [30, 0], [28, 6], [26, 12],
    [24, 18], [22, 22], [20, 26],
    [18, 28], [16, 26], [18, 20],
    [20, 14], [22, 8], [24, 4],
    [26, 0], [28, -4], [30, -6],
  ], SAND);

  // Sahara lighter center
  drawAccent(ctx, [
    [28, 0], [26, 6], [24, 12], [22, 16],
    [24, 14], [26, 8], [28, 2],
  ], SAND_LIGHT);

  // Congo basin
  drawAccent(ctx, [
    [4, 16], [2, 20], [0, 24], [-2, 28],
    [-4, 28], [-4, 24], [-2, 20], [0, 16], [2, 14],
  ], LAND_DARK);

  // Madagascar
  drawContinent(ctx, [
    [-12, 49], [-14, 48], [-16, 47], [-18, 46],
    [-20, 44.5], [-22, 44], [-24, 44],
    [-25, 45], [-25, 47], [-24, 48],
    [-22, 49], [-20, 49.5], [-18, 50],
    [-16, 50], [-14, 50], [-12, 49.5],
  ], LAND);

  // ══════════════════════════════════════════
  // ASIA — Russia + Central/East/South
  // ══════════════════════════════════════════
  // Russia mega landmass
  drawContinent(ctx, [
    // From Scandinavia border east
    [70, 30], [71, 36], [72, 42], [72, 50],
    [73, 58], [74, 66], [74, 74],
    [73, 82], [72, 90], [72, 100],
    [72, 110], [72, 120], [71, 128],
    [70, 135], [68, 142], [66, 150],
    [64, 158], [62, 166], [61, 170],
    // Kamchatka
    [58, 164], [56, 162], [54, 158],
    [52, 156], [50, 154],
    // Far east coast
    [48, 142], [46, 138], [44, 136],
    // Korea border
    [42, 130], [40, 128], [38, 128],
    [36, 127], [34, 126],
    // China coast
    [32, 122], [30, 122], [28, 120],
    [26, 118], [24, 116], [22, 114],
    [20, 110],
    // Vietnam
    [18, 108], [16, 108], [14, 109],
    [12, 108], [10, 106], [8, 106],
    // Thailand/Myanmar
    [8, 100], [10, 98], [12, 98],
    [14, 98], [16, 98], [18, 98],
    [20, 98], [22, 96],
    // Bangladesh/Myanmar
    [22, 92], [24, 90], [26, 88],
    // Himalayan border
    [28, 86], [30, 82], [32, 78],
    [34, 76], [36, 74], [36, 70],
    // Central Asia
    [36, 66], [34, 62], [32, 58],
    [30, 54], [28, 50],
    // Turkey / Middle East border
    [36, 36], [38, 34], [40, 30],
    [42, 30],
    // Caucasus
    [42, 32], [44, 38], [46, 42],
    [48, 44], [50, 46], [52, 44],
    [54, 42], [56, 40], [58, 38],
    [60, 36], [62, 34], [64, 32],
    [66, 30], [68, 30], [70, 30],
  ], LAND);

  // Siberian tundra highlight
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

  // India subcontinent
  drawContinent(ctx, [
    [32, 72], [30, 74], [28, 76], [26, 78],
    [24, 79], [22, 79], [20, 78],
    [18, 77], [16, 78], [14, 78],
    [12, 78], [10, 78], [8, 77],
    // Southern tip
    [7, 78], [8, 80],
    [10, 80], [12, 80], [14, 80],
    [16, 80], [18, 82], [20, 84],
    [22, 88], [24, 88], [26, 88],
    [28, 84], [30, 80], [32, 76],
    [32, 74],
  ], LAND);

  // Indian desert (Thar)
  drawAccent(ctx, [
    [28, 70], [26, 72], [24, 74], [22, 74],
    [24, 72], [26, 70], [28, 68],
  ], SAND);

  // Sri Lanka
  drawContinent(ctx, [
    [10, 80], [9, 80], [7.5, 80.5], [6.5, 81],
    [7, 82], [8.5, 82], [10, 81],
  ], LAND);

  // ── Arabian Peninsula ──
  drawContinent(ctx, [
    [30, 34], [28, 36], [26, 40], [24, 44],
    [22, 48], [20, 52], [18, 54],
    [16, 52], [14, 48], [12, 44],
    [14, 42], [16, 40], [18, 38],
    [20, 36], [22, 36], [24, 36],
    [26, 36], [28, 34],
  ], LAND);

  // Arabian desert
  drawAccent(ctx, [
    [26, 40], [24, 44], [22, 48], [20, 50],
    [22, 48], [24, 44], [26, 42],
  ], SAND);

  // Turkey
  drawContinent(ctx, [
    [42, 28], [41, 30], [40, 32], [39, 34],
    [37, 36], [36, 36], [36, 34],
    [36, 32], [37, 30], [38, 28],
    [39, 26], [40, 26], [41, 27],
  ], LAND);

  // ── Japan ──
  // Honshu + Shikoku + Kyushu
  drawContinent(ctx, [
    [41, 140], [40, 140], [39, 139],
    [38, 138], [36, 136], [35, 135],
    [34, 134], [33, 132], [33, 130],
    [34, 130], [35, 132],
    [36, 134], [38, 136], [39, 138],
    [40, 139],
  ], LAND);

  // Hokkaido
  drawContinent(ctx, [
    [45, 142], [44, 145], [43, 145],
    [42, 144], [42, 142], [43, 141],
    [44, 141],
  ], LAND);

  // Taiwan
  drawContinent(ctx, [
    [25.5, 120], [24.5, 121.5], [23, 121],
    [22, 120.5], [23, 119.5], [24.5, 119.5],
  ], LAND);

  // Philippines
  drawContinent(ctx, [
    [19, 120], [17, 122], [15, 122],
    [13, 124], [11, 124], [9, 126],
    [11, 126], [13, 126], [15, 124],
    [17, 124], [19, 122],
  ], LAND);

  // ── SE Asian Islands ──
  // Sumatra
  drawContinent(ctx, [
    [5.5, 95], [4, 98], [2, 100], [0, 102],
    [-2, 104], [-4, 105], [-5, 106],
    [-4, 104], [-2, 102], [0, 100],
    [2, 98], [4, 96],
  ], LAND);

  // Java
  drawContinent(ctx, [
    [-6, 106], [-7, 108], [-7.5, 110], [-8, 112],
    [-8, 114], [-7.5, 114], [-7, 112],
    [-6.5, 110], [-6, 108],
  ], LAND);

  // Borneo
  drawContinent(ctx, [
    [7, 110], [5, 112], [3, 114], [1, 116],
    [-1, 116], [-3, 114], [-3, 112],
    [-1, 110], [1, 108], [3, 108], [5, 108],
  ], LAND);

  // Sulawesi
  drawContinent(ctx, [
    [2, 120], [0, 122], [-2, 122], [-4, 120],
    [-2, 118], [0, 118], [2, 120],
  ], LAND);

  // Papua New Guinea
  drawContinent(ctx, [
    [-2, 138], [-3, 140], [-4, 142],
    [-6, 144], [-8, 146], [-10, 148],
    [-10, 150], [-8, 148], [-6, 146],
    [-4, 144], [-2, 142], [-1, 140],
    [-2, 138],
  ], LAND);

  // ══════════════════════════════════════════
  // AUSTRALIA
  // ══════════════════════════════════════════
  drawContinent(ctx, [
    // Top (N coast with Gulf of Carpentaria indent)
    [-12, 130], [-11, 132], [-11, 134],
    [-12, 136], [-14, 136], [-16, 136],
    [-14, 138], [-12, 140],
    [-14, 142], [-16, 145],
    [-18, 146],
    // East coast
    [-20, 148], [-22, 150], [-24, 152],
    [-26, 153], [-28, 153],
    // SE corner
    [-30, 152], [-32, 151], [-34, 150],
    [-36, 148], [-38, 146],
    // South coast
    [-38, 142], [-38, 138], [-36, 136],
    [-36, 132], [-34, 128],
    // Great Australian Bight
    [-34, 124], [-34, 120],
    // SW corner
    [-34, 116], [-32, 115], [-30, 115],
    // West coast
    [-26, 113], [-22, 114], [-18, 116],
    [-16, 120], [-14, 124], [-12, 128],
  ], LAND);

  // Australian outback
  drawAccent(ctx, [
    [-22, 124], [-24, 128], [-26, 132],
    [-28, 136], [-30, 134], [-28, 130],
    [-26, 126], [-24, 122],
  ], SAND);

  // Eastern highlands
  drawAccent(ctx, [
    [-18, 146], [-22, 148], [-26, 150],
    [-30, 150], [-32, 148],
    [-30, 148], [-26, 148], [-22, 146],
    [-18, 144],
  ], LAND_DARK);

  // Tasmania
  drawContinent(ctx, [
    [-40, 145], [-41, 146], [-42, 147],
    [-43, 148], [-42, 148], [-41, 147.5],
    [-40, 146.5],
  ], LAND);

  // ── NEW ZEALAND ──
  drawContinent(ctx, [
    [-35, 174], [-36, 175], [-37, 176],
    [-39, 177], [-41, 176],
    [-40, 174], [-38, 173], [-36, 173],
  ], LAND);

  drawContinent(ctx, [
    [-42, 172], [-43, 171], [-44, 170],
    [-46, 168], [-47, 168],
    [-46, 170], [-44, 172], [-42, 173],
  ], LAND);

  // ══════════════════════════════════════════
  // TERRAIN HIGHLIGHTS — tonal variation
  // ══════════════════════════════════════════

  // Rocky Mountains highlight
  drawAccent(ctx, [
    [60, -120], [55, -118], [50, -116],
    [45, -112], [40, -108], [35, -106],
    [35, -108], [40, -110], [45, -114],
    [50, -118], [55, -120], [60, -122],
  ], LAND_DARK);

  // European highlands
  drawAccent(ctx, [
    [48, 8], [47, 10], [46, 12], [46, 14],
    [47, 14], [48, 12], [48, 10],
  ], LAND_HIGHLIGHT);

  // ══════════════════════════════════════════
  // ICE CAPS
  // ══════════════════════════════════════════
  // Arctic
  ctx.fillStyle = ICE;
  ctx.fillRect(0, 0, W, H * 0.035);

  const northGrad = ctx.createLinearGradient(0, 0, 0, H * 0.09);
  northGrad.addColorStop(0, ICE);
  northGrad.addColorStop(1, "rgba(228, 238, 244, 0)");
  ctx.fillStyle = northGrad;
  ctx.fillRect(0, 0, W, H * 0.09);

  // Antarctic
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

  return texture;
}
