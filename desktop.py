import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import webview

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:3001"
server = None


def page_is_up():
    try:
        with urllib.request.urlopen(URL, timeout=1.5) as response:
            response.read(64)
        return True
    except (urllib.error.URLError, TimeoutError, OSError):
        return False


def start_server():
    command = ["npm.cmd", "run", "dev"] if sys.platform == "win32" else ["npm", "run", "dev"]
    return subprocess.Popen(command, cwd=ROOT)


def stop_server():
    if server is None or server.poll() is not None:
        return
    if sys.platform == "win32":
        subprocess.run(
            ["taskkill", "/pid", str(server.pid), "/t", "/f"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return
    server.terminate()


def main():
    global server
    if not page_is_up():
        server = start_server()
        for _ in range(180):
            if page_is_up():
                break
            if server.poll() is not None:
                sys.exit("页面服务启动失败")
            time.sleep(0.5)
        else:
            stop_server()
            sys.exit("页面没有在 3001 端口起来")
    webview.create_window("莳记", URL, width=480, height=920, min_size=(390, 700))
    try:
        webview.start()
    finally:
        stop_server()


if __name__ == "__main__":
    main()
