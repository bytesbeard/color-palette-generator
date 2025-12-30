import {
  Color,
  RGB,
  HSL,
  ColorPalette,
  HarmonyType,
  PaletteOptions,
} from './types';

export function hexToRgb(hex: string): RGB {
  // Remove # if present and handle shorthand notation
  const cleanHex = hex.replace(/^#/, '');
  
  let fullHex = cleanHex;
  if (cleanHex.length === 3) {
    fullHex = cleanHex
      .split('')
      .map((c) => c + c)
      .join('');
  }

  // Validate hex format
  if (!/^[0-9A-Fa-f]{6}$/.test(fullHex)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number): string => {
    const clamped = Math.max(0, Math.min(255, Math.round(n)));
    const hex = clamped.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h: number;
  switch (max) {
    case r:
      h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      break;
    case g:
      h = ((b - r) / d + 2) / 6;
      break;
    case b:
      h = ((r - g) / d + 4) / 6;
      break;
    default:
      h = 0;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  if (s === 0) {
    const gray = Math.round(l * 255);
    return { r: gray, g: gray, b: gray };
  }

  const hue2rgb = (p: number, q: number, t: number): number => {
    let normalizedT = t;
    if (normalizedT < 0) normalizedT += 1;
    if (normalizedT > 1) normalizedT -= 1;
    if (normalizedT < 1 / 6) return p + (q - p) * 6 * normalizedT;
    if (normalizedT < 1 / 2) return q;
    if (normalizedT < 2 / 3) return p + (q - p) * (2 / 3 - normalizedT) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

export function createColor(hex: string): Color {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb);
  return { hex: hex.toLowerCase(), rgb, hsl };
}

function rotateHue(hsl: HSL, degrees: number): HSL {
  let newHue = (hsl.h + degrees) % 360;
  if (newHue < 0) newHue += 360;
  return { ...hsl, h: newHue };
}

function adjustLightness(hsl: HSL, amount: number): HSL {
  const newL = Math.max(0, Math.min(100, hsl.l + amount));
  return { ...hsl, l: newL };
}

function adjustSaturation(hsl: HSL, amount: number): HSL {
  const newS = Math.max(0, Math.min(100, hsl.s + amount));
  return { ...hsl, s: newS };
}

function hslToColor(hsl: HSL): Color {
  const rgb = hslToRgb(hsl);
  const hex = rgbToHex(rgb);
  return { hex, rgb, hsl };
}

function generateShades(baseHsl: HSL, count: number): Color[] {
  const shades: Color[] = [];
  const step = Math.floor(60 / (count + 1));

  for (let i = 1; i <= count; i++) {
    const adjusted = adjustLightness(baseHsl, -step * i);
    shades.push(hslToColor(adjusted));
  }

  return shades;
}

function generateTints(baseHsl: HSL, count: number): Color[] {
  const tints: Color[] = [];
  const maxLightness = 100 - baseHsl.l;
  const step = Math.floor(maxLightness / (count + 1));

  for (let i = 1; i <= count; i++) {
    const adjusted = adjustLightness(baseHsl, step * i);
    tints.push(hslToColor(adjusted));
  }

  return tints;
}

export function generateComplementary(
  baseColor: Color,
  options: PaletteOptions = {}
): ColorPalette {
  const { includeShades = true, includeTints = true } = options;
  const complementary = hslToColor(rotateHue(baseColor.hsl, 180));

  const colors = [baseColor, complementary];

  if (includeShades) {
    colors.push(...generateShades(baseColor.hsl, 2));
    colors.push(...generateShades(complementary.hsl, 2));
  }

  if (includeTints) {
    colors.push(...generateTints(baseColor.hsl, 2));
    colors.push(...generateTints(complementary.hsl, 2));
  }

  return {
    name: 'Complementary',
    type: 'complementary',
    baseColor,
    colors,
  };
}

export function generateAnalogous(
  baseColor: Color,
  options: PaletteOptions = {}
): ColorPalette {
  const { includeShades = true, includeTints = true } = options;

  const analogous1 = hslToColor(rotateHue(baseColor.hsl, 30));
  const analogous2 = hslToColor(rotateHue(baseColor.hsl, -30));

  const colors = [analogous2, baseColor, analogous1];

  if (includeShades) {
    colors.push(...generateShades(baseColor.hsl, 2));
  }

  if (includeTints) {
    colors.push(...generateTints(baseColor.hsl, 2));
  }

  return {
    name: 'Analogous',
    type: 'analogous',
    baseColor,
    colors,
  };
}

export function generateTriadic(
  baseColor: Color,
  options: PaletteOptions = {}
): ColorPalette {
  const { includeShades = true, includeTints = true } = options;

  const triadic1 = hslToColor(rotateHue(baseColor.hsl, 120));
  const triadic2 = hslToColor(rotateHue(baseColor.hsl, 240));

  const colors = [baseColor, triadic1, triadic2];

  if (includeShades) {
    colors.push(...generateShades(baseColor.hsl, 1));
    colors.push(...generateShades(triadic1.hsl, 1));
    colors.push(...generateShades(triadic2.hsl, 1));
  }

  if (includeTints) {
    colors.push(...generateTints(baseColor.hsl, 1));
    colors.push(...generateTints(triadic1.hsl, 1));
    colors.push(...generateTints(triadic2.hsl, 1));
  }

  return {
    name: 'Triadic',
    type: 'triadic',
    baseColor,
    colors,
  };
}

export function generateSplitComplementary(
  baseColor: Color,
  options: PaletteOptions = {}
): ColorPalette {
  const { includeShades = true, includeTints = true } = options;

  const split1 = hslToColor(rotateHue(baseColor.hsl, 150));
  const split2 = hslToColor(rotateHue(baseColor.hsl, 210));

  const colors = [baseColor, split1, split2];

  if (includeShades) {
    colors.push(...generateShades(baseColor.hsl, 2));
  }

  if (includeTints) {
    colors.push(...generateTints(baseColor.hsl, 2));
  }

  return {
    name: 'Split Complementary',
    type: 'split-complementary',
    baseColor,
    colors,
  };
}

export function generatePalette(
  hexColor: string,
  harmonyType: HarmonyType,
  options: PaletteOptions = {}
): ColorPalette {
  const baseColor = createColor(hexColor);

  switch (harmonyType) {
    case 'complementary':
      return generateComplementary(baseColor, options);
    case 'analogous':
      return generateAnalogous(baseColor, options);
    case 'triadic':
      return generateTriadic(baseColor, options);
    case 'split-complementary':
      return generateSplitComplementary(baseColor, options);
    default:
      throw new Error(`Unknown harmony type: ${harmonyType}`);
  }
}

export function generateAllPalettes(
  hexColor: string,
  options: PaletteOptions = {}
): ColorPalette[] {
  const harmonyTypes: HarmonyType[] = [
    'complementary',
    'analogous',
    'triadic',
    'split-complementary',
  ];

  return harmonyTypes.map((type) => generatePalette(hexColor, type, options));
}