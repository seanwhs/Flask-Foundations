#!/usr/bin/env python3
"""Emit installed-package metadata as JSON for gen-notices.mjs (MIT License)."""
import json
import sys
import importlib.metadata as m

WANTED = ["flask", "werkzeug", "jinja2", "click", "itsdangerous", "blinker", "pytest", "markupsafe"]
out = {}
for name in WANTED:
    try:
        meta = m.metadata(name)
        home = ""
        for header, value in meta.items():
            if header.lower() == "home-page":
                home = value
                break
        license_line = (meta.get("License") or "see upstream").splitlines()[0]
        out[name] = {
            "version": m.version(name),
            "license": license_line,
            "upstream": home or f"https://pypi.org/project/{name}/",
        }
    except Exception:
        pass
print(json.dumps(out))
