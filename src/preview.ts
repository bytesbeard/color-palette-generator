import { ColorPalette, HSLColor } from './types';

export interface PreviewComponent {
    name: string;
    html: string;
    description: string;
}

export interface PreviewTheme {
    palette: ColorPalette;
    cssVariables: Record<string, string>;
    components: PreviewComponent[];
}

function hslToString(color: HSLColor): string {
    return `hsl(${Math.round(color.h)}, ${Math.round(color.s)}%, ${Math.round(color.l)}%)`;
}

function generateCSSVariables(palette: ColorPalette): Record<string, string> {
    const variables: Record<string, string> = {
        '--color-base': hslToString(palette.baseColor),
    };

    palette.colors.forEach((color, index) => {
        variables[`--color-${palette.harmonyType}-${index + 1}`] = hslToString(color);
    });

    // Generate semantic color mappings
    if (palette.colors.length >= 1) {
        variables['--color-primary'] = hslToString(palette.baseColor);
    }
    if (palette.colors.length >= 2) {
        variables['--color-secondary'] = hslToString(palette.colors[0]);
    }
    if (palette.colors.length >= 3) {
        variables['--color-accent'] = hslToString(palette.colors[1]);
    }

    return variables;
}

function generateButtonPreview(palette: ColorPalette): PreviewComponent {
    const primaryColor = hslToString(palette.baseColor);
    const secondaryColor = palette.colors[0] ? hslToString(palette.colors[0]) : primaryColor;

    return {
        name: 'Buttons',
        description: 'Primary and secondary button styles',
        html: `
<div class="flex gap-4 p-4">
    <button style="background-color: ${primaryColor}; color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 500;">
        Primary Button
    </button>
    <button style="background-color: ${secondaryColor}; color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 500;">
        Secondary Button
    </button>
    <button style="border: 2px solid ${primaryColor}; color: ${primaryColor}; padding: 0.5rem 1rem; border-radius: 0.375rem; font-weight: 500; background: transparent;">
        Outline Button
    </button>
</div>`.trim(),
    };
}

function generateCardPreview(palette: ColorPalette): PreviewComponent {
    const primaryColor = hslToString(palette.baseColor);
    const accentColor = palette.colors[1] ? hslToString(palette.colors[1]) : primaryColor;

    return {
        name: 'Card',
        description: 'Card component with header accent',
        html: `
<div style="max-width: 320px; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
    <div style="background-color: ${primaryColor}; padding: 1rem;">
        <h3 style="color: white; font-weight: 600; font-size: 1.125rem;">Card Title</h3>
    </div>
    <div style="padding: 1rem; background: white;">
        <p style="color: #4b5563; margin-bottom: 1rem;">This is a sample card component showcasing the color palette.</p>
        <a href="#" style="color: ${accentColor}; font-weight: 500;">Learn more →</a>
    </div>
</div>`.trim(),
    };
}

function generateNavPreview(palette: ColorPalette): PreviewComponent {
    const primaryColor = hslToString(palette.baseColor);
    const secondaryColor = palette.colors[0] ? hslToString(palette.colors[0]) : primaryColor;

    return {
        name: 'Navigation',
        description: 'Navigation bar with active state',
        html: `
<nav style="background-color: ${primaryColor}; padding: 1rem;">
    <div style="display: flex; gap: 2rem; align-items: center;">
        <span style="color: white; font-weight: 700; font-size: 1.25rem;">Logo</span>
        <div style="display: flex; gap: 1rem;">
            <a href="#" style="color: white; opacity: 0.9;">Home</a>
            <a href="#" style="color: white; background-color: ${secondaryColor}; padding: 0.25rem 0.75rem; border-radius: 0.25rem;">Products</a>
            <a href="#" style="color: white; opacity: 0.9;">About</a>
            <a href="#" style="color: white; opacity: 0.9;">Contact</a>
        </div>
    </div>
</nav>`.trim(),
    };
}

function generateColorSwatches(palette: ColorPalette): PreviewComponent {
    const allColors = [palette.baseColor, ...palette.colors];
    const swatches = allColors
        .map(
            (color, index) => `
    <div style="text-align: center;">
        <div style="width: 80px; height: 80px; background-color: ${hslToString(color)}; border-radius: 0.5rem; margin-bottom: 0.5rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1);"></div>
        <span style="font-size: 0.75rem; color: #6b7280;">${index === 0 ? 'Base' : `Color ${index}`}</span>
    </div>`
        )
        .join('');

    return {
        name: 'Color Swatches',
        description: `${palette.harmonyType} palette swatches`,
        html: `
<div style="display: flex; gap: 1rem; padding: 1rem; background: #f9fafb; border-radius: 0.5rem;">
    ${swatches}
</div>`.trim(),
    };
}

export function generatePreview(palette: ColorPalette): PreviewTheme {
    const cssVariables = generateCSSVariables(palette);
    const components: PreviewComponent[] = [
        generateColorSwatches(palette),
        generateButtonPreview(palette),
        generateCardPreview(palette),
        generateNavPreview(palette),
    ];

    return {
        palette,
        cssVariables,
        components,
    };
}

export function renderPreviewHTML(theme: PreviewTheme): string {
    const cssVarString = Object.entries(theme.cssVariables)
        .map(([key, value]) => `    ${key}: ${value};`)
        .join('\n');

    const componentsHTML = theme.components
        .map(
            (comp) => `
        <section style="margin-bottom: 2rem;">
            <h2 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem; color: #1f2937;">${comp.name}</h2>
            <p style="color: #6b7280; margin-bottom: 1rem; font-size: 0.875rem;">${comp.description}</p>
            ${comp.html}
        </section>`
        )
        .join('\n');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Palette Preview - ${theme.palette.harmonyType}</title>
    <style>
        :root {
${cssVarString}
        }
        body {
            font-family: system-ui, -apple-system, sans-serif;
            padding: 2rem;
            background: #ffffff;
            max-width: 800px;
            margin: 0 auto;
        }
        h1 {
            color: #111827;
            margin-bottom: 2rem;
        }
    </style>
</head>
<body>
    <h1>${theme.palette.harmonyType.charAt(0).toUpperCase() + theme.palette.harmonyType.slice(1)} Palette Preview</h1>
    ${componentsHTML}
</body>
</html>`.trim();
}
