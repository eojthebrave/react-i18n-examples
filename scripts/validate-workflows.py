#!/usr/bin/env python3
"""Parses every workflow file and checks the few things that can be checked
offline: valid YAML, a trigger, jobs, and that local "uses:" targets exist.
This is NOT a substitute for running them on GitHub.
Needs PyYAML.  Run from the repo root: python3 scripts/validate-workflows.py
"""
import pathlib
import sys

import yaml

root = pathlib.Path(__file__).resolve().parent.parent
bad = 0
for path in sorted((root / ".github" / "workflows").glob("*.yml")):
    doc = yaml.safe_load(path.read_text())
    # PyYAML reads the key "on" as the boolean True (YAML 1.1).
    trigger = doc.get("on", doc.get(True))
    problems = []
    if not trigger:
        problems.append("no trigger")
    if not doc.get("jobs"):
        problems.append("no jobs")
    for name, job in (doc.get("jobs") or {}).items():
        uses = job.get("uses", "")
        if uses.startswith("./") and not (root / uses).is_file():
            problems.append(f"job {name}: {uses} does not exist")
        if not uses and not job.get("steps"):
            problems.append(f"job {name}: no steps")
    if "NOT YET RUN ON GITHUB" not in path.read_text().splitlines()[0]:
        problems.append("first line does not say it has not been run on GitHub")
    bad += len(problems)
    print(f"{'FAIL' if problems else 'ok  '} {path.relative_to(root)}  jobs: {', '.join(doc.get('jobs') or {})}"
          + "".join(f"\n       {p}" for p in problems))
sys.exit(1 if bad else 0)
