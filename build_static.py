#!/usr/bin/env python3
"""Build a self-contained static site in ./dist for GitHub Pages deployment."""
from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_ROOT = ROOT / "NCRE三级Linux-56天备考资料"
WEB_ROOT = DATA_ROOT / "web"
DIST_ROOT = ROOT / "dist"
DAY_PATTERN = re.compile(r"Day(?P<number>\d{2})-(?P<title>.+)")


def build() -> None:
    if DIST_ROOT.exists():
        shutil.rmtree(DIST_ROOT)
    (DIST_ROOT / "assets").mkdir(parents=True, exist_ok=True)
    (DIST_ROOT / "data").mkdir(parents=True, exist_ok=True)

    # 1. Copy web assets and rewrite /assets/ -> ./assets/ in index.html for GitHub Pages subpath safety
    index_html = (WEB_ROOT / "index.html").read_text(encoding="utf-8")
    index_html = index_html.replace('href="/assets/', 'href="./assets/').replace('src="/assets/', 'src="./assets/')
    (DIST_ROOT / "index.html").write_text(index_html, encoding="utf-8")
    # Add .nojekyll so GitHub Pages serves everything cleanly
    (DIST_ROOT / ".nojekyll").write_text("", encoding="utf-8")

    for asset in (
        "styles.css",
        "icons.js",
        "daily-rules.js",
        "daily-companion.js",
        "growth.js",
        "beginner-track.js",
        "linux-lab.js",
        "incidents.js",
        "shell-workshop.js",
        "syscall-viz.js",
        "toolbox.js",
        "interactive-tools.js",
        "app.js",
    ):
        shutil.copy2(WEB_ROOT / asset, DIST_ROOT / "assets" / asset)

    # 2. Bundle all 56 days, references, and question bank into data/bundle.json
    days_list = []
    day_details: dict[str, dict[str, object]] = {}
    for path in sorted(DATA_ROOT.glob("Day??-*")):
        match = DAY_PATTERN.fullmatch(path.name)
        if not path.is_dir() or not match:
            continue
        num = int(match.group("number"))
        title = match.group("title")
        meta = {"number": num, "title": title, "directory": path.name}
        days_list.append(meta)
        day_details[str(num)] = {
            **meta,
            "lesson": (path / "今日学习.md").read_text(encoding="utf-8"),
            "exercises": (path / "练习.md").read_text(encoding="utf-8"),
            "answers": (path / "参考答案.md").read_text(encoding="utf-8"),
        }

    days_list.sort(key=lambda item: int(item["number"]))
    question_bank = json.loads((WEB_ROOT / "question-bank.json").read_text(encoding="utf-8"))
    references = {
        "commands": (DATA_ROOT / "_公共资料" / "命令速查.md").read_text(encoding="utf-8"),
        "syscalls": (DATA_ROOT / "_公共资料" / "系统调用速查.md").read_text(encoding="utf-8"),
    }

    bundle = {
        "days": days_list,
        "dayDetails": day_details,
        "questions": question_bank["questions"],
        "references": references,
    }
    (DIST_ROOT / "data" / "bundle.json").write_text(
        json.dumps(bundle, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Static build complete: {len(days_list)} days, {len(bundle['questions'])} questions -> {DIST_ROOT}")


if __name__ == "__main__":
    build()
