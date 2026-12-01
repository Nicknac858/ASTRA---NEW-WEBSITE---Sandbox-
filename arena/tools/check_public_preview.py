"""Open the pinned interactive build and its published movie as an outside visitor."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
from urllib.request import Request, urlopen
from playwright.sync_api import sync_playwright


def revision(path):
    return subprocess.check_output(["git", "log", "-1", "--format=%H", "--", path], text=True).strip()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository", required=True)
    args = parser.parse_args()
    repo = args.repository
    html_commit = revision("arena/review/Arena.html")
    movie_commit = revision("arena/review/arena-tour.mp4")
    repo_url = "https://github.com/" + repo
    html_path = "/arena/review/Arena.html"
    viewer = "https://htmlpreview.github.io/?" + repo_url + "/blob/" + html_commit + html_path
    direct = "https://rawcdn.githack.com/" + repo + "/" + html_commit + html_path
    movie = "https://cdn.jsdelivr.net/gh/" + repo + "@" + movie_commit + "/arena/review/arena-tour.mp4"
    passed = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("google-chrome"))
        for label, url in [("GitHub HTML Preview", viewer), ("Direct CDN", direct)]:
            context = browser.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
            page = context.new_page()
            page.set_default_timeout(30000)
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=45000)
                page.get_by_role("heading", name="Higher Rank", exact=True).wait_for()
                page.wait_for_function("document.documentElement.matches('.no-gl,.gl-ready')")
                page.wait_for_function("document.querySelector('.poster img').naturalWidth > 0")
                page.locator(".menu a").filter(has_text="Services").click()
                page.wait_for_function("Math.abs(document.querySelector('#services').getBoundingClientRect().top) < 5")
                page.locator(".menu .cta").click()
                page.wait_for_function("Math.abs(document.querySelector('#contact').getBoundingClientRect().top) < 5")
                assert page.locator(".email").inner_text() == "N.Young@HigherRankMedia.com"
                print(f"PASS {label}: {url}", flush=True)
                passed.append(url)
            except Exception as err:
                print(f"{label}: {str(err)[:500]}", flush=True)
            finally:
                context.close()
        browser.close()
    if not passed:
        raise RuntimeError("Neither public viewer opened the complete Arena")
    for candidate in [movie, f"https://raw.githubusercontent.com/{repo}/{movie_commit}/arena/review/arena-tour.mp4"]:
        try:
            request = Request(candidate, headers={"Range": "bytes=0-127", "User-Agent": "HigherRankPreviewCheck/1.0"})
            with urlopen(request, timeout=25) as response:
                if response.status not in (200, 206) or b"ftyp" not in response.read(64):
                    raise ValueError("response did not contain an MP4 header")
            movie = candidate
            break
        except Exception as err:
            print(f"Movie URL check: {str(err)[:250]}", flush=True)
    else:
        raise RuntimeError("The movie could not be retrieved")
    print("PASS walkthrough: " + movie, flush=True)
    source = revision("arena/src")
    notes = f"""# Higher Rank Arena preview

[Open the interactive Arena]({passed[0]})

[Watch the 17-second walkthrough]({movie})

![The opening shot, rendered by the Arena](cover.jpg)

Scroll through Web design, Marketing and Live events. The camera returns to a wide shot at Contact. The service screens contain illustrative concept work.

[Original audit and checkpoint notes]({repo_url}/blob/{source}/arena/REVIEW.md) · [Download the standalone HTML]({repo_url}/raw/{html_commit}/arena/review/Arena.html?download=1)
"""
    Path("arena/review/README.md").write_text(notes, encoding="utf-8")
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
            summary.write(notes)

if __name__ == "__main__":
    main()
