"""Static identity and app-reference verification; works without Frappe."""
from pathlib import Path
import ast
import json
import re
import tomllib

ROOT = Path(__file__).resolve().parents[1]
PKG = ROOT / "posclick"
hooks = (PKG / "hooks.py").read_text()
assert 'app_name = "posclick"' in hooks
assert 'app_title = "POS Click"' in hooks
assert 'app_publisher = "Click Business Solutions"' in hooks
assert not (ROOT / "posawesome").exists()
assert (PKG / "modules.txt").read_text().strip() == "POSClick"
assert tomllib.loads((ROOT / "pyproject.toml").read_text())["project"]["name"] == "posclick"
assert json.loads((ROOT / "package.json").read_text())["name"] == "posclick"
manifest = json.loads((PKG / "www/manifest.json").read_text())
assert manifest["name"] == "POS Click"
for icon in manifest["icons"]:
    assert icon["src"].startswith("/assets/posclick/")
    assert (PKG / "public" / icon["src"].removeprefix("/assets/posclick/")).is_file()
workspace = json.loads((PKG / "posclick/workspace/pos_click/pos_click.json").read_text())
assert workspace["name"] == workspace["label"] == workspace["title"] == "POS Click"
assert workspace["module"] == "POSClick"
module_docs = 0
for p in (PKG / "posclick").rglob("*.json"):
    d = json.loads(p.read_text())
    if isinstance(d, dict) and d.get("module"):
        assert d["module"] == "POSClick", p
        module_docs += 1
for path in PKG.rglob("*.py"):
    ast.parse(path.read_text(), filename=str(path))
# Resolve each registered patch to an existing source file.
patches = [line.strip() for line in (PKG / "patches.txt").read_text().splitlines() if line.strip().startswith("posclick.")]
for patch in patches:
    assert (ROOT / Path(*patch.split("."))).with_suffix(".py").is_file(), patch
# Check all production sources for obsolete package/asset namespaces.
for path in list(PKG.rglob("*")) + list((ROOT / "frontend/src").rglob("*")):
    if path.suffix not in {".py", ".js", ".ts", ".vue", ".json", ".html", ".css"}:
        continue
    text = path.read_text()
    assert not re.search(r"posawesome\.posawesome|/assets/posawesome/|(?:from|import) posawesome\b", text), path
print(f"POS Click verified: {module_docs} module documents, {len(patches)} patches, Python syntax, UI/manifest/asset namespaces.")
