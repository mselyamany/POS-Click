import importlib.util
import pathlib
import sys
import types


REPO_ROOT = pathlib.Path(__file__).resolve().parents[4]


def install_offline_sync_package_stubs():
    for package_name in (
        "posclick",
        "posclick.posclick",
        "posclick.posclick.api",
        "posclick.posclick.api.offline_sync",
    ):
        package = types.ModuleType(package_name)
        package.__path__ = []
        sys.modules[package_name] = package


def load_offline_sync_common():
    spec = importlib.util.spec_from_file_location(
        "posclick.posclick.api.offline_sync.common",
        REPO_ROOT / "posclick" / "posclick" / "api" / "offline_sync" / "common.py",
    )
    if spec is None:
        raise ImportError("Unable to load posclick.posclick.api.offline_sync.common")
    if spec.loader is None:
        raise ImportError("Missing loader for posclick.posclick.api.offline_sync.common")
    module = importlib.util.module_from_spec(spec)
    sys.modules["posclick.posclick.api.offline_sync.common"] = module
    spec.loader.exec_module(module)
    return module
