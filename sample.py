"""
Keep-alive health pinger for Clario deployed on Render.

Note on Render Free Tier:
- Render Free web services spin down after 15 minutes with no inbound external HTTP traffic.
- Pinging localhost inside the Render container does NOT prevent spin-down, and once a
  container is spun down, any background thread inside it stops too.
- For best results on the Free tier, run this script from an external machine, cron job,
  or GitHub Actions workflow targeting your public Render URL (`https://<your-app>.onrender.com`),
  or use an external uptime monitor (e.g. UptimeRobot / cron-job.org) pointing to `/api/status`.
  True guaranteed 24/7 uptime without spin-down requires a Render paid plan.
"""

import argparse
import os
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

DEFAULT_INTERVAL_SECONDS = 600  # 10 minutes (under Render's 15-minute idle timeout)
HEALTH_PATH = "/api/status"


def build_health_url(base_url: str) -> str:
    """Return the full health-check URL for the Clario /api/status endpoint."""
    cleaned = base_url.strip().rstrip("/")
    if cleaned.endswith(HEALTH_PATH):
        return cleaned
    return f"{cleaned}{HEALTH_PATH}"


def ping_once(health_url: str, timeout: int = 15) -> bool:
    """Send a single GET request to the deployed server and log the result."""
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    req = urllib.request.Request(
        health_url,
        headers={"User-Agent": "Clario-KeepAlive/1.0"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            print(f"[{timestamp}] OK ({resp.status}) -> {health_url}", flush=True)
            return 200 <= resp.status < 400
    except urllib.error.HTTPError as exc:
        print(f"[{timestamp}] HTTP {exc.code} -> {health_url}", flush=True)
        return False
    except Exception as exc:
        print(f"[{timestamp}] ERROR ({exc}) -> {health_url}", flush=True)
        return False


def run_keep_alive(
    base_url: str,
    interval_seconds: int = DEFAULT_INTERVAL_SECONDS,
    initial_delay: int = 0,
) -> None:
    """Continuously ping the deployed Render URL on a fixed interval."""
    health_url = build_health_url(base_url)
    print(f"Keep-alive started for {health_url} every {interval_seconds}s", flush=True)
    if initial_delay > 0:
        time.sleep(initial_delay)
    while True:
        ping_once(health_url)
        time.sleep(interval_seconds)


def start_keep_alive_thread(
    base_url: str | None = None,
    interval_seconds: int = DEFAULT_INTERVAL_SECONDS,
    initial_delay: int = 60,
) -> threading.Thread | None:
    """Optional daemon thread helper when RENDER_EXTERNAL_URL is set."""
    target = (base_url or os.environ.get("RENDER_EXTERNAL_URL") or "").strip()
    if not target:
        return None

    thread = threading.Thread(
        target=run_keep_alive,
        args=(target, interval_seconds, initial_delay),
        daemon=True,
        name="clario-keep-alive",
    )
    thread.start()
    return thread


def main() -> None:
    parser = argparse.ArgumentParser(description="Ping Clario on Render to keep it warm.")
    parser.add_argument(
        "--url",
        default=os.environ.get("APP_URL") or os.environ.get("RENDER_EXTERNAL_URL", ""),
        help="Your deployed Render app URL, e.g. https://clario.onrender.com",
    )
    parser.add_argument(
        "--interval",
        type=int,
        default=int(os.environ.get("PING_INTERVAL_SECONDS", DEFAULT_INTERVAL_SECONDS)),
        help="Seconds between pings (default: 600)",
    )
    parser.add_argument(
        "--once",
        action="store_true",
        help="Send one health-check ping and exit (useful for cron / GitHub Actions).",
    )
    args = parser.parse_args()

    if not args.url:
        raise SystemExit(
            "Provide your Render URL with --url https://<your-app>.onrender.com "
            "or set the APP_URL environment variable."
        )

    health_url = build_health_url(args.url)
    if args.once:
        ok = ping_once(health_url)
        raise SystemExit(0 if ok else 1)

    run_keep_alive(args.url, args.interval)


if __name__ == "__main__":
    main()
