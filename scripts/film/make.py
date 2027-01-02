"""The 30-second film on the homepage ("See it in action"), drawn by film.html and filmed frame by frame.

  python3 scripts/film/make.py            makes public/video/launch-{wide,tall}.mp4, their silent previews and stills
  python3 scripts/film/make.py look 3.3 8.7 24.5   a picture of those moments in both shapes, in /tmp/film.jpg

Needs Python with playwright and opencv, Chrome and ffmpeg. The sound (sound.m4a) and the captions (launch.vtt) belong
together, and every movement in film.html is timed to them. The screens in screens/ are real pictures of the app."""
import base64, functools, http.server, os, subprocess, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); OUT = os.path.join(ROOT, "public", "video"); FPS = 60
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/scripts/film/film.html?p="
COLOUR = "-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv".split()

def opened(p, tall):
    w, h = (720, 1280) if tall else (1280, 720); g = p.chromium.launch(channel="chrome", args=["--no-sandbox", "--force-color-profile=srgb"]).new_page(viewport={"width": w, "height": h}); g.goto(f"{URL}{int(tall)}"); g.wait_for_function("!!window.seek"); g.evaluate("window.ready"); cdp = g.context.new_cdp_session(g)
    def shot(t, scale=1.125): g.evaluate(f"seek({t:.5f})"); return base64.b64decode(cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 94, "optimizeForSpeed": True, "clip": {"x": 0, "y": 0, "width": w, "height": h, "scale": scale}})["data"])
    return shot

def film(p, tall):
    shot, name = opened(p, tall), "tall" if tall else "wide"; raw = f"/tmp/film-{name}.mp4"
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-", "-vf", "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "12", *COLOUR, raw], stdin=subprocess.PIPE)
    for n in range(30 * FPS): ff.stdin.write(shot(n / FPS))
    ff.stdin.close(); assert ff.wait() == 0
    tail = ["-profile:v", "high", "-pix_fmt", "yuv420p", *COLOUR, "-movflags", "+faststart"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-i", os.path.join(ROOT, "scripts/film/sound.m4a"), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "27", "-level", "4.2", *tail, "-c:a", "copy", "-shortest", f"{OUT}/launch-{name}.mp4"], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "3", "-t", "10.7", "-i", raw, "-an", "-vf", f"fps=30,scale={'540:960' if tall else '1120:630'}:flags=lanczos", "-c:v", "libx264", "-crf", "28", *tail, f"{OUT}/launch-{name}-loop.mp4"], check=True)
    with open(f"{OUT}/launch-{name}.jpg", "wb") as f: f.write(shot(5.42, 1))

with sync_playwright() as p:
    if sys.argv[1:2] == ["look"]:
        import cv2, numpy as np
        rows = []
        for tall in (False, True): s = opened(p, tall); rows.append(np.hstack([cv2.resize(cv2.imdecode(np.frombuffer(s(float(t), 1), np.uint8), 1), None, fx=0.4, fy=0.4) for t in sys.argv[2:]]))
        w = max(r.shape[1] for r in rows); cv2.imwrite("/tmp/film.jpg", np.vstack([cv2.copyMakeBorder(r, 4, 4, 0, w - r.shape[1], cv2.BORDER_CONSTANT) for r in rows]))
    else:
        for tall in (False, True): film(p, tall)
srv.shutdown()
