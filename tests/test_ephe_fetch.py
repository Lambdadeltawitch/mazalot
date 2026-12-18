"""Pins ephe_get's verify/refetch/delete flow: an existing file is verified; a
bad or missing one is fetched once into a temp file, verified and moved into
place atomically; a failed repair leaves the final path untouched and exits 1.

Made-up bytes only — nothing here is any person's chart data. No network: every
URL is a file:// URL into tmp_path, and the ephe_get body is extracted from
wrapper-common.sh and run in bash -c under set -euo pipefail, so a bad
extraction dies loudly instead of testing a phantom function.
"""

import hashlib
import json
import subprocess
from pathlib import Path

WRAPPER = Path(__file__).resolve().parent.parent / "wrapper-common.sh"

GOOD = b"sephemeris bytes: made-up fixture data, not any person's chart data\n"
BAD = b"corrupt fixture bytes, also made-up\n"
GOOD_SHA = hashlib.sha256(GOOD).hexdigest()
NO_SUCH_URL = "file:///nonexistent-mazalot-test"


def _extract_ephe_get() -> str:
    lines = WRAPPER.read_text().splitlines(keepends=True)
    out, on = [], False
    for line in lines:
        if line.startswith("ephe_get() {"):
            on = True
        if on:
            out.append(line)
            if line.rstrip("\n") == "}":
                break
    src = "".join(out)
    assert src.startswith("ephe_get() {") and "exit 1" in src, (
        "ephe_get() not extracted intact from wrapper-common.sh"
    )
    return src


def _run_ephe_get(tmp_path: Path, target: str, sha: str, url: str) -> subprocess.CompletedProcess:
    script = (
        "set -euo pipefail\n"
        f'ephe={json.dumps(str(tmp_path))}\n'
        'mkdir -p "$ephe"\n'
        + _extract_ephe_get()
        + f'ephe_get {json.dumps(target)} {json.dumps(sha)} {json.dumps(url)}\n'
        + 'echo RC_OK\n'
    )
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True)


def test_fresh_fetch_verifies_and_installs(tmp_path):
    src = tmp_path / "good-src"
    src.write_bytes(GOOD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, src.as_uri())
    assert result.returncode == 0
    assert result.stdout == "RC_OK\n"
    assert result.stderr == ""
    assert (tmp_path / "sepl_18.se1").read_bytes() == GOOD
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_existing_good_file_is_reused_without_fetch(tmp_path):
    (tmp_path / "sepl_18.se1").write_bytes(GOOD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, NO_SUCH_URL)
    assert result.returncode == 0
    assert result.stdout == "RC_OK\n"
    assert result.stderr == ""
    assert (tmp_path / "sepl_18.se1").read_bytes() == GOOD
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_corrupt_cache_is_refetched(tmp_path):
    src = tmp_path / "good-src"
    src.write_bytes(GOOD)
    (tmp_path / "sepl_18.se1").write_bytes(BAD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, src.as_uri())
    assert result.returncode == 0
    assert result.stderr == ""
    assert (tmp_path / "sepl_18.se1").read_bytes() == GOOD
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_wrong_bytes_url_fails_and_cleans_up(tmp_path):
    src = tmp_path / "bad-src"
    src.write_bytes(BAD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, src.as_uri())
    assert result.returncode == 1
    assert "ephe: FAILED" in result.stderr
    assert not (tmp_path / "sepl_18.se1").exists()
    assert list(tmp_path.glob("*.tmp.*")) == []


def test_failed_refetch_leaves_cache_untouched(tmp_path):
    (tmp_path / "sepl_18.se1").write_bytes(BAD)
    result = _run_ephe_get(tmp_path, "sepl_18.se1", GOOD_SHA, NO_SUCH_URL)
    assert result.returncode == 1
    assert "ephe: FAILED" in result.stderr
    assert (tmp_path / "sepl_18.se1").read_bytes() == BAD
    assert list(tmp_path.glob("*.tmp.*")) == []
