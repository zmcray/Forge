"""Build the self-hosted fonts in src/assets/fonts from the published npm packages.

Usage: to add an icon, add its Material Symbols name to scripts/icon-names.txt
(one per line, sorted), then rebuild. Work outside the repo so nothing is added
to package.json:
  mkdir /tmp/fonts && cd /tmp/fonts && python3 -m venv venv
  venv/bin/pip install fonttools==4.69.1 brotli
  for p in material-symbols@0.51.0 @fontsource-variable/inter@5.3.2 @fontsource-variable/manrope@5.3.2; do
    npm pack "$p" | while read -r f; do mkdir "${f%.tgz}" && tar xzf "$f" -C "${f%.tgz}"; done; done
  venv/bin/python <repo>/app/scripts/subset_fonts.py /tmp/fonts
It rewrites every .woff2 and licence file and prints the sizes. Then run
`npx vitest run src/test/icons.test.js`, which fails when the source uses an
icon that is missing from the list or from the built font.
"""

import shutil
import sys
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph
from fontTools.varLib.instancer import instantiateVariableFont

NAMES = Path(__file__).with_name("icon-names.txt")
OUT = Path(__file__).parents[1] / "src/assets/fonts"
LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789_"

# Latin-1 plus the typographic punctuation Google's own Latin subset carries.
LATIN = [
    *range(0x20, 0x7F), *range(0xA0, 0x100), 0x131, 0x152, 0x153, 0x2C6, 0x2DA, 0x2DC,
    *range(0x2010, 0x2027), 0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x2044, 0x20AC,
    0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFFFD,
]
GREEK = [0x394]  # the delta heading the change columns
FEATURES = ["calt", "ccmp", "kern", "locl", "mark", "mkmk", "pnum", "tnum"]


def subset(font, **what):
    options = Options()
    options.layout_features = what.pop("features")
    options.layout_closure = what.pop("closure", True)
    options.glyph_names = what.pop("glyph_names", False)
    options.name_IDs = [0, 1, 2, 5, 13, 14]
    options.hinting = False
    subsetter = Subsetter(options)
    subsetter.populate(**what)
    subsetter.subset(font)
    return font


def save(font, name):
    font.flavor = "woff2"
    font.save(OUT / name)
    print(f"{name:28}{(OUT / name).stat().st_size:>8,} bytes")


def build_text(source, name, codepoints, weights):
    font = subset(TTFont(source), unicodes=codepoints, features=FEATURES)
    save(instantiateVariableFont(font, {"wght": weights}), name)


def build_icons(source):
    names = NAMES.read_text().split()
    font = TTFont(source)
    known = set(font.getGlyphOrder())
    if unknown := [n for n in names if n not in known]:
        sys.exit(f"No such glyph (old alias? use the current name): {', '.join(unknown)}")
    cmap = font.getBestCmap()
    letters = [cmap[ord(c)] for c in LETTERS]
    # Without closure the letters do not drag in every other ligature, so the
    # filled drawing of each icon has to be asked for by name.
    glyphs = [*names, *(f"{n}.fill" for n in names if f"{n}.fill" in known), *letters]
    # Glyph names stay in the file so the test can read what was shipped.
    subset(font, glyphs=glyphs, unicodes=[ord(c) for c in LETTERS],
           features=["rlig", "rclt"], closure=False, glyph_names=True)
    font = instantiateVariableFont(font, {"opsz": 24, "GRAD": 0, "wght": (400, 700)})
    # Blank the letters: a name that is not a ligature shows nothing, not a word.
    for letter in letters:
        font["glyf"][letter] = Glyph()
        font["gvar"].variations[letter] = []
    save(font, "material-symbols.woff2")


def build_blank():
    """Fallback family for icons, so a failed download never shows the name."""
    # Browsers reject a font whose glyf table is empty, so .notdef gets a sliver.
    pen = TTGlyphPen(None)
    pen.moveTo((0, 0))
    pen.lineTo((0, 1))
    pen.lineTo((1, 0))
    pen.closePath()
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder([".notdef", "blank"])
    fb.setupCharacterMap({ord(c): "blank" for c in LETTERS})
    fb.setupGlyf({".notdef": pen.glyph(), "blank": Glyph()})
    fb.setupHorizontalMetrics({".notdef": (0, 0), "blank": (0, 0)})
    fb.setupHorizontalHeader(ascent=1000, descent=0)
    fb.setupNameTable({"familyName": "Icon Blank", "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=1000, usWinAscent=1000)
    fb.setupPost(keepGlyphNames=False)
    save(fb.font, "icon-blank.woff2")


def main(packages):
    def package(prefix):
        return next(packages.glob(f"{prefix}-*/package"))

    OUT.mkdir(parents=True, exist_ok=True)
    icons, inter, manrope = map(package, ("material-symbols", "fontsource-variable-inter", "fontsource-variable-manrope"))
    build_icons(icons / "material-symbols-outlined.woff2")
    build_blank()
    build_text(inter / "files/inter-latin-wght-normal.woff2", "inter-latin.woff2", LATIN, (400, 700))
    build_text(inter / "files/inter-greek-wght-normal.woff2", "inter-greek.woff2", GREEK, (400, 700))
    build_text(manrope / "files/manrope-latin-wght-normal.woff2", "manrope-latin.woff2", LATIN, (400, 800))
    for folder, name in ((icons, "material-symbols"), (inter, "inter"), (manrope, "manrope")):
        shutil.copyfile(folder / "LICENSE", OUT / f"{name}-LICENSE.txt")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]))
