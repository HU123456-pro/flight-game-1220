"""Capture the four stationary views of Kestrel Post."""
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parent
VIEWS = ("fly", "title", "land", "end")


def compress(frame):
    rgb = Image.open(BytesIO(frame)).convert("RGB")
    assert rgb.size == (1280, 800)
    for quality in range(95, 55, -2):
        output = BytesIO()
        rgb.save(output, format="JPEG", optimize=True, quality=quality)
        if output.tell() <= 256 * 1024:
            return output.getvalue()
    raise ValueError("Frame exceeds the JPEG budget")


def capture():
    url = (BASE / "game" / "index.html").as_uri()
    folder = BASE / "screenshots"
    folder.mkdir(exist_ok=True)
    with sync_playwright() as api:
        chrome = api.chromium.launch(headless=True)
        tab = chrome.new_page(viewport=dict(width=1280, height=800))
        faults = []
        tab.on("pageerror", lambda error: faults.append(str(error)))
        for index, view in enumerate(VIEWS, 1):
            tab.goto(f"{url}?shot={view}")
            data = compress(tab.screenshot())
            if faults:
                raise RuntimeError(faults)
            filename = folder / f"{index}-{view}.jpg"
            filename.write_bytes(data)
            print(filename.name, len(data))
        chrome.close()


if __name__ == "__main__":
    capture()
