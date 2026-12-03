import base64
import json
import urllib.request
import subprocess

TOKEN = subprocess.check_output(["gh", "auth", "token"], shell=True).decode().strip()
REPO = "2995065932-lab/dff-video"
API = f"https://api.github.com/repos/{REPO}/contents"

files = [
    ("package-lock.json", "package-lock.json"),
    (".github/workflows/render.yml", ".github/workflows/render.yml"),
]

for local, remote in files:
    with open(local, "rb") as f:
        content = base64.b64encode(f.read()).decode()
    payload = json.dumps({
        "message": f"Add {remote}",
        "content": content,
        "branch": "main",
    }).encode()
    req = urllib.request.Request(
        f"{API}/{remote}",
        data=payload,
        method="PUT",
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json",
            "User-Agent": "workbuddy-upload",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            data = json.loads(resp.read().decode())
            print(f"OK {remote} -> {data['content']['name']} (sha {data['content']['sha'][:8]})")
    except urllib.error.HTTPError as e:
        print(f"FAIL {remote}: HTTP {e.code} {e.read().decode()[:300]}")
    except Exception as e:
        print(f"FAIL {remote}: {e}")
