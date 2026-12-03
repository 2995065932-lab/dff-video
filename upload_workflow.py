import base64
import json
import urllib.request
import urllib.error
import subprocess

TOKEN = subprocess.check_output(["gh", "auth", "token"], shell=True).decode().strip()
REPO = "2995065932-lab/dff-video"
BASE = f"https://api.github.com/repos/{REPO}"

HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "workbuddy-upload",
}

def api(method, path, payload=None):
    data = json.dumps(payload).encode() if payload else None
    req = urllib.request.Request(f"{BASE}{path}", data=data, method=method, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode())

# 1. read current main tree
ref = api("GET", "/git/ref/heads/main")
commit_sha = ref["object"]["sha"]
commit = api("GET", f"/git/commits/{commit_sha}")
base_tree_sha = commit["tree"]["sha"]

# 2. create blob for workflow file
with open(".github/workflows/render.yml", "rb") as f:
    content = f.read()
blob = api("POST", "/git/blobs", {
    "content": base64.b64encode(content).decode(),
    "encoding": "base64",
})
print(f"blob created: {blob['sha'][:8]}")

# 3. create new tree with workflow added (use full path)
tree = api("POST", "/git/trees", {
    "base_tree": base_tree_sha,
    "tree": [{
        "path": ".github/workflows/render.yml",
        "mode": "100644",
        "type": "blob",
        "sha": blob["sha"],
    }],
})
print(f"tree created: {tree['sha'][:8]}")

# 4. create commit
new_commit = api("POST", "/git/commits", {
    "message": "Add GitHub Actions render workflow",
    "tree": tree["sha"],
    "parents": [commit_sha],
})
print(f"commit created: {new_commit['sha'][:8]}")

# 5. update ref
api("PATCH", "/git/refs/heads/main", {"sha": new_commit["sha"], "force": False})
print("main ref updated")
