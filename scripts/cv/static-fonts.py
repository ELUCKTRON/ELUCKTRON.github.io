"""Makes the fixed-weight fonts that only the CV PDFs use (scripts/cv/fonts/*.woff2).

Chrome writes variable fonts into a PDF as drawings (Type 3), which some CV scanners read without
spaces. Fixed fonts are embedded as real fonts. Run it again only when a font package or a weight in
cv-sheet.css changes: pip install fonttools brotli, then python scripts/cv/static-fonts.py
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[2]
PACKAGES = ROOT / "node_modules/@fontsource-variable"
MONA = PACKAGES / "mona-sans/files/mona-sans-latin-wght-normal.woff2"
HUBOT = PACKAGES / "hubot-sans/files/hubot-sans-latin-wdth-normal.woff2"

FONTS = [
    (MONA, "Mona Sans CV", {"wght": 400}),
    (MONA, "Mona Sans CV", {"wght": 520}),
    (MONA, "Mona Sans CV", {"wght": 650}),
    (HUBOT, "Hubot Sans CV", {"wght": 600, "wdth": 112}),
]

out = Path(__file__).parent / "fonts"
out.mkdir(exist_ok=True)
for source, family, axes in FONTS:
    font = instantiateVariableFont(TTFont(source), axes)
    slug = f"{family.lower().replace(' ', '-')}-{axes['wght']}"
    for record in font["name"].names:
        if record.nameID in (1, 4, 16):
            record.string = f"{family} {axes['wght']}"
        elif record.nameID in (3, 6):
            record.string = slug
    font.flavor = "woff2"
    font.save(out / f"{slug}.woff2")
    print(slug, (out / f"{slug}.woff2").stat().st_size)
