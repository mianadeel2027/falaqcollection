"""Generates brand-coloured textile-pattern placeholder images (SVG) for demo products.
Replace them with real product photos from the admin panel before launch."""
import math, os, random, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/placeholders"
os.makedirs(OUT, exist_ok=True)
PLUM, GOLD, IVORY, CHAR, ROSE, WHITE = "#753E50", "#C6A16A", "#F8F4ED", "#39302F", "#D9BDB5", "#FFFFFF"
PALETTES = [
    (PLUM, GOLD, "#8E5466"), (ROSE, PLUM, "#E6D0C9"), (IVORY, GOLD, "#EFE6D8"), (CHAR, GOLD, "#4A3F3D"),
    ("#E9DCCB", PLUM, "#DCCAB4"), (GOLD, IVORY, "#B89257"), ("#5E3140", ROSE, "#6C3B4B"), ("#F1E6E1", GOLD, "#E3CFC7"),
]

def pattern(kind, fg, alt, w=800, h=1000):
    s = []
    if kind == "stripes":
        for x in range(0, w, 28):
            s.append(f'<rect x="{x}" y="0" width="3" height="{h}" fill="{fg}" opacity=".55"/><rect x="{x+12}" y="0" width="1" height="{h}" fill="{fg}" opacity=".35"/>')
    elif kind == "buti":
        for j, y in enumerate(range(30, h, 70)):
            for x in range(30 + (35 if j % 2 else 0), w, 70):
                s.append(f'<g transform="translate({x} {y})" fill="{fg}" opacity=".7"><circle r="5"/><circle cx="0" cy="-11" r="3"/><circle cx="0" cy="11" r="3"/><circle cx="-11" cy="0" r="3"/><circle cx="11" cy="0" r="3"/></g>')
    elif kind == "paisley":
        for j, y in enumerate(range(40, h, 110)):
            for x in range(40 + (55 if j % 2 else 0), w, 110):
                r = 20 if j % 2 else -20
                s.append(f'<g transform="translate({x} {y}) rotate({r})" fill="none" stroke="{fg}" stroke-width="2" opacity=".7"><path d="M0 22c-16 0-22-14-16-26 6-12 22-14 26-30 6 16 4 34-4 44-2 6-4 12-6 12z"/><circle cx="-2" cy="4" r="5" fill="{fg}"/></g>')
    elif kind == "checks":
        for x in range(0, w, 60):
            s.append(f'<rect x="{x}" y="0" width="20" height="{h}" fill="{fg}" opacity=".18"/>')
        for y in range(0, h, 60):
            s.append(f'<rect x="0" y="{y}" width="{w}" height="20" fill="{fg}" opacity=".18"/>')
        for x in range(10, w, 60):
            s.append(f'<rect x="{x}" y="0" width="1.5" height="{h}" fill="{alt}" opacity=".5"/>')
    elif kind == "floral":
        rnd = random.Random(hash(fg) % 1000)
        for _ in range(38):
            x, y, r = rnd.randint(0, w), rnd.randint(0, h), rnd.randint(16, 34)
            petals = "".join(f'<ellipse cx="0" cy="-{r*0.55:.0f}" rx="{r*0.28:.0f}" ry="{r*0.5:.0f}" transform="rotate({a})"/>' for a in range(0, 360, 60))
            s.append(f'<g transform="translate({x} {y})" fill="{fg}" opacity=".55">{petals}<circle r="{r*0.18:.0f}" fill="{alt}"/></g>')
    elif kind == "jaali":
        for j, y in enumerate(range(0, h + 60, 60)):
            for x in range(0 + (30 if j % 2 else 0), w + 60, 60):
                s.append(f'<path d="M{x} {y-26}L{x+26} {y}L{x} {y+26}L{x-26} {y}Z" fill="none" stroke="{fg}" stroke-width="1.6" opacity=".6"/><circle cx="{x}" cy="{y}" r="3" fill="{fg}" opacity=".7"/>')
    elif kind == "chevron":
        for y in range(0, h + 40, 40):
            pts = " ".join(f"{x},{y + (0 if (x // 40) % 2 == 0 else 20)}" for x in range(0, w + 40, 40))
            s.append(f'<polyline points="{pts}" fill="none" stroke="{fg}" stroke-width="3" opacity=".45"/>')
    elif kind == "quilt":
        for y in range(0, h, 80):
            for x in range(0, w, 80):
                s.append(f'<path d="M{x} {y+40}Q{x+40} {y} {x+80} {y+40}Q{x+40} {y+80} {x} {y+40}" fill="none" stroke="{fg}" stroke-width="1.5" opacity=".5"/>')
    return "".join(s)

def swatch(name, kind, pal, label=None, w=800, h=1000):
    bg, fg, alt = pal
    fold = (f'<defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>'
            f'<stop offset=".55" stop-color="#000" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".02"/></linearGradient></defs>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{fold}'
           f'<rect width="{w}" height="{h}" fill="{bg}"/>{pattern(kind, fg, alt, w, h)}'
           f'<rect width="{w}" height="{h}" fill="url(#f)"/>'
           f'<path d="M0 {h*0.72} C{w*0.3} {h*0.66} {w*0.6} {h*0.8} {w} {h*0.7} L{w} {h} L0 {h}Z" fill="#000" opacity=".06"/>')
    if label:
        svg += (f'<rect x="{w/2-150}" y="{h-120}" width="300" height="56" rx="2" fill="{IVORY}" opacity=".92"/>'
                f'<text x="{w/2}" y="{h-84}" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="4" fill="{PLUM}">{label}</text>')
    svg += "</svg>"
    with open(os.path.join(OUT, f"{name}.svg"), "w") as f:
        f.write(svg)

kinds = ["paisley", "buti", "floral", "jaali", "stripes", "checks", "chevron", "quilt"]
for i in range(32):
    swatch(f"p{i+1:02d}", kinds[i % len(kinds)], PALETTES[(i * 3) % len(PALETTES)])

cats = {"cat-ladies": ("floral", PALETTES[1]), "cat-gents": ("stripes", PALETTES[3]), "cat-bedding": ("jaali", PALETTES[2]),
        "cat-razai": ("quilt", PALETTES[0]), "cat-covers": ("checks", PALETTES[4]), "cat-home": ("buti", PALETTES[7])}
for n, (k, p) in cats.items():
    swatch(n, k, p)

# Wide banners
swatch("hero", "paisley", (PLUM, GOLD, "#8E5466"), w=1600, h=1000)
swatch("hero-mobile", "paisley", (PLUM, GOLD, "#8E5466"), w=800, h=1100)
swatch("promo", "jaali", ("#5E3140", GOLD, "#6C3B4B"), w=1600, h=700)
for i, k in enumerate(["floral", "buti", "jaali", "paisley", "quilt", "stripes"]):
    swatch(f"insta{i+1}", k, PALETTES[(i * 5 + 1) % len(PALETTES)], w=800, h=800)
print("ok")
