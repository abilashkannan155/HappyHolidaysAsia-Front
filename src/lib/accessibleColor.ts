export type AccessibleColorPair = {
  backgroundColor: string;
  foregroundColor: string;
  contrastRatio: number;
  adjusted: boolean;
};

type RGB = { r: number; g: number; b: number };

function parseHexColor(value: string): RGB | null {
  const rgb = value.trim().match(/^rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)(?:\\s*,\\s*[\\d.]+)?\\s*\\)$/i);
  if (rgb) return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) };
  const normalized = value.trim().replace(/^#/, "");
  const hex = normalized.length === 3
    ? normalized.split("").map(char => char + char).join("")
    : normalized;
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

function toHexColor({ r, g, b }: RGB): string {
  return "#" + [r, g, b]
    .map(value => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, "0"))
    .join("");
}

function linearChannel(value: number): number {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(color: RGB): number {
  return 0.2126 * linearChannel(color.r) +
    0.7152 * linearChannel(color.g) +
    0.0722 * linearChannel(color.b);
}

export function getContrastRatio(backgroundColor: string, foregroundColor: string): number {
  const background = parseHexColor(backgroundColor);
  const foreground = parseHexColor(foregroundColor);
  if (!background || !foreground) return 1;
  const first = luminance(background);
  const second = luminance(foreground);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function blend(from: RGB, to: RGB, amount: number): RGB {
  return {
    r: from.r + (to.r - from.r) * amount,
    g: from.g + (to.g - from.g) * amount,
    b: from.b + (to.b - from.b) * amount,
  };
}

/**
 * Retains the chosen hero-button colour when it already meets WCAG AA.
 * For mid-tone colours where neither white nor navy text is readable,
 * darkens the preview colour just enough for white text to reach 4.5:1.
 * The selected value in the colour control is never changed.
 */
export function getAccessibleColorPair(requestedBackground: string): AccessibleColorPair {
  const requested = parseHexColor(requestedBackground);
  if (!requested) {
    return {
      backgroundColor: "#245f98",
      foregroundColor: "#ffffff",
      contrastRatio: getContrastRatio("#245f98", "#ffffff"),
      adjusted: true,
    };
  }

  const original = toHexColor(requested);
  const darkInk = "#102943";
  const white = "#ffffff";
  const darkInkRatio = getContrastRatio(original, darkInk);
  const whiteRatio = getContrastRatio(original, white);

  if (Math.max(darkInkRatio, whiteRatio) >= 4.5) {
    return darkInkRatio >= whiteRatio
      ? { backgroundColor: original, foregroundColor: darkInk, contrastRatio: darkInkRatio, adjusted: false }
      : { backgroundColor: original, foregroundColor: white, contrastRatio: whiteRatio, adjusted: false };
  }

  const target = parseHexColor("#142f4d")!;
  let low = 0;
  let high = 1;
  for (let iteration = 0; iteration < 24; iteration += 1) {
    const middle = (low + high) / 2;
    const candidate = toHexColor(blend(requested, target, middle));
    if (getContrastRatio(candidate, white) >= 4.5) high = middle;
    else low = middle;
  }

  const adjustedBackground = toHexColor(blend(requested, target, high));
  const contrastRatio = getContrastRatio(adjustedBackground, white);
  return {
    backgroundColor: adjustedBackground,
    foregroundColor: white,
    contrastRatio,
    adjusted: true,
  };
}
