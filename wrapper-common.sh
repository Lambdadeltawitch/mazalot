# Setup shared by the mazalot wrappers (transits, mcp-server): fetch the ephemeris files
# and build the Python environment, repairing either when a piece goes missing. Sourced,
# never run: a wrapper sets here, venv, ephe, uv and box first, then sources this file.
# Every ephemeris file is verified by sha256, cached or fresh: an existing file is
# verified; a failed verification or missing file is fetched once more and verified;
# any failure after that deletes the bad bytes, prints why and exits 1 (this file is
# sourced under the caller's set -euo pipefail — nothing dies silently). Each pin must
# match the bytes its URL serves (cross-check against the GitHub blob sha); if upstream
# re-exports a file, update the pin — a mismatch is a stale pin.
ephe_url="https://raw.githubusercontent.com/aloistr/swisseph/master/ephe"
# ephe_get <name> <sha> <url>: verify-or-refetch once; silent on success.
ephe_get() {
  if [ -s "$ephe/$1" ] && echo "$2  $ephe/$1" | sha256sum -c - >/dev/null 2>&1; then
    return 0
  fi
  rm -f "$ephe/$1"
  if curl -fsSL -o "$ephe/$1" "$3" && echo "$2  $ephe/$1" | sha256sum -c - >/dev/null 2>&1; then
    return 0
  fi
  rm -f "$ephe/$1"
  echo "ephe: FAILED $1 (sha256 mismatch or fetch failed; if upstream re-exported the file, update the pinned hash)" >&2
  exit 1
}
mkdir -p "$ephe"
ephe_get sepl_18.se1  9f057b316b1890a7f9340d0bf92db96edbab4939dbcc54762b62f6a70a059eb0 "$ephe_url/sepl_18.se1"
ephe_get semo_18.se1  1ca07bd67c24374d77226180c20a4f9996cba013697894810518e7eb582ca4f7 "$ephe_url/semo_18.se1"
ephe_get seas_18.se1  911a60ed2d706049dab426c03ebc58978fbef20ffd22f9ad957daa2a721e7d89 "$ephe_url/seas_18.se1"
ephe_get sefstars.txt a9e3fbc1ac121f36458e2829848b41913d5d13b90c2b8c905bfb3811cea55599 "$ephe_url/sefstars.txt"
# Asteroid 1181 (Lilith) — natal needs it (engine.POINTS); aloistr's GitHub does not
# carry the ast1 tree, ephe.scryr.io does.
mkdir -p "$ephe/ast1"
ephe_get ast1/se01181s.se1 cbc77938627e92358320f4fb3cd260f9d08585e41a559ce490a6f9d10f034dd6 "https://ephe.scryr.io/ephe/ast1/se01181s.se1"

# The setup sessions read no input — and a distrobox session would otherwise drain the
# caller's stdin, which mcp-server's client is speaking protocol on. Never leave one
# inheriting a pipe. Their stdout goes to stderr too: ./mcp-server's client reads the
# protocol on stdout.
if ! box "$venv/bin/python" -c 'import swisseph' >/dev/null 2>&1 </dev/null; then
  echo "Setting up Swiss Ephemeris in the tools box (about a minute, first run only)..." >&2
  [ -x "$venv/bin/python" ] || "$uv" venv --quiet --python 3.13 "$venv" </dev/null >&2
  box "$uv" pip install --quiet --python "$venv/bin/python" pyswisseph </dev/null >&2
fi
