import base64
import json
import subprocess
import os

REPO = "2995065932-lab/dff-video"

def gh_api(method, endpoint, payload):
    """Use gh api --input with a temp JSON file to avoid shell arg limits."""
    tmp = os.path.join(os.getcwd(), "_gh_payload.json")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(payload, f)
    result = subprocess.run(
        ["gh", "api", "--method", method, f"repos/{REPO}{endpoint}", "--input", tmp],
        capture_output=True, text=True,
    )
    if result.returncode != 0:
        print(f"  ERROR {endpoint}: {result.stderr[:400]}")
        raise SystemExit(1)
    return json.loads(result.stdout)

# get current HEAD
ref = gh_api("GET", "/git/ref/heads/main", {})
commit_sha = ref["object"]["sha"]
print(f"HEAD: {commit_sha[:8]}")

# create blob with workflow content
with open(".github/workflows/render.yml", "rb") as f:
    raw = f.read()
print(f"workflow file size: {len(raw)} bytes")
blob = gh_api("POST", "/git/blobs", {
    "content": base64.b64encode(raw).decode(),
    "encoding": "base64",
})
blob_sha = blob["sha"]
print(f"blob: {blob_sha[:8]}")

# commit info
commit_info = gh_api("GET", f"/git/commits/{commit_sha}", {})
base_tree = commit_info["tree"]["sha"]

# create tree
tree = gh_api("POST", "/git/trees", {
    "base_tree": base_tree,
    "tree": [{
        "path": ".github/workflows/render.yml",
        "mode": "100644",
        "type": "blob",
        "sha": blob_sha,
    }],
})
tree_sha = tree["sha"]
print(f"tree: {tree_sha[:8]}")

# create commit
new_commit = gh_api("POST", "/git/commits", {
    "message": "Add GitHub Actions render workflow",
    "tree": tree_sha,
    "parents": [commit_sha],
})
new_sha = new_commit["sha"]
print(f"commit: {new_sha[:8]}")

# update ref
gh_api("PATCH", "/git/refs/heads/main", {"sha": new_sha, "force": False})
print("main ref updated - workflow uploaded")
