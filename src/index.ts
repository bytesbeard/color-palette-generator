import { ColorPaletteGenerator } from './generator';
import { exportPalette, ExportFormat } from './exporter';
import { HarmonyType, ColorPalette } from './types';

/**
 * Parse command line arguments for the palette generator CLI
 */
function parseArgs(): { color: string; harmony: HarmonyType; format: ExportFormat } {
	const args = process.argv.slice(2);
	let color = '#3B82F6'; // Default blue
	let harmony: HarmonyType = 'complementary';
	let format: ExportFormat = 'json';

	for (let i = 0; i < args.length; i++) {
		if (args[i] === '--color' && args[i + 1]) {
			color = args[i + 1];
			i++;
		} else if (args[i] === '--harmony' && args[i + 1]) {
			harmony = args[i + 1] as HarmonyType;
			i++;
		} else if (args[i] === '--format' && args[i + 1]) {
			format = args[i + 1] as ExportFormat;
			i++;
		}
	}

	return { color, harmony, format };
}

/**
 * Display palette preview in terminal with colored blocks
 */
function displayPreview(palette: ColorPalette): void {
	console.log('\n🎨 Generated Palette Preview');
	console.log('═'.repeat(50));
	console.log(`Base Color: ${palette.base}`);
	console.log(`Harmony: ${palette.harmony}`);
	console.log('\nColors:');
	
	palette.colors.forEach((color, index) => {
		// Display color with ANSI escape codes for terminal coloring
		const rgb = hexToRgb(color.hex);
		if (rgb) {
			const colorBlock = `\x1b[48;2;${rgb.r};${rgb.g};${rgb.b}m    \x1b[0m`;
			console.log(`  ${colorBlock} ${color.name}: ${color.hex}`);
		} else {
			console.log(`  ${color.name}: ${color.hex}`);
		}
	});
	console.log('');
}

/**
 * Convert hex color to RGB values
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	return result
		? {
				r: parseInt(result[1], 16),
				g: parseInt(result[2], 16),
				b: parseInt(result[3], 16),
			}
		: null;
}

/**
 * Main entry point for the CLI application
 */
function main(): void {
	const { color, harmony, format } = parseArgs();

	console.log('\n🎨 Color Palette Generator');
	console.log('─'.repeat(50));

	try {
		const generator = new ColorPaletteGenerator(color);
		const palette = generator.generate(harmony);

		// Show preview
		displayPreview(palette);

		// Export in requested format
		const output = exportPalette(palette, format);
		
		console.log(`\n📦 Export (${format.toUpperCase()})`);
		console.log('─'.repeat(50));
		console.log(output);
		console.log('');
	} catch (error) {
		console.error('Error:', error instanceof Error ? error.message : 'Unknown error');
		process.exit(1);
	}
}

// Run the CLI
main();

// Export for programmatic usage
export { ColorPaletteGenerator } from './generator';
export { exportPalette } from './exporter';
export * from './types';
