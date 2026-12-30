export const DEFAULT_THEME = "aurora";

export const THEMES = [
  "aurora",
  "midnight",
  "dark",
  "light",
  "rose",
];

export const DARK_THEMES = new Set([
  "aurora",
  "midnight",
  "dark",
]);

export const THEME_META = {
  aurora: {
    label: "Aurora",
    description: "Violet & cyan night",
    metaColor: "#141122",
  },
  midnight: {
    label: "Midnight",
    description: "Deep slate blue",
    metaColor: "#0e1525",
  },
  dark: {
    label: "Dark",
    description: "Balanced charcoal",
    metaColor: "#171421",
  },
  light: {
    label: "Light",
    description: "Crisp daylight",
    metaColor: "#f9f8fc",
  },
  rose: {
    label: "Rose",
    description: "Warm blossom tint",
    metaColor: "#fcf6f5",
  },
};
