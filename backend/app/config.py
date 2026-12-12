"""Settings, read from environment variables (and an optional .env file)."""
import os
from dataclasses import dataclass, field
from pathlib import Path


def _load_env_file() -> None:
    path = Path(__file__).resolve().parent.parent / ".env"
    if not path.is_file():
        return
    for line in path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())


@dataclass(frozen=True)
class Settings:
    rpc_url: str
    web_url: str
    ring_path: str
    cors_origins: list[str]
    cache_seconds: float
    indexer_url: str
    db_path: str
    collect_seconds: float
    collect_enabled: bool
    counted_since: str
    network: str
    team_addresses: frozenset[str] = frozenset()
    project_realms: tuple[str, ...] = ()
    pulse_path: str = ""
    pulse_cache_seconds: float = 60.0
    telegram_token: str = field(default="", repr=False)  # never printed
    telegram_bot: str = "pulseloop_tgbot"
    site_url: str = "https://pulseloop-lit.vercel.app"
    reminder_hour_utc: int = 8  # 09:00 in Lagos
    guestbook_path: str = ""  # the guestbook realm, read for /v1/guestbook
    stale_seconds: float = 0.0  # how long an expired answer may still be served while it refreshes
    warm_seconds: float = 0.0  # how often the background refresh runs (0 = off)

    def project_paths(self) -> list[str]:
        """The ring first, then our other realms, each once."""
        paths = [self.ring_path]
        for p in ([self.pulse_path] if self.pulse_path else []) + list(self.project_realms):
            if p not in paths:
                paths.append(p)
        return paths


def _csv(name: str) -> list[str]:
    return [v.strip() for v in os.environ.get(name, "").split(",") if v.strip()]


DEFAULT_RING_PATH = "gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1"


def _guestbook_path() -> str:
    """GUESTBOOK_PATH, or the guestbook next to the ring (.../ring/v1 -> .../guestbook/v1)."""
    explicit = os.environ.get("GUESTBOOK_PATH", "").strip()
    if explicit:
        return explicit
    ring = os.environ.get("RING_PATH", DEFAULT_RING_PATH)
    return ring.removesuffix("/ring/v1") + "/guestbook/v1" if ring.endswith("/ring/v1") else ""


def load_settings() -> Settings:
    _load_env_file()
    return Settings(
        rpc_url=os.environ.get("RPC_URL", "https://rpc.onyx.testnets.gno.land:443").rstrip("/"),
        web_url=os.environ.get("WEB_URL", "https://onyx.testnets.gno.land").rstrip("/"),
        ring_path=os.environ.get(
            "RING_PATH",
            DEFAULT_RING_PATH,
        ),
        cors_origins=[o.strip() for o in os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()],
        cache_seconds=float(os.environ.get("CACHE_SECONDS", "15")),
        indexer_url=os.environ.get("INDEXER_URL", "https://indexer.onyx.testnets.gno.land/graphql/query"),
        db_path=os.environ.get("DB_PATH", str(Path(__file__).resolve().parent.parent / "pulseloop.db")),
        collect_seconds=float(os.environ.get("COLLECT_SECONDS", "300")),
        collect_enabled=os.environ.get("COLLECT", "1") == "1",
        counted_since=os.environ.get("COUNTED_SINCE", "2026-12-01T00:00:00Z"),
        network=os.environ.get("NETWORK", "onyx-1"),
        team_addresses=frozenset(_csv("TEAM_ADDRESSES")),
        project_realms=tuple(_csv("PROJECT_REALMS")),
        pulse_path=os.environ.get("PULSE_PATH", "").strip(),
        pulse_cache_seconds=float(os.environ.get("PULSE_CACHE_SECONDS", "60")),
        telegram_token=os.environ.get("TELEGRAM_BOT_TOKEN", "").strip(),
        telegram_bot=os.environ.get("TELEGRAM_BOT_NAME", "pulseloop_tgbot").strip().lstrip("@"),
        site_url=os.environ.get("SITE_URL", "https://pulseloop-lit.vercel.app").strip().rstrip("/"),
        reminder_hour_utc=max(0, min(23, int(os.environ.get("REMINDER_HOUR_UTC", "8")))),
        guestbook_path=_guestbook_path(),
        stale_seconds=max(0.0, float(os.environ.get("STALE_SECONDS", "600"))),
        warm_seconds=max(0.0, float(os.environ.get("WARM_SECONDS", "10"))),
    )
