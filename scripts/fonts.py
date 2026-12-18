"""Makes the site's font files smaller, and the home headline's own little font.

    pip install fonttools brotli
    python scripts/fonts.py          # after a change to the headline (Landing.tsx, HEADLINE)
    python scripts/fonts.py --files  # after replacing the files in public/fonts/ with Google's

--files cuts each variable font down to the weights src/styles/fonts.css declares.

The headline font (src/styles/hero-font.css) is Fraunces 600 with only the headline's letters,
written into the CSS itself, so the first frame already has it. Waiting for the whole font drew
the headline in another one first, and moved the page when it came (PageSpeed, 2026-12-18:
"layout shift culprits", 0.105). A letter missing from it falls to the full font; tests/e2e/home.mjs
checks none is.
"""
import base64, io, pathlib, re, sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = pathlib.Path(__file__).resolve().parent.parent
fonts = root / 'public' / 'fonts'
WEIGHTS = {'fraunces': (500, 600), 'geist': (400, 700), 'geist-mono': (400, 500)}

if '--files' in sys.argv:
    for name, weights in WEIGHTS.items():
        for part in ('latin', 'latin-ext'):
            path = fonts / f'{name}-{part}.woff2'
            before = path.stat().st_size
            font = instancer.instantiateVariableFont(TTFont(path), {'wght': weights})
            font.flavor = 'woff2'
            font.save(path)
            print(f'{path.name}: {before} -> {path.stat().st_size} bytes')

landing = (root / 'src/components/Landing.tsx').read_text(encoding='utf-8')
text = ' '.join(re.search(r'const HEADLINE = \[\s*"([^"]+)",\s*"([^"]+)"', landing).groups())
font = instancer.instantiateVariableFont(TTFont(fonts / 'fraunces-latin.woff2'), {'wght': 600})
options = subset.Options(flavor='woff2', hinting=False, name_IDs=[], layout_features=['kern', 'liga', 'ccmp', 'locl', 'mark', 'mkmk'])
subsetter = subset.Subsetter(options)
subsetter.populate(text=text)
subsetter.subset(font)
font.flavor = 'woff2'
out = io.BytesIO()
font.save(out)
data = base64.b64encode(out.getvalue()).decode()
ranges = ', '.join(f'U+{ord(c):04X}' for c in sorted(set(text)))
css = f"""/* Made by scripts/fonts.py: Fraunces 600 with the letters of the home page's headline, in the CSS
   itself so the first frame has it. Used by font-hero (kbach.config.js). Licence: public/fonts/OFL-Fraunces.txt */
@font-face {{
  font-family: "Fraunces Hero";
  font-style: normal;
  font-weight: 600;
  src: url("data:font/woff2;base64,{data}") format("woff2");
  unicode-range: {ranges};
}}
"""
(root / 'src/styles/hero-font.css').write_text(css, encoding='utf-8', newline='\n')
print(f'hero-font.css: {len(set(text))} letters, {len(out.getvalue())} bytes')
