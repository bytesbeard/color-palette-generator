import { ColorPalette } from './types';

export type ExportFormat = 'json' | 'css' | 'tailwind';

/**
 * Export a color palette to the specified format
 */
export function exportPalette(palette: ColorPalette, format: ExportFormat): string {
	switch (format) {
		case 'json':
			return exportAsJSON(palette);
		case 'css':
			return exportAsCSS(palette);
		case 'tailwind':
			return exportAsTailwind(palette);
		default:
			throw new Error(`Unsupported export format: ${format}`);
	}
}

/**
 * Export palette as JSON
 */
function exportAsJSON(palette: ColorPalette): string {
	const output = {
		base: palette.base,
		harmony: palette.harmony,
		colors: palette.colors.map((c) => ({
			name: c.name,
			hex: c.hex,
			rgb: `rgb(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b})`,
			hsl: `hsl(${c.hsl.h}, ${c.hsl.s}%, ${c.hsl.l}%)`,
		})),
		shades: palette.shades,
	};

	return JSON.stringify(output, null, 2);
}

/**
 * Export palette as CSS custom properties
 */
function exportAsCSS(palette: ColorPalette): string {
	const lines: string[] = [':root {'];

	// Add main colors
	for (const color of palette.colors) {
		lines.push(`  --color-${color.name}: ${color.hex};`);
		lines.push(`  --color-${color.name}-rgb: ${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b};`);
	}

	lines.push('');

	// Add shades
	for (const [colorName, shades] of Object.entries(palette.shades)) {
		for (const [shade, hex] of Object.entries(shades)) {
			lines.push(`  --color-${colorName}-${shade}: ${hex};`);
		}
	}

	lines.push('}');

	return lines.join('\n');
}

/**
 * Export palette as TailwindCSS theme configuration
 */
function exportAsTailwind(palette: ColorPalette): string {
	const colors: Record<string, Record<string, string> | string> = {};

	// Add main colors with their shades
	for (const color of palette.colors) {
		colors[color.name] = {
			DEFAULT: color.hex,
			...palette.shades[color.name],
		};
	}

	const config = {
		theme: {
			extend: {
				colors,
			},
		},
	};

	// Format as a JavaScript module export
	const configJSON = JSON.stringify(config, null, 2);
	
	return `// tailwind.config.js\nmodule.exports = ${configJSON}`;
}
