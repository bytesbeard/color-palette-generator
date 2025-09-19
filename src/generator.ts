import { HarmonyType, ColorPalette, PaletteColor, HSL, RGB } from './types';

/**
 * Color palette generator that creates harmonious color schemes
 * based on color theory principles
 */
export class ColorPaletteGenerator {
	private baseHex: string;
	private baseHSL: HSL;

	constructor(baseColor: string) {
		this.baseHex = this.normalizeHex(baseColor);
		this.baseHSL = this.hexToHSL(this.baseHex);
	}

	/**
	 * Generate a color palette using the specified harmony type
	 */
	generate(harmony: HarmonyType): ColorPalette {
		const hueOffsets = this.getHarmonyOffsets(harmony);
		const colors = this.generateColors(hueOffsets, harmony);
		const shades = this.generateShades(colors);

		return {
			base: this.baseHex,
			harmony,
			colors,
			shades,
		};
	}

	/**
	 * Get hue offsets for different harmony types
	 */
	private getHarmonyOffsets(harmony: HarmonyType): number[] {
		switch (harmony) {
			case 'complementary':
				return [0, 180];
			case 'analogous':
				return [-30, 0, 30];
			case 'triadic':
				return [0, 120, 240];
			case 'split-complementary':
				return [0, 150, 210];
			default:
				return [0];
		}
	}

	/**
	 * Generate colors based on hue offsets
	 */
	private generateColors(offsets: number[], harmony: HarmonyType): PaletteColor[] {
		const colorNames = this.getColorNames(harmony);
		
		return offsets.map((offset, index) => {
			const hsl: HSL = {
				h: (this.baseHSL.h + offset + 360) % 360,
				s: this.baseHSL.s,
				l: this.baseHSL.l,
			};
			const hex = this.hslToHex(hsl);
			const rgb = this.hexToRGB(hex);

			return {
				name: colorNames[index] || `color-${index + 1}`,
				hex,
				hsl,
				rgb,
			};
		});
	}

	/**
	 * Get descriptive names for colors based on harmony type
	 */
	private getColorNames(harmony: HarmonyType): string[] {
		switch (harmony) {
			case 'complementary':
				return ['primary', 'complement'];
			case 'analogous':
				return ['analogous-cool', 'primary', 'analogous-warm'];
			case 'triadic':
				return ['primary', 'secondary', 'tertiary'];
			case 'split-complementary':
				return ['primary', 'split-a', 'split-b'];
			default:
				return ['primary'];
		}
	}

	/**
	 * Generate shade variations (50-900) for each color
	 */
	private generateShades(colors: PaletteColor[]): Record<string, Record<string, string>> {
		const shadeStops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
		const shades: Record<string, Record<string, string>> = {};

		for (const color of colors) {
			shades[color.name] = {};
			
			for (const stop of shadeStops) {
				// Calculate lightness: 50 = lightest, 900 = darkest
				const lightness = 95 - (stop / 10);
				const shadeHSL: HSL = {
					h: color.hsl.h,
					s: color.hsl.s,
					l: Math.max(5, Math.min(95, lightness)),
				};
				shades[color.name][stop.toString()] = this.hslToHex(shadeHSL);
			}
		}

		return shades;
	}

	/**
	 * Normalize hex color to standard format
	 */
	private normalizeHex(hex: string): string {
		let normalized = hex.replace('#', '');
		
		// Expand shorthand (e.g., "abc" -> "aabbcc")
		if (normalized.length === 3) {
			normalized = normalized
				.split('')
				.map((c) => c + c)
				.join('');
		}

		if (!/^[a-fA-F0-9]{6}$/.test(normalized)) {
			throw new Error(`Invalid hex color: ${hex}`);
		}

		return `#${normalized.toUpperCase()}`;
	}

	/**
	 * Convert hex color to HSL
	 */
	private hexToHSL(hex: string): HSL {
		const rgb = this.hexToRGB(hex);
		const r = rgb.r / 255;
		const g = rgb.g / 255;
		const b = rgb.b / 255;

		const max = Math.max(r, g, b);
		const min = Math.min(r, g, b);
		const l = (max + min) / 2;

		let h = 0;
		let s = 0;

		if (max !== min) {
			const d = max - min;
			s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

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
			}
		}

		return {
			h: Math.round(h * 360),
			s: Math.round(s * 100),
			l: Math.round(l * 100),
		};
	}

	/**
	 * Convert hex color to RGB
	 */
	private hexToRGB(hex: string): RGB {
		const normalized = hex.replace('#', '');
		return {
			r: parseInt(normalized.substring(0, 2), 16),
			g: parseInt(normalized.substring(2, 4), 16),
			b: parseInt(normalized.substring(4, 6), 16),
		};
	}

	/**
	 * Convert HSL to hex color
	 */
	private hslToHex(hsl: HSL): string {
		const h = hsl.h / 360;
		const s = hsl.s / 100;
		const l = hsl.l / 100;

		let r: number, g: number, b: number;

		if (s === 0) {
			r = g = b = l;
		} else {
			const hue2rgb = (p: number, q: number, t: number): number => {
				let tNorm = t;
				if (tNorm < 0) tNorm += 1;
				if (tNorm > 1) tNorm -= 1;
				if (tNorm < 1 / 6) return p + (q - p) * 6 * tNorm;
				if (tNorm < 1 / 2) return q;
				if (tNorm < 2 / 3) return p + (q - p) * (2 / 3 - tNorm) * 6;
				return p;
			};

			const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
			const p = 2 * l - q;
			r = hue2rgb(p, q, h + 1 / 3);
			g = hue2rgb(p, q, h);
			b = hue2rgb(p, q, h - 1 / 3);
		}

		const toHex = (x: number): string => {
			const hex = Math.round(x * 255).toString(16);
			return hex.length === 1 ? '0' + hex : hex;
		};

		return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
	}
}
