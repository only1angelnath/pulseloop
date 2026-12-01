"""SQLite store for calls collected from the indexer."""
import sqlite3
import threading
from datetime import datetime, timezone

from .indexer import Call


class Store:
    def __init__(self, path: str):
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.lock = threading.Lock()
        with self.lock, self.db:
            self.db.executescript("""
                CREATE TABLE IF NOT EXISTS calls(
                    path TEXT, hash TEXT, idx INTEGER, height INTEGER, caller TEXT, func TEXT,
                    PRIMARY KEY(path, hash, idx));
                CREATE TABLE IF NOT EXISTS scanned(path TEXT PRIMARY KEY, height INTEGER);
                CREATE TABLE IF NOT EXISTS blocks(height INTEGER PRIMARY KEY, time TEXT);
            """)

    def scanned_height(self, path: str) -> int | None:
        with self.lock:
            row = self.db.execute("SELECT height FROM scanned WHERE path=?", (path,)).fetchone()
        return row[0] if row else None

    def heights_without_time(self, heights: set[int]) -> list[int]:
        with self.lock:
            known = {r[0] for r in self.db.execute("SELECT height FROM blocks")}
        return sorted(heights - known)

    def save(self, path: str, calls: list[Call], times: dict[int, datetime], scanned_to: int) -> None:
        """Stores everything in one transaction, so a failure leaves nothing half saved."""
        with self.lock, self.db:
            self.db.executemany(
                "INSERT OR IGNORE INTO blocks(height, time) VALUES(?,?)",
                [(h, t.isoformat()) for h, t in times.items()])
            self.db.executemany(
                "INSERT OR IGNORE INTO calls(path, hash, idx, height, caller, func) VALUES(?,?,?,?,?,?)",
                [(path, c.hash, c.index, c.height, c.caller, c.func) for c in calls])
            self.db.execute("INSERT OR REPLACE INTO scanned(path, height) VALUES(?,?)", (path, scanned_to))

    def calls(self, path: str) -> list[tuple[str, datetime]]:
        """(caller, time) for every stored call to path."""
        with self.lock:
            rows = self.db.execute(
                "SELECT c.caller, b.time FROM calls c JOIN blocks b ON b.height=c.height WHERE c.path=?",
                (path,)).fetchall()
        return [(caller, datetime.fromisoformat(t).astimezone(timezone.utc)) for caller, t in rows]
