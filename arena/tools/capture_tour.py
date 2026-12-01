"""Capture the Arena review tour from the built site with Playwright and ffmpeg."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import shutil
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


CAMERA_MARKS = [(0, 0), (3.95, 0), (5.8, 1), (7.35, 1), (8.85, 2),
                (10.4, 2), (11.9, 3), (13.45, 3), (15.25, 4), (17, 4)]
FPS = 18


def position(seconds):
    for (start, first), (end, last) in zip(CAMERA_MARKS, CAMERA_MARKS[1:]):
        if seconds <= end:
            t = max(0, min(1, (seconds - start) / (end - start)))
            return first + (last - first) * t * t * (3 - 2 * t)
    return 4


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dist", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=str(args.dist.resolve()))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        chrome = os.environ.get("CHROME_PATH") or shutil.which("google-chrome")
        browser = playwright.chromium.launch(executable_path=chrome, args=[
            "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
        ])
        page = browser.new_page(viewport={"width": 896, "height": 560})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/?test&force&q=mid")
        page.wait_for_function("window.__hrReady", timeout=180000)
        with subprocess.Popen([
            "ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg",
            "-framerate", str(FPS), "-i", "pipe:0", "-an", "-c:v", "libx264",
            "-threads", "2", "-crf", "23", "-preset", "fast", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(args.output),
        ], stdin=subprocess.PIPE) as encoder:
            for frame in range(FPS * 17):
                seconds = frame / FPS
                t = position(seconds)
                velocity = (position(seconds + 0.02) - t) / 0.02
                page.evaluate("""([t, seconds, velocity]) => {
                    const tops = [...document.querySelectorAll('main > section')].map(el => el.offsetTop);
                    const i = Math.min(3, Math.floor(t));
                    const top = tops[i] + (t - i) * (tops[i+1] - tops[i]);
                    window.scrollTo({top, behavior: 'instant'});
                    window.__hr.renderAt({T:t, time:seconds, elapsed:seconds, frames:1, vel:velocity});
                }""", [t, seconds, velocity])
                jpeg = page.screenshot(type="jpeg", quality=90, timeout=120000)
                encoder.stdin.write(jpeg)
                if frame == 63:
                    args.output.with_name("cover.jpg").write_bytes(jpeg)
            encoder.stdin.close()
            if encoder.wait() != 0:
                raise RuntimeError("ffmpeg could not finish the tour")
        if errors:
            raise RuntimeError("\n".join(errors))
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
