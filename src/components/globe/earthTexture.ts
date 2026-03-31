import * as THREE from "three";

/**
 * Generates a stylized, flat-illustrated Earth texture using Canvas2D.
 * Draws recognizable continent shapes in PizzaDAO's pastel palette.
 */

const W = 2048;
const H = 1024;

// Higher-contrast pastel palette
const OCEAN = "#7ec8e3";       // richer sky-blue ocean
const OCEAN_DEEP = "#6ab8d6";  // slightly deeper for variation
const LAND = "#8cc87a";        // vivid sage green
const LAND_DARK = "#74b868";   // darker green for depth
const LAND_LIGHT = "#a8dc96";  // highlight green
const SAND = "#e8d49c";        // warm sand
const ICE = "#e4eef4";         // polar caps

function ll(lat: number, lng: number): [number, number] {
  const x = ((lng + 180) / 360) * W;
  const y = ((90 - lat) / 180) * H;
  return [x, y];
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  fill: string,
  stroke?: string
) {
  if (coords.length < 3) return;
  ctx.beginPath();
  const [sx, sy] = ll(coords[0][0], coords[0][1]);
  ctx.moveTo(sx, sy);
  for (let i = 1; i < coords.length; i++) {
    const [x, y] = ll(coords[i][0], coords[i][1]);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Ocean gradient background
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
  oceanGrad.addColorStop(0, OCEAN);
  oceanGrad.addColorStop(0.3, OCEAN_DEEP);
  oceanGrad.addColorStop(0.5, OCEAN);
  oceanGrad.addColorStop(0.7, OCEAN_DEEP);
  oceanGrad.addColorStop(1, OCEAN);
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ocean texture - horizontal lines
  ctx.globalAlpha = 0.04;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1;
  for (let y = 0; y < H; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const coastline = "#5a9e6a";

  // ── NORTH AMERICA ──
  // Main continent - much more detailed
  drawPoly(ctx, [
    // Alaska
    [71, -168], [72, -155], [64, -153], [62, -150], [60, -147],
    [58, -137], [56, -133], [55, -131],
    // West coast Canada
    [54, -130], [52, -128], [50, -127], [48, -124],
    // US West coast
    [46, -124], [42, -124], [40, -124], [38, -123], [36, -122],
    [34, -120], [32, -117], [30, -114],
    // Mexico west
    [28, -112], [26, -110], [24, -108], [22, -106], [20, -105],
    // Mexico south
    [18, -103], [16, -96], [15, -92],
    // Gulf coast back up
    [18, -92], [20, -90], [22, -90], [25, -90],
    [28, -90], [29, -89], [30, -88],
    // US Gulf coast
    [30, -85], [30, -82], [28, -82], [26, -80], [25, -80],
    // Florida
    [25, -81], [27, -80], [28, -80],
    // US East coast
    [30, -80], [32, -79], [34, -77], [36, -76], [38, -74],
    [40, -74], [41, -72], [42, -70],
    // New England
    [43, -70], [44, -68], [45, -66], [46, -64], [47, -62],
    // Maritime Canada
    [48, -60], [47, -56], [48, -54], [50, -56], [52, -56],
    // Labrador
    [54, -58], [56, -60], [58, -62], [60, -64],
    // Hudson Bay east
    [62, -68], [60, -78], [58, -80], [56, -82],
    // Hudson Bay south
    [54, -84], [52, -80], [50, -84], [52, -88],
    // Hudson Bay west
    [56, -88], [58, -92], [60, -94], [62, -96],
    // Northern Canada
    [64, -96], [66, -100], [68, -105], [70, -110],
    [70, -120], [72, -128], [74, -140],
    // Arctic coast
    [72, -155], [71, -168],
  ], LAND, coastline);

  // Great Lakes negative space (darker ocean patches)
  drawPoly(ctx, [
    [48, -92], [47, -88], [46, -84], [44, -82], [42, -80],
    [42, -82], [44, -86], [46, -88], [47, -90],
  ], OCEAN);

  // ── CENTRAL AMERICA ──
  drawPoly(ctx, [
    [18, -103], [16, -96], [15, -92], [14, -88], [12, -86],
    [10, -84], [9, -80], [8, -78],
    [9, -79], [10, -82], [12, -84], [14, -90],
    [16, -94], [18, -100],
  ], LAND, coastline);

  // Cuba
  drawPoly(ctx, [
    [23, -84], [22, -82], [21, -80], [20, -77], [20, -75],
    [21, -76], [22, -78], [23, -81],
  ], LAND, coastline);

  // ── SOUTH AMERICA ──
  drawPoly(ctx, [
    // North coast
    [12, -72], [11, -70], [10, -67], [8, -62], [7, -58],
    [5, -52], [3, -50], [1, -48],
    // Brazil NE bulge
    [-1, -45], [-3, -40], [-5, -35], [-7, -35], [-8, -35],
    // Brazil east coast
    [-10, -36], [-13, -38], [-15, -39], [-18, -39],
    [-20, -40], [-22, -41], [-23, -43],
    // South Brazil / Uruguay
    [-25, -45], [-28, -48], [-30, -50], [-32, -52],
    // Argentina
    [-34, -55], [-36, -57], [-38, -58], [-40, -62],
    [-42, -64], [-44, -65], [-46, -67],
    // Patagonia
    [-48, -68], [-50, -70], [-52, -70], [-54, -68],
    [-55, -66], [-55, -64],
    // Tierra del Fuego
    [-54, -68], [-53, -72],
    // Chile coast up
    [-52, -74], [-48, -74], [-44, -72], [-40, -72],
    [-38, -72], [-36, -72], [-34, -72], [-32, -71],
    [-30, -71], [-28, -70], [-26, -70],
    // Peru
    [-24, -70], [-20, -70], [-16, -75], [-14, -76],
    [-12, -77], [-10, -78], [-8, -78], [-6, -80],
    [-4, -80], [-2, -80],
    // Ecuador / Colombia
    [0, -78], [2, -77], [4, -77], [6, -76], [8, -74],
    [10, -74], [12, -72],
  ], LAND, coastline);

  // ── EUROPE ──
  // Iberian Peninsula
  drawPoly(ctx, [
    [44, -9], [43, -8], [43, -3], [42, -2], [41, 0],
    [40, 0], [39, -1], [38, -4], [37, -6], [36, -6],
    [36, -5], [37, -2], [38, 0], [39, 2], [40, 3],
    [42, 3], [43, 3], [44, 2], [44, 0],
  ], LAND, coastline);

  // Main Europe
  drawPoly(ctx, [
    // France / Benelux
    [44, -1], [46, 2], [48, 2], [49, 3], [51, 4],
    [52, 5], [53, 6],
    // Denmark / North Sea
    [54, 8], [55, 9], [56, 10], [57, 10], [58, 12],
    // Scandinavia south
    [56, 14], [55, 14], [54, 14],
    // Germany / Poland
    [54, 18], [54, 20], [52, 22], [50, 20], [48, 18],
    // Balkans
    [46, 20], [44, 22], [42, 24], [40, 24], [38, 24],
    [36, 22], [35, 24], [36, 28],
    // Turkey (European)
    [40, 28], [42, 28], [44, 28],
    // Back through Central Europe
    [46, 26], [48, 24], [50, 22],
    // Baltic
    [54, 22], [56, 22], [58, 24], [60, 26],
    // Finland
    [62, 28], [64, 28], [66, 26], [68, 22],
    // Norway coast
    [70, 20], [71, 16], [70, 12], [68, 8],
    [66, 6], [64, 6], [62, 6], [60, 6],
    [58, 6], [56, 8],
    // Back to start
    [54, 8], [52, 4], [50, 2], [48, 0], [46, -1],
  ], LAND, coastline);

  // Scandinavia
  drawPoly(ctx, [
    [58, 6], [60, 6], [62, 6], [64, 8], [66, 10],
    [68, 14], [70, 16], [71, 18], [70, 22],
    [68, 24], [66, 26], [64, 28], [62, 28],
    [60, 26], [58, 24], [58, 20], [58, 16],
    [58, 12], [58, 8],
  ], LAND, coastline);

  // Italy
  drawPoly(ctx, [
    [46, 8], [45, 10], [44, 12], [43, 14], [42, 15],
    [41, 16], [40, 16], [39, 16], [38, 16],
    [37, 15], [38, 13], [39, 12], [40, 13],
    [42, 13], [44, 11], [46, 8],
  ], LAND, coastline);

  // Sicily
  drawPoly(ctx, [
    [38, 13], [37, 14], [37, 15], [38, 15], [38, 14],
  ], LAND, coastline);

  // Greece
  drawPoly(ctx, [
    [40, 22], [39, 22], [38, 22], [37, 22], [36, 22],
    [37, 24], [38, 24], [39, 24], [40, 24],
  ], LAND, coastline);

  // UK
  drawPoly(ctx, [
    [58, -5], [57, -3], [55, -2], [53, -1], [52, 0],
    [51, 0], [50, -2], [50, -4], [51, -5],
    [52, -4], [54, -4], [56, -5], [58, -6],
  ], LAND, coastline);

  // Ireland
  drawPoly(ctx, [
    [55, -10], [54, -8], [53, -6], [52, -7], [51, -9],
    [52, -10], [54, -10],
  ], LAND, coastline);

  // Iceland
  drawPoly(ctx, [
    [66, -22], [65, -18], [64, -14], [63, -16],
    [64, -20], [65, -24],
  ], LAND, coastline);

  // ── AFRICA ──
  drawPoly(ctx, [
    // Morocco / North coast
    [36, -6], [35, -2], [35, 0], [34, 2], [33, 5],
    [32, 8], [31, 10],
    // Tunisia / Libya
    [34, 10], [33, 12], [32, 15], [30, 18],
    // Egypt
    [30, 25], [28, 30], [26, 32], [24, 34],
    // Horn of Africa
    [20, 38], [15, 42], [12, 44], [10, 46],
    [8, 48], [5, 48], [2, 46],
    // East Africa coast
    [0, 42], [-2, 40], [-4, 40], [-6, 38],
    [-8, 38], [-10, 40], [-12, 40],
    // Mozambique
    [-15, 40], [-18, 36], [-22, 35], [-25, 34],
    // South Africa
    [-28, 30], [-30, 28], [-32, 26], [-34, 22],
    [-35, 18], [-34, 16],
    // West coast up
    [-30, 16], [-25, 14], [-20, 12], [-15, 12],
    [-10, 10], [-8, 8], [-5, 6], [-2, 4],
    [0, 2], [2, 0], [4, -2], [5, -4],
    // West Africa bulge
    [6, -6], [8, -8], [10, -12], [12, -16],
    [14, -17], [15, -16],
    // Senegal / Mauritania
    [16, -16], [18, -16], [20, -16], [22, -16],
    [24, -15], [26, -14], [28, -13],
    [30, -10], [32, -8], [34, -6], [36, -6],
  ], LAND, coastline);

  // Madagascar
  drawPoly(ctx, [
    [-12, 49], [-14, 48], [-17, 46], [-20, 44],
    [-23, 44], [-25, 46], [-24, 48],
    [-20, 49], [-16, 50], [-13, 50],
  ], LAND, coastline);

  // ── ASIA ──
  // Russia + Central/East Asia massive landmass
  drawPoly(ctx, [
    // From Europe border eastward
    [70, 30], [72, 40], [72, 50], [73, 60],
    [74, 70], [74, 80], [72, 90], [72, 100],
    [72, 110], [72, 120], [70, 130], [68, 140],
    [66, 150], [64, 160], [62, 168], [60, 170],
    // Kamchatka
    [56, 162], [52, 158], [50, 155],
    // Russian far east coast
    [48, 140], [46, 138], [44, 135],
    // Korea
    [42, 130], [40, 128], [38, 128], [36, 128],
    [34, 126],
    // China coast
    [32, 122], [30, 122], [28, 120], [26, 118],
    [24, 116], [22, 114], [20, 110],
    // Vietnam
    [18, 106], [16, 108], [14, 108], [12, 108],
    [10, 106], [8, 106],
    // SE Asia mainland
    [6, 100], [8, 98], [10, 98], [12, 100],
    [14, 100], [16, 100], [18, 100], [20, 100],
    // Myanmar / Bangladesh
    [22, 92], [24, 90], [26, 88],
    // India north border
    [28, 82], [30, 78], [32, 76], [34, 74],
    [36, 72], [36, 68],
    // Afghanistan / Iran
    [34, 62], [32, 58], [30, 52], [28, 50],
    // Turkey
    [36, 36], [38, 32], [40, 30], [42, 30],
    // Caucasus back to Russia
    [44, 40], [48, 44], [52, 44], [56, 42],
    [60, 40], [64, 36], [68, 32], [70, 30],
  ], LAND, coastline);

  // India
  drawPoly(ctx, [
    [32, 72], [30, 74], [28, 76], [26, 78],
    [24, 78], [22, 78], [20, 76], [18, 76],
    [16, 78], [14, 78], [12, 78], [10, 78],
    [8, 77], [8, 80], [10, 80], [12, 80],
    [14, 80], [16, 80], [18, 82], [20, 84],
    [22, 88], [24, 88], [26, 88], [28, 82],
    [30, 78], [32, 74],
  ], LAND, coastline);

  // Sri Lanka
  drawPoly(ctx, [
    [10, 80], [8, 80], [6, 81], [7, 82], [9, 82], [10, 81],
  ], LAND, coastline);

  // Japan - Honshu
  drawPoly(ctx, [
    [42, 140], [40, 140], [38, 138], [36, 136],
    [34, 134], [33, 132], [34, 130],
    [36, 132], [38, 136], [40, 138], [42, 140],
  ], LAND, coastline);

  // Japan - Hokkaido
  drawPoly(ctx, [
    [45, 142], [44, 144], [43, 145], [42, 144],
    [42, 142], [43, 141], [44, 140],
  ], LAND, coastline);

  // Taiwan
  drawPoly(ctx, [
    [25, 120], [24, 121], [23, 121], [22, 120],
    [23, 119], [24, 119],
  ], LAND, coastline);

  // Philippines (simplified)
  drawPoly(ctx, [
    [18, 120], [16, 122], [14, 122], [12, 124],
    [10, 124], [8, 126], [10, 126], [12, 126],
    [14, 124], [16, 124], [18, 122],
  ], LAND, coastline);

  // ── SOUTHEAST ASIAN ISLANDS ──
  // Sumatra
  drawPoly(ctx, [
    [5, 96], [3, 98], [1, 100], [-1, 102],
    [-3, 104], [-5, 105], [-6, 106],
    [-5, 104], [-3, 102], [-1, 100], [1, 98], [3, 96],
  ], LAND, coastline);

  // Borneo
  drawPoly(ctx, [
    [7, 110], [5, 112], [3, 114], [1, 116],
    [-1, 116], [-3, 114], [-3, 112],
    [-1, 110], [1, 108], [3, 108], [5, 108],
  ], LAND, coastline);

  // Papua New Guinea
  drawPoly(ctx, [
    [-2, 140], [-4, 142], [-6, 144], [-8, 146],
    [-10, 148], [-10, 150], [-8, 148],
    [-6, 146], [-4, 144], [-2, 142],
    [-1, 140], [-2, 138],
  ], LAND, coastline);

  // ── AUSTRALIA ──
  drawPoly(ctx, [
    // Top
    [-12, 130], [-11, 134], [-12, 138], [-14, 142],
    [-16, 145], [-18, 146],
    // East coast
    [-20, 148], [-22, 150], [-24, 152],
    [-26, 153], [-28, 153],
    // SE corner
    [-32, 152], [-34, 150], [-36, 148],
    // South coast
    [-38, 146], [-38, 142], [-38, 138],
    [-36, 136], [-36, 132],
    // SW corner
    [-34, 118], [-32, 116], [-30, 115],
    // West coast
    [-26, 113], [-22, 114], [-18, 116],
    [-16, 120], [-14, 124], [-12, 128],
  ], LAND, coastline);

  // Tasmania
  drawPoly(ctx, [
    [-40, 145], [-42, 146], [-43, 148],
    [-42, 148], [-41, 147], [-40, 146],
  ], LAND, coastline);

  // ── NEW ZEALAND ──
  // North Island
  drawPoly(ctx, [
    [-35, 174], [-37, 175], [-39, 176], [-41, 175],
    [-40, 174], [-38, 173], [-36, 173],
  ], LAND, coastline);

  // South Island
  drawPoly(ctx, [
    [-42, 172], [-44, 170], [-46, 168], [-47, 168],
    [-46, 170], [-44, 172], [-42, 173],
  ], LAND, coastline);

  // ── GREENLAND ──
  drawPoly(ctx, [
    [84, -42], [83, -30], [82, -22], [80, -18],
    [78, -18], [76, -20], [74, -22], [72, -24],
    [70, -28], [68, -34], [66, -40], [64, -44],
    [64, -48], [66, -52], [68, -54], [70, -56],
    [72, -56], [74, -54], [76, -50], [78, -46],
    [80, -44], [82, -42],
  ], LAND, coastline);

  // ── MIDDLE EAST (Arabian Peninsula) ──
  drawPoly(ctx, [
    [30, 34], [28, 36], [26, 40], [24, 44],
    [22, 48], [20, 52], [18, 54], [16, 52],
    [14, 48], [12, 44], [14, 42], [16, 40],
    [18, 38], [20, 36], [22, 36], [24, 36],
    [26, 36], [28, 34],
  ], LAND, coastline);

  // ── TERRAIN ACCENTS ──
  // Sahara Desert
  drawPoly(ctx, [
    [30, -2], [28, 4], [26, 10], [24, 16],
    [22, 20], [20, 24], [18, 28],
    [20, 26], [22, 20], [24, 14],
    [26, 8], [28, 2],
  ], SAND);

  // Arabian Desert
  drawPoly(ctx, [
    [26, 40], [24, 44], [22, 48], [20, 50],
    [22, 48], [24, 44], [26, 42],
  ], SAND);

  // Australian Outback
  drawPoly(ctx, [
    [-22, 126], [-24, 130], [-26, 134], [-28, 138],
    [-30, 136], [-28, 132], [-26, 128], [-24, 124],
  ], SAND);

  // Highlands / darker accent - Amazon
  drawPoly(ctx, [
    [-2, -68], [-4, -64], [-6, -60], [-8, -56],
    [-10, -52], [-8, -54], [-6, -58], [-4, -62],
    [-2, -66],
  ], LAND_DARK);

  // Congo basin
  drawPoly(ctx, [
    [4, 18], [2, 22], [0, 26], [-2, 28],
    [-4, 26], [-2, 22], [0, 18], [2, 16],
  ], LAND_DARK);

  // Siberian highlight
  drawPoly(ctx, [
    [66, 70], [64, 80], [62, 90], [60, 100],
    [62, 95], [64, 85], [66, 75],
  ], LAND_LIGHT);

  // ── ICE CAPS ──
  // Arctic
  ctx.fillStyle = ICE;
  ctx.fillRect(0, 0, W, H * 0.04);

  const northGrad = ctx.createLinearGradient(0, 0, 0, H * 0.10);
  northGrad.addColorStop(0, ICE);
  northGrad.addColorStop(1, "rgba(228, 238, 244, 0)");
  ctx.fillStyle = northGrad;
  ctx.fillRect(0, 0, W, H * 0.10);

  // Antarctic
  ctx.fillStyle = ICE;
  ctx.fillRect(0, H * 0.94, W, H * 0.06);

  const southGrad = ctx.createLinearGradient(0, H * 0.88, 0, H);
  southGrad.addColorStop(0, "rgba(228, 238, 244, 0)");
  southGrad.addColorStop(1, ICE);
  ctx.fillStyle = southGrad;
  ctx.fillRect(0, H * 0.88, W, H * 0.12);

  // ── Subtle coastline glow ──
  // Re-draw continents with a soft outer glow for depth
  ctx.globalCompositeOperation = "source-over";

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;

  return texture;
}
