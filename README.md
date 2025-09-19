# Color Palette Generator

A visual tool that generates harmonious color palettes from base colors with live preview and export options. Helps designers and developers quickly create cohesive color schemes without deep color theory knowledge.

## Features

- Generate complementary, analogous, triadic, and split-complementary palettes
- Real-time preview of palettes applied to sample UI components
- Export as TailwindCSS config, CSS variables, or JSON format

## Installation

```bash
npm install
```

## Usage

```bash
# Build the project
npm run build

# Run the CLI tool
npm start -- --color "#3B82F6" --harmony triadic

# Generate with specific export format
npm start -- --color "#10B981" --harmony analogous --format tailwind

# Available harmony types: complementary, analogous, triadic, split-complementary
# Available formats: json, css, tailwind
```

## API Usage

```typescript
import { ColorPaletteGenerator } from './src/generator';
import { exportPalette } from './src/exporter';

const generator = new ColorPaletteGenerator('#3B82F6');
const palette = generator.generate('triadic');

// Export to different formats
const cssVars = exportPalette(palette, 'css');
const tailwindConfig = exportPalette(palette, 'tailwind');
const jsonOutput = exportPalette(palette, 'json');
```

## Development

```bash
# Run in development mode
npm run dev

# Lint the code
npm run lint

# Type check
npm run typecheck
```

## License

MIT
