import { Color, RGB, HSL } from './types';

/**
 * Validates if a string is a valid hex color
 */
export function isValidHexColor(hex: string): boolean {
  const cleanHex = hex.replace(/^#/, '');
  return /^([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(cleanHex);
}

/**
 * Normalizes a hex color to lowercase with # prefix
 */
export function normalizeHex(hex: string): string {
  let cleanHex = hex.replace(/^#/, '').toLowerCase();
  
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  
  return `#${cleanHex}`;
}

/**
 * Calculates the relative luminance of a color
 * Used for accessibility contrast calculations
 */
export function getLuminance(rgb: RGB): number {
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => {
    const normalized = v / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Calculates contrast ratio between two colors
 * Returns a value between 1 and 21
 */
export function getContrastRatio(color1: RGB, color2: RGB): number {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Determines if text should be light or dark based on background color
 */
export function getTextColorForBackground(bgColor: RGB): 'light' | 'dark' {
  const luminance = getLuminance(bgColor);
  return luminance > 0.179 ? 'dark' : 'light';
}

/**
 * Checks if a color combination meets WCAG AA contrast requirements
 */
export function meetsWCAGAA(color1: RGB, color2: RGB, largeText = false): boolean {
  const ratio = getContrastRatio(color1, color2);
  return largeText ? ratio >= 3 : ratio >= 4.5;
}

/**
 * Checks if a color combination meets WCAG AAA contrast requirements
 */
export function meetsWCAGAAA(color1: RGB, color2: RGB, largeText = false): boolean {
  const ratio = getContrastRatio(color1, color2);
  return largeText ? ratio >= 4.5 : ratio >= 7;
}

/**
 * Clamps a number between min and max values
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Rounds a number to specified decimal places
 */
export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}