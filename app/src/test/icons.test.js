import { readFileSync } from "node:fs";
import { join } from "node:path";
import { brotliDecompressSync } from "node:zlib";
import { collectIconNames, iconA11yProblems } from "./iconUsage";

const APP = join(import.meta.dirname, "../..");
const read = (path) => readFileSync(join(APP, path));
// Icon names that are also standard Mac glyph names are stored as an index only.
const MAC_STANDARD = { 8: "percent", 32: "equal" };
const listed = read("scripts/icon-names.txt").toString().trim().split(/\s+/);

/** Glyph names inside the shipped file: the Pascal strings of its `post` table. */
function shippedGlyphs() {
  const font = read("src/assets/fonts/material-symbols.woff2");
  const tables = font.readUInt16BE(12);
  let at = 48;
  const base128 = () => {
    let value = 0;
    let byte;
    do {
      byte = font[at++];
      value = value * 128 + (byte & 127);
    } while (byte & 128);
    return value;
  };
  let post;
  let offset = 0;
  for (let i = 0; i < tables; i++) {
    const flags = font[at++];
    const known = flags & 63;
    if (known === 63) at += 4;
    let length = base128();
    // glyf (10) and loca (11) are transformed unless the version bits say otherwise.
    const version = flags >> 6;
    if (known === 10 || known === 11 ? version !== 3 : version !== 0) length = base128();
    if (known === 7) post = [offset, length];
    offset += length;
  }
  const data = brotliDecompressSync(font.subarray(at, at + font.readUInt32BE(20)));
  const table = data.subarray(post[0], post[0] + post[1]);
  const names = new Set();
  const count = table.readUInt16BE(32);
  for (let i = 0; i < count; i++) names.add(MAC_STANDARD[table.readUInt16BE(34 + 2 * i)]);
  for (let i = 34 + 2 * count; i < table.length; i += 1 + table[i]) {
    names.add(table.toString("latin1", i + 1, i + 1 + table[i]));
  }
  return names;
}

const usage = (code) => collectIconNames([{ file: "x.jsx", code }]);
const names = (code) => [...usage(code).found.keys()].sort();

describe("icon name collector", () => {
  it("reads children, conditionals, props, data, defaults and tuple columns", () => {
    expect(names(`const a = <span className="material-symbols-outlined">chat</span>`)).toEqual(["chat"]);
    expect(names(`const a = <Icon name={open ? "less" : "more"} />`)).toEqual(["less", "more"]);
    expect(names(`const a = <Icon name={info?.icon ?? "help"} />; const T = { x: { icon: "tune" } }`)).toEqual(["help", "tune"]);
    expect(names(`const S = ({ icon = "edit" }) => <Icon name={icon} />; const b = <S icon="flag" />`)).toEqual(["edit", "flag"]);
    expect(names(`const M = { a: "x_a", b: "x_b" }; const a = <Icon name={M[k]} />`)).toEqual(["x_a", "x_b"]);
    expect(names(`const R = [["a", "one"], ["b", "two"]]; R.map(([id, icon]) => <Icon name={icon} />)`)).toEqual(["one", "two"]);
    expect(names(`const R = [["a", "one"]]; for (const [id, icon] of R) f(<Icon name={icon} />)`)).toEqual(["one"]);
    expect(names(`const a = <Icon name={row.symbol} />; const r = { symbol: "gavel" }`)).toEqual(["gavel"]);
  });

  it("reports a name it cannot follow instead of ignoring it", () => {
    expect(usage(`const a = <Icon name={pick(row)} />`).unresolved).toEqual(["x.jsx:1 pick(row)"]);
  });
});

describe("shipped icon font", () => {
  const { found, unresolved } = collectIconNames();

  it("can follow every icon name in the source", () => {
    // Fix: give the icon a string literal or an `icon` property.
    expect(unresolved).toEqual([]);
    expect(found.size).toBeGreaterThan(40);
  });

  it("holds every icon the source uses", () => {
    // Fix: add the name to scripts/icon-names.txt and rebuild (scripts/subset_fonts.py).
    const glyphs = shippedGlyphs();
    const missing = [...found].filter(([name]) => !listed.includes(name) || !glyphs.has(name));
    expect(missing).toEqual([]);
  });

  it("was built from the committed list", () => {
    const glyphs = shippedGlyphs();
    expect(listed.filter((name) => !glyphs.has(name))).toEqual([]);
    expect(listed).toEqual([...new Set(listed)].sort());
  });
});

describe("icon accessibility", () => {
  const { exposed, unlabelled } = iconA11yProblems();

  it("hides every icon from screen readers", () => expect(exposed).toEqual([]));
  it("names every icon-only control", () => expect(unlabelled).toEqual([]));
});

describe("fonts are served by the app", () => {
  it("asks nothing of Google", () => {
    for (const file of ["index.html", "src/index.css", "src/fonts.css"]) {
      expect(read(file).toString()).not.toMatch(/googleapis|gstatic/);
    }
  });
});
