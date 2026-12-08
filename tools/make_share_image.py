"""Draws the picture shown when the link is shared on WhatsApp and other apps.
Usage: python3 tools/make_share_image.py   (needs playwright with Chromium)"""
import pathlib, tempfile
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = lambda p: (root / p).as_uri()
font = lambda name, file, style="normal": (
    f"@font-face{{font-family:{name};font-style:{style};src:url({url('assets/fonts/' + file)})}}")

corner = ('<svg class="c {k}" viewBox="0 0 90 90"><path d="M2 88V2H88M9 70V9H70M9 46C34 46 46 34 46 9"/>'
          + ''.join(f'<path transform="rotate({a} 23 23)" d="M23 23q-7-6 0-11q7 5 0 11"/>' for a in range(10, 360, 72))
          + '</svg>')

page = f"""<!doctype html><meta charset="utf-8"><style>
{font('Corm', 'cormorant-garamond-latin-300-normal.woff2')}
{font('Corm', 'cormorant-garamond-latin-300-italic.woff2', 'italic')}
{font('Jst', 'jost-latin-300-normal.woff2')}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:#fbfaf6;color:#1b2621;text-align:center;position:relative;font-family:Jst}}
.shade{{position:absolute;top:-90px;right:-150px;width:720px;opacity:.2}}
.shade.two{{right:auto;left:-190px;top:auto;bottom:-200px;width:560px;transform:rotate(180deg);opacity:.13}}
.c{{position:absolute;width:132px;height:132px;fill:none;stroke:#a8854a;stroke-width:1}}
.tl{{top:28px;left:28px}}.tr{{top:28px;right:28px;transform:scaleX(-1)}}
.bl{{bottom:28px;left:28px;transform:scaleY(-1)}}.br{{bottom:28px;right:28px;transform:scale(-1)}}
main{{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}}
.top{{font-size:30px;color:#a8854a;display:flex;align-items:center;gap:22px}}
.top::before,.top::after{{content:"";width:70px;height:1px;background:#a8854a}}
h1{{font:300 168px/1.2 Corm;margin:12px 0 4px;white-space:nowrap}}
h1 i{{color:#a8854a;font-size:.55em;padding:0 .22em}}
.kara{{width:560px;height:11px;border-block:solid #a8854a;border-width:4px 0 1px;margin:6px 0 30px}}
.when{{font:300 52px Corm}}
.where{{font-size:28px;color:#555d55;margin-top:12px}}
</style>
<img class="shade" src="{url('assets/photos/frond.png')}"><img class="shade two" src="{url('assets/photos/frond.png')}">
{''.join(corner.format(k=k) for k in ('tl', 'tr', 'bl', 'br'))}
<main><p class="top">Wedding invitation</p><h1>Shyam<i>&amp;</i>Swetha</h1><div class="kara"></div>
<p class="when">Friday, 8 January 2027</p><p class="where">MP Hall, Mundappuram, Kolikkal</p></main>"""

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    src = pathlib.Path(tmp, "card.html"); src.write_text(page)
    browser = p.chromium.launch()
    pg = browser.new_page(viewport={"width": 1200, "height": 630})
    pg.goto(src.as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
    pg.screenshot(path=str(root / "assets/share.jpg"), type="jpeg", quality=88)
    browser.close()
