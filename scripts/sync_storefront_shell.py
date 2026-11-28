"""Copy the homepage's static brand shell to each storefront content page."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
home = (root / "index.html").read_text()
sprite = re.search(r'<svg width="0".*?</svg>', home, re.S)[0]
utilities = re.search(r'<div class="util-bar">.*?(?=<div class="geo-banner")', home, re.S)[0]
header = re.search(r'<header class="header">.*?</header>', home, re.S)[0]
footer = re.search(r'<footer class="footer">.*?</footer>', home, re.S)[0]

utilities = utilities.replace('<div class="lang"', '<div class="lang" data-storefront-language')
utilities = re.sub(
    r'<button id="cart-toggle".*?</button>',
    lambda m: m[0].replace('<button id="cart-toggle" class="util-cart" style="display:none"',
                           '<a id="storefront-cart" class="util-cart" href="index.html?cart=open" hidden')
                  .replace('</button>', '</a>'),
    utilities, flags=re.S,
)
header = header.replace('id="burger"', 'id="burger" aria-controls="navLinks"')
# Only navigation anchors target the homepage. SVG references remain in-page.
header, footer = [re.sub(r'(<a\b[^>]*?href=")#', r'\1index.html#', block) for block in (header, footer)]
for name in ("products", "solutions", "projects", "news", "downloads", "faq", "contact"):
    path = root / f"{name}.html"
    page = path.read_text()
    nav = header.replace(f'href="{name}.html"', f'href="{name}.html" aria-current="page"', 1)
    page = re.sub(
        r'(<body[^>]*>)(.*?)(?=<main\b)',
        lambda m: m[1] + '\n' + (
            '<a class="skip-link" href="#catalogue">Skip to products</a>\n' if name == "products" else ""
        ) + sprite + '\n' + utilities + nav + '\n  ',
        page, count=1, flags=re.S,
    )
    page = re.sub(r'<footer class="(?:site-footer|footer)">.*?</footer>', lambda _: footer, page, count=1, flags=re.S)
    path.write_text(page)
