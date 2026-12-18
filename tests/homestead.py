"""Run with python tests/homestead.py using Playwright and system Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright, expect

dist = Path(__file__).resolve().parents[1] / "dist"
handler = partial(SimpleHTTPRequestHandler, directory=str(dist))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    root = f"http://127.0.0.1:{server.server_port}/art-prototype/homestead/"
    for width, height, entry in [(1080, 800, ""), (740, 360, "index.html")]:
        page.set_viewport_size(dict(width=width, height=height))
        page.goto(root + entry)
        page.wait_for_function("document.querySelector('#barn').style.left !== ''")
        assert page.locator("canvas").evaluate("c => !!c.getContext('webgl')")
        for name in ["granny", "barn", "builder", "course"]:
            sign = page.locator("#" + name)
            expect(sign).to_be_in_viewport(ratio=1)
            sign.click()
            expect(page.locator("dialog")).to_be_visible()
            if name in ["builder", "course"]:
                expect(page.locator("dialog")).to_contain_text("Locked")
                expect(page.locator("dialog")).to_contain_text("Buck the Hay")
            page.keyboard.press("Escape")
        for key, target, title in [("ArrowRight", "Barn", "Barn chests"),
                                   ("a", "Talk", "Granny’s porch")]:
            page.keyboard.down(key)
            page.wait_for_function("""text => {
                const use = document.querySelector('#use');
                return !use.hidden && use.textContent.startsWith(text);
            }""", arg=target, timeout=15000)
            page.keyboard.up(key)
            page.keyboard.press("e")
            expect(page.locator("h2")).to_have_text(title)
            if target == "Barn":
                for card in ["blueprints", "materials", "decorations", "wardrobe", "settings"]:
                    page.locator(f'[data-card="{card}"]').click()
                    if card == "wardrobe":
                        with page.expect_popup() as popup:
                            page.locator("dialog a").click()
                        expect(popup.value).to_have_title("Farmer Outfits | Hillbilly Hoedown")
                        popup.value.close()
                    elif card == "settings":
                        expect(page.locator("dialog")).to_contain_text("Tab")
                    else:
                        expect(page.locator("dialog")).to_contain_text("Empty")
                    page.locator('[data-card="barn"]').click()
            page.keyboard.press("Escape")
        assert page.evaluate("localStorage.length + sessionStorage.length") == 0
        print(width, height, "passed")
    assert not errors, errors
    browser.close()
    server.shutdown()
