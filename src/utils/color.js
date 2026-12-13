// Page tint: picks a dominant colour from a banner and applies it to the
// fixed page background (see .page-bg in App.css).

const SAMPLE_W = 32;
const SAMPLE_H = 18;
const HUE_BINS = 12;
const LOAD_TIMEOUT_MS = 8000;

// Allowed range for the tint so posters and text always stay readable.
const SAT_RANGE = [0.35, 0.7];
const LIGHT_RANGE = [0.1, 0.22];

const clamp = (value, [min, max]) => Math.min(max, Math.max(min, value));

function rgbToHsl(r, g, b) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const rn = r / 255;
  const gn = g / 255;
  let h;
  if (max === rn) h = ((g - b) / 255 / d + 6) % 6;
  else if (max === gn) h = (b - r) / 255 / d + 2;
  else h = (r - g) / 255 / d + 4;
  return { h: h * 60, s, l };
}

// Reads a 32x18 copy of the image and returns "hsl(...)", or null when the
// image has no usable colour (greyscale, or almost black / white).
function tintFromPixels(data) {
  const bins = Array.from({ length: HUE_BINS }, () => ({
    weight: 0,
    x: 0,
    y: 0,
    s: 0,
    l: 0,
  }));

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const { h, s, l } = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    // Ignore near-black and near-white pixels
    if (l < 0.08 || l > 0.92) continue;
    // Weighted by saturation (and a little less for very dark/light pixels)
    const weight = s * (1 - Math.abs(2 * l - 1) * 0.6);
    if (weight < 0.02) continue;
    const bin = bins[Math.min(HUE_BINS - 1, Math.floor(h / (360 / HUE_BINS)))];
    const rad = (h * Math.PI) / 180;
    bin.weight += weight;
    bin.x += Math.cos(rad) * weight;
    bin.y += Math.sin(rad) * weight;
    bin.s += s * weight;
    bin.l += l * weight;
  }

  // Dominant hue = the heaviest bin together with its two neighbours, so a
  // banner that is half red and half cyan gets one of them, not a muddy mix.
  let best = -1;
  let bestWeight = 0;
  for (let i = 0; i < HUE_BINS; i += 1) {
    const w =
      bins[i].weight +
      bins[(i + 1) % HUE_BINS].weight +
      bins[(i + HUE_BINS - 1) % HUE_BINS].weight;
    if (w > bestWeight) {
      bestWeight = w;
      best = i;
    }
  }
  if (best < 0 || bestWeight < 0.5) return null;

  let x = 0;
  let y = 0;
  let s = 0;
  let l = 0;
  let weight = 0;
  for (const offset of [-1, 0, 1]) {
    const bin = bins[(best + offset + HUE_BINS) % HUE_BINS];
    x += bin.x;
    y += bin.y;
    s += bin.s;
    l += bin.l;
    weight += bin.weight;
  }

  const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const sat = clamp(s / weight, SAT_RANGE);
  const light = clamp(l / weight, LIGHT_RANGE);
  return `hsl(${Math.round(hue)} ${Math.round(sat * 100)}% ${(light * 100).toFixed(1)}%)`;
}

function loadTint(url) {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(null), LOAD_TIMEOUT_MS);
    const finish = (value) => {
      clearTimeout(timer);
      resolve(value);
    };

    img.crossOrigin = 'anonymous';
    img.onerror = () => finish(null);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = SAMPLE_W;
        canvas.height = SAMPLE_H;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H);
        finish(tintFromPixels(ctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data));
      } catch {
        finish(null); // tainted canvas (no CORS), decode error, ...
      }
    };
    img.src = url;
  });
}

// url -> Promise<string | null>, and url -> resolved value for sync reads.
const requests = new Map();
const resolved = new Map();

export function getTint(url) {
  if (!requests.has(url)) {
    requests.set(
      url,
      loadTint(url).then((value) => {
        resolved.set(url, value);
        return value;
      })
    );
  }
  return requests.get(url);
}

// The tint if it is already known (string, or null when extraction failed),
// otherwise undefined.
export function peekTint(url) {
  return resolved.get(url);
}

/* ---------- Page background ---------- */

// The fixed background layer reads --page-tint and transitions its colour, so
// changing it (or removing it) cross-fades without re-rendering anything.
export function setPageTint(color) {
  const style = document.documentElement.style;
  if (color) style.setProperty('--page-tint', color);
  else style.removeProperty('--page-tint');
}
