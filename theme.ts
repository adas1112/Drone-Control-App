// theme.ts
import { vars } from "nativewind";

// ============================================================================
// FONT CONFIGURATION
// ============================================================================
// Each theme can define its own font families. Fonts are loaded in _layout.tsx
// using expo-font and referenced via CSS variables in tailwind.config.js.
//
// Font families:
// - heading: Used for h1-h4 headings
// - body: Used for body text, labels, captions
// - mono: Used for code snippets
// ============================================================================

export interface ThemeFonts {
  heading: {
    family: string;
    weights: Record<string, string>; // weight name -> font file key
  };
  body: {
    family: string;
    weights: Record<string, string>;
  };
  mono: {
    family: string;
    weights: Record<string, string>;
  };
}

// Aviation-style fonts: Roboto for clean, technical readability
export const themeFonts: ThemeFonts = {
  heading: {
    family: 'Roboto',
    weights: {
      normal: 'Roboto_400Regular',
      medium: 'Roboto_500Medium',
      bold: 'Roboto_700Bold',
    },
  },
  body: {
    family: 'Roboto',
    weights: {
      normal: 'Roboto_400Regular',
      medium: 'Roboto_500Medium',
    },
  },
  mono: {
    family: 'JetBrainsMono',
    weights: {
      normal: 'JetBrainsMono_400Regular',
      medium: 'JetBrainsMono_500Medium',
    },
  },
};


// Aviation-inspired dark theme with cyan/blue accents
export const lightTheme = vars({
  "--radius": "12",

  // Core semantic colors - light aviation theme
  "--background": "248 250 252", // slate-50
  "--foreground": "15 23 42", // slate-900

  "--card": "255 255 255",
  "--card-foreground": "15 23 42",

  "--popover": "255 255 255",
  "--popover-foreground": "15 23 42",

  "--primary": "6 182 212", // cyan-500 - aviation blue
  "--primary-foreground": "255 255 255",

  "--secondary": "226 232 240", // slate-200
  "--secondary-foreground": "15 23 42",

  "--muted": "241 245 249", // slate-100
  "--muted-foreground": "100 116 139", // slate-500

  "--accent": "224 242 254", // sky-100
  "--accent-foreground": "3 105 161", // sky-700

  "--destructive": "239 68 68", // red-500

  "--border": "226 232 240", // slate-200
  "--input": "226 232 240",
  "--ring": "6 182 212", // cyan-500

  // Chart colors - aviation palette
  "--chart-1": "6 182 212", // cyan-500
  "--chart-2": "16 185 129", // emerald-500
  "--chart-3": "249 115 22", // orange-500
  "--chart-4": "168 85 247", // purple-500
  "--chart-5": "59 130 246", // blue-500

  // Sidebar colors
  "--sidebar": "248 250 252",
  "--sidebar-foreground": "15 23 42",
  "--sidebar-primary": "6 182 212",
  "--sidebar-primary-foreground": "255 255 255",
  "--sidebar-accent": "241 245 249",
  "--sidebar-accent-foreground": "15 23 42",
  "--sidebar-border": "226 232 240",
  "--sidebar-ring": "6 182 212",
});

export const darkTheme = vars({
  "--radius": "12",

  // Core semantic colors - dark aviation theme
  "--background": "15 23 42", // slate-900
  "--foreground": "248 250 252", // slate-50

  "--card": "30 41 59", // slate-800
  "--card-foreground": "248 250 252",

  "--popover": "30 41 59",
  "--popover-foreground": "248 250 252",

  "--primary": "34 211 238", // cyan-400 - brighter for dark mode
  "--primary-foreground": "15 23 42",

  "--secondary": "51 65 85", // slate-700
  "--secondary-foreground": "248 250 252",

  "--muted": "51 65 85", // slate-700
  "--muted-foreground": "148 163 184", // slate-400

  "--accent": "30 58 138", // blue-900
  "--accent-foreground": "186 230 253", // sky-200

  "--destructive": "248 113 113", // red-400

  "--border": "51 65 85", // slate-700
  "--input": "51 65 85",
  "--ring": "34 211 238", // cyan-400

  // Chart colors - aviation palette for dark
  "--chart-1": "34 211 238", // cyan-400
  "--chart-2": "52 211 153", // emerald-400
  "--chart-3": "251 146 60", // orange-400
  "--chart-4": "192 132 252", // purple-400
  "--chart-5": "96 165 250", // blue-400

  // Sidebar colors
  "--sidebar": "30 41 59",
  "--sidebar-foreground": "248 250 252",
  "--sidebar-primary": "34 211 238",
  "--sidebar-primary-foreground": "15 23 42",
  "--sidebar-accent": "51 65 85",
  "--sidebar-accent-foreground": "248 250 252",
  "--sidebar-border": "51 65 85",
  "--sidebar-ring": "34 211 238",
});