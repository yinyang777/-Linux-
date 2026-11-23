from __future__ import annotations

import argparse
import json
import mimetypes
import re
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent
WEB_ROOT = ROOT / "web"
PROGRESS_FILE = ROOT / "progress.json"
DAY_PATTERN = re.compile(r"Day(?P<number>\d{2})-(?P<title>.+)")
PUBLIC_FILES = {
    "commands": ROOT / "_公共资料" / "命令速查.md",
    "syscalls": ROOT / "_公共资料" / "系统调用速查.md",
}
DOCUMENTS = {
    "sample": ROOT / "_公共资料" / "2026年官方样题及参考答案.pdf",
    "outline": ROOT / "_公共资料" / "2026年考试大纲.pdf",
}


def discover_days() -> list[dict[str, object]]:
    days = []
    for path in sorted(ROOT.glob("Day??-*")):
        match = DAY_PATTERN.fullmatch(path.name)
        if not path.is_dir() or not match:
            continue
        days.append({
            "number": int(match.group("number")),
            "title": match.group("title"),
            "directory": path.name,
        })
    return sorted(days, key=lambda item: int(item["number"]))


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def json_bytes(data: object) -> bytes:
    return json.dumps(data, ensure_ascii=False).encode("utf-8")


class StudyHandler(BaseHTTPRequestHandler):
    server_version = "NCREStudy/1.0"

    def do_GET(self) -> None:
        try:
            self.route_get()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as error:
            self.send_json({"error": f"读取失败：{error}"}, 500)

    def do_POST(self) -> None:
        try:
            path = unquote(urlparse(self.path).path)
            if path == "/api/progress":
                length = int(self.headers.get("Content-Length", "0"))
                if length > 5 * 1024 * 1024:
                    self.send_json({"error": "数据过大"}, 413)
                    return
                raw = self.rfile.read(length)
                data = json.loads(raw.decode("utf-8"))
                if not isinstance(data, dict):
                    self.send_json({"error": "无效的进度数据"}, 400)
                    return
                PROGRESS_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
                self.send_json({"ok": True})
                return
            self.send_json({"error": "不支持的请求路径"}, 404)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as error:
            self.send_json({"error": f"保存失败：{error}"}, 500)

    def route_get(self) -> None:
        path = unquote(urlparse(self.path).path)
        if path == "/api/progress":
            if PROGRESS_FILE.is_file():
                try:
                    self.send_json(json.loads(read_text(PROGRESS_FILE)))
                except Exception:
                    self.send_json({})
            else:
                self.send_json({})
            return
        if path == "/api/days":
            self.send_json({"days": discover_days()})
            return
        day_match = re.fullmatch(r"/api/day/(\d{1,2})", path)
        if day_match:
            self.send_day(int(day_match.group(1)))
            return
        if path == "/api/question-bank":
            self.send_file(WEB_ROOT / "question-bank.json", "application/json; charset=utf-8")
            return
        reference_match = re.fullmatch(r"/api/reference/(commands|syscalls)", path)
        if reference_match:
            name = reference_match.group(1)
            self.send_json({"name": name, "content": read_text(PUBLIC_FILES[name])})
            return
        document_match = re.fullmatch(r"/api/document/(sample|outline)", path)
        if document_match:
            self.send_file(DOCUMENTS[document_match.group(1)], "application/pdf")
            return
        if path == "/":
            self.send_file(WEB_ROOT / "index.html")
            return
        if path.startswith("/assets/"):
            relative = path.removeprefix("/assets/")
            candidate = (WEB_ROOT / relative).resolve()
            if candidate.is_relative_to(WEB_ROOT.resolve()) and candidate.is_file():
                self.send_file(candidate)
                return
        self.send_json({"error": "没有找到请求的内容"}, 404)

    def send_day(self, number: int) -> None:
        day = next((item for item in discover_days() if item["number"] == number), None)
        if day is None:
            self.send_json({"error": "学习日不存在"}, 404)
            return
        directory = ROOT / str(day["directory"])
        files = {}
        for key, filename in (("lesson", "今日学习.md"), ("exercises", "练习.md"), ("answers", "参考答案.md")):
            path = directory / filename
            if not path.is_file():
                self.send_json({"error": f"缺少文件：{day['directory']}/{filename}"}, 404)
                return
            files[key] = read_text(path)
        self.send_json({**day, **files})

    def send_json(self, data: object, status: int = 200) -> None:
        self.send_bytes(json_bytes(data), status, "application/json; charset=utf-8")

    def send_file(self, path: Path, content_type: str | None = None) -> None:
        if not path.is_file():
            self.send_json({"error": f"文件不存在：{path.name}"}, 404)
            return
        guessed_type = content_type or mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        if guessed_type.startswith("text/") or guessed_type in {"application/javascript", "application/json"}:
            guessed_type += "; charset=utf-8"
        self.send_bytes(path.read_bytes(), 200, guessed_type)

    def send_bytes(self, content: bytes, status: int, content_type: str) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, format_string: str, *args: object) -> None:
        print(f"[本地备考程序] {format_string % args}")


def main() -> None:
    parser = argparse.ArgumentParser(description="NCRE 三级 Linux 56 天本地备考程序")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    address = ("127.0.0.1", args.port)
    try:
        server = ThreadingHTTPServer(address, StudyHandler)
    except OSError as error:
        raise SystemExit(f"无法启动：端口 {args.port} 可能被占用。请关闭已有程序后重试。\n{error}")
    url = f"http://127.0.0.1:{args.port}"
    print("=" * 56)
    print("NCRE 三级 Linux 56 天备考程序已启动")
    print(f"请在浏览器访问：{url}")
    print("学习记录仅保存在本机浏览器。关闭此窗口即可停止程序。")
    print("=" * 56)
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n程序已停止。")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
