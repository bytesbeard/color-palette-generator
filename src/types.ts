/**
 * Supported color harmony types for palette generation
 */
export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split-complementary';

/**
 * Represents a single color in the palette
 */
export interface PaletteColor {
	/** Human-readable name for the color */
	name: string;
	/** Hex color value (e.g., #3B82F6) */
	hex: string;
	/** HSL representation */
	hsl: {
		h: number;
		s: number;
		l: number;
	};
	/** RGB representation */
	rgb: {
		r: number;
		g: number;
		b: number;
	};
}

/**
 * Complete color palette with metadata
 */
export interface ColorPalette {
	/** The base color used to generate the palette */
	base: string;
	/** The harmony type used */
	harmony: HarmonyType;
	/** Array of generated colors */
	colors: PaletteColor[];
	/** Shade variations for each color (50-900) */
	shades: Record<string, Record<string, string>>;
}

/**
 * HSL color representation
 */
export interface HSL {
	h: number;
	s: number;
	l: number;
}

/**
 * RGB color representation
 */
export interface RGB {
	r: number;
	g: number;
	b: number;
}
