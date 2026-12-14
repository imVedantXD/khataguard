#!/usr/bin/env python3
"""
Package a clean KhataGuard deliverable zip (source + built dist/).
Usage:  python3 make_khata_zip.py [PROJECT_ROOT] [VERSION]
Writes: <parent_of_root>/KhataGuard-v<VERSION>.zip
Excludes node_modules, .git, google_drive/, *.db*, media, and nested zips.
"""
import os, sys, zipfile

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
VERSION = sys.argv[2] if len(sys.argv) > 2 else "1.0.0"
OUT = os.path.join(os.path.dirname(os.path.abspath(ROOT)), f"KhataGuard-v{VERSION}.zip")

EXCLUDE_DIRS = {".git", "node_modules", "google_drive"}
EXCLUDE_FILES = {"khataguard-workspace.zip"}
EXCLUDE_EXT = {".db", ".db-wal", ".db-shm", ".mp4", ".pptx", ".log"}

def keep(path: str) -> bool:
    rel = os.path.relpath(path, ROOT)
    parts = rel.split(os.sep)
    if any(p in EXCLUDE_DIRS for p in parts):
        return False
    base = parts[-1]
    if base in EXCLUDE_FILES or base == ".env" or base == ".DS_Store":
        return False
    _, ext = os.path.splitext(base)
    return ext.lower() not in EXCLUDE_EXT

count = 0
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS]
        for fn in filenames:
            full = os.path.join(dirpath, fn)
            if not keep(full):
                continue
            z.write(full, os.path.relpath(full, ROOT))
            count += 1

print(f"WROTE {OUT}  entries={count}  size={os.path.getsize(OUT)/1024/1024:.2f} MB")
