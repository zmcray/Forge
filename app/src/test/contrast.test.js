// @vitest-environment node
// WCAG AA (4.5:1) for every text and background token the interface puts together,
// in both themes, read from index.css and the class names in the source.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "..");
const AA = 4.5;
// Components no screen imports any more.
const UNUSED = ["JourneyView.jsx", "FocusView.jsx"];

const css = readFileSync(join(SRC, "index.css"), "utf8");
const tokensIn = (selector) => {
  const start = css.indexOf(`\n${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...body.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]),
  );
};
const light = tokensIn("@theme");
const THEMES = { light, dark: { ...light, ...tokensIn(".dark") } };

const parse = (color) =>
  color.startsWith("#")
    ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).concat(1)
    : color.match(/[\d.]+/g).map(Number);
const fade = ([r, g, b, a], alpha) => [r, g, b, a * alpha];
const over = (top, under) =>
  [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
const luminance = (color) => {
  const [r, g, b] = color.slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const SURFACES = [
  "surface",
  "surface-container-lowest",
  "surface-container-low",
  "surface-container",
  "surface-container-high",
];
const CONTAINERS = ["secondary", "tertiary", "success", "warning", "caution", "error"].map(
  (name) => `${name}-container`,
);

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.jsx$/.test(entry.name) && !/\.test\./.test(entry.name) && !UNUSED.includes(entry.name)
      ? [path]
      : [];
  });
}

const CLASS = /^((?:[\w-]+:)*)(text|bg|opacity)-([a-z-]+|\d+)(?:\/(\d+))?$/;

/** Colour classes of each string in the source: { text, bg, faded }, disabled states left out. */
const groups = [...sourceFiles(SRC), join(SRC, "utils/format.js")].flatMap((path) => {
  const strings = readFileSync(path, "utf8").match(/"[^"\n]*"|`[^`$\n]*|\}[^`${}"<>\n]*(?=[`$])/g) ?? [];
  return strings.map((string) => {
    const found = string
      .replace(/["`{}]/g, " ")
      .split(/\s+/)
      .map((name) => name.match(CLASS))
      .filter((match) => match && !match[1].includes("disabled:"))
      .map(([name, variant, kind, value, alpha]) => ({
        name, variant, kind, token: value, alpha: alpha ? Number(alpha) / 100 : 1,
      }));
    const colours = (kind) => found.filter((c) => c.kind === kind && c.token in light);
    return {
      path: path.slice(SRC.length + 1),
      text: colours("text"),
      bg: colours("bg"),
      faded: found.filter((c) => c.kind === "opacity" && Number(c.token) > 0),
    };
  });
});

// "on-X" text belongs on X. Text without a fill of its own can land on any surface.
const partnerOf = (token) => {
  const base = token.match(/^on-(.+)$/)?.[1] ?? (token === "inverse-on-surface" ? "inverse-surface" : null);
  return base && !base.startsWith("surface") ? base : null;
};
const FREE_ON_TOKENS = ["on-tertiary-container", "on-secondary-container"];

/** Failures of `text` on `bg`, with `opacity` applied to both, on every surface below them. */
function failures(theme, text, bg, opacity = 1) {
  const tokens = THEMES[theme];
  return SURFACES.flatMap((surface) => {
    const under = parse(tokens[surface]);
    const fill = over(fade(parse(tokens[bg.token]), bg.alpha), under);
    const ink = over(fade(parse(tokens[text.token]), text.alpha), fill);
    const ratio = contrast(
      over(fade(ink, opacity), under),
      over(fade(fill, opacity), under),
    );
    return ratio < AA
      ? [`${theme}: ${text.token}/${text.alpha} on ${bg.token}/${bg.alpha} over ${surface}, opacity ${opacity}: ${ratio.toFixed(2)}`]
      : [];
  });
}

/** Whether both apply in one state: a hover fill meets the plain text unless hover changes the text too. */
const togetherAt = (t, b, { text, bg }) =>
  t.variant === b.variant ||
  (!t.variant && !text.some((other) => other.variant === b.variant)) ||
  (!b.variant && !bg.some((other) => other.variant === t.variant));

describe.each(Object.keys(THEMES))("%s theme contrast", (theme) => {
  it("reads at 4.5:1 wherever a class string sets both text and fill, hover fade included", () => {
    const bad = groups.flatMap(({ path, text, bg, faded }) =>
      text.flatMap((t) =>
        bg
          .filter((b) => togetherAt(t, b, { text, bg }))
          .flatMap((b) => [1, ...faded.map((f) => Number(f.token) / 100)].flatMap((o) => failures(theme, t, b, o)))
          .map((line) => `${path} ${line}`),
      ),
    );
    expect([...new Set(bad)]).toEqual([]);
  });

  it("reads at 4.5:1 on every surface for text that sets no fill", () => {
    const loose = new Map(
      groups.flatMap(({ text }) => text).map((t) => [`${t.token}/${t.alpha}`, t]),
    );
    const bad = [...loose.values()].flatMap((t) => {
      const partner = partnerOf(t.token);
      const free = !partner || FREE_ON_TOKENS.includes(t.token);
      return [...(free ? [...SURFACES, ...CONTAINERS] : []), ...(partner ? [partner] : [])].flatMap(
        (token) => failures(theme, t, { token, alpha: 1 }),
      );
    });
    expect([...new Set(bad)]).toEqual([]);
  });
});

it("finds the class names it is meant to check", () => {
  const texts = new Set(groups.flatMap(({ text }) => text.map((t) => t.token)));
  for (const token of ["success", "error", "warning", "caution", "primary", "tertiary"]) {
    expect(texts).toContain(token);
  }
  expect(groups.filter(({ text, bg }) => text.length && bg.length).length).toBeGreaterThan(80);
});

it("uses no raw palette colours, which this check cannot see", () => {
  const raw = /\b(?:text|bg|border)-(?:red|orange|amber|yellow|green|emerald|teal|blue|indigo|purple|pink|gray|slate|zinc)-\d+/;
  const bad = [...sourceFiles(SRC), join(SRC, "utils/format.js")].filter((path) => raw.test(readFileSync(path, "utf8")));
  expect(bad).toEqual([]);
});

it("does not fade text with a bare opacity class", () => {
  const bad = groups.flatMap(({ path, faded }) => faded.filter((f) => !f.variant).map((f) => `${path} ${f.name}`));
  expect(bad).toEqual([]);
});
