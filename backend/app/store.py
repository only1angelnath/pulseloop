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
                CREATE TABLE IF NOT EXISTS tg_tokens(token TEXT PRIMARY KEY, address TEXT NOT NULL, expires INTEGER NOT NULL);
                CREATE TABLE IF NOT EXISTS tg_links(
                    chat_id INTEGER NOT NULL, address TEXT NOT NULL, last_checked TEXT, PRIMARY KEY(chat_id, address));
                CREATE TABLE IF NOT EXISTS tg_state(key TEXT PRIMARY KEY, value TEXT NOT NULL);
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

    # ---- Telegram reminders. A token is short lived and works once; a link ties a chat to an address.
    def tg_add_token(self, token: str, address: str, expires: int) -> None:
        with self.lock, self.db:
            self.db.execute("INSERT INTO tg_tokens(token, address, expires) VALUES(?,?,?)", (token, address, expires))

    def tg_purge_tokens(self, now: float) -> None:
        with self.lock, self.db:
            self.db.execute("DELETE FROM tg_tokens WHERE expires<=?", (int(now),))

    def tg_pending(self, address: str, now: float) -> int:
        with self.lock:
            return self.db.execute(
                "SELECT COUNT(*) FROM tg_tokens WHERE address=? AND expires>?", (address, int(now))).fetchone()[0]

    def tg_pending_total(self, now: float) -> int:
        with self.lock:
            return self.db.execute("SELECT COUNT(*) FROM tg_tokens WHERE expires>?", (int(now),)).fetchone()[0]

    def tg_take_token(self, token: str, now: float) -> str | None:
        """The address for a live token; the token is deleted, so it works once."""
        with self.lock, self.db:
            row = self.db.execute("SELECT address FROM tg_tokens WHERE token=? AND expires>?", (token, int(now))).fetchone()
            self.db.execute("DELETE FROM tg_tokens WHERE token=?", (token,))
        return row[0] if row else None

    def tg_add_link(self, chat_id: int, address: str) -> None:
        with self.lock, self.db:
            self.db.execute("INSERT OR IGNORE INTO tg_links(chat_id, address) VALUES(?,?)", (chat_id, address))

    def tg_has_link(self, chat_id: int, address: str) -> bool:
        with self.lock:
            return self.db.execute(
                "SELECT 1 FROM tg_links WHERE chat_id=? AND address=?", (chat_id, address)).fetchone() is not None

    def tg_chat_links(self, chat_id: int) -> int:
        with self.lock:
            return self.db.execute("SELECT COUNT(*) FROM tg_links WHERE chat_id=?", (chat_id,)).fetchone()[0]

    def tg_address_chats(self, address: str) -> int:
        with self.lock:
            return self.db.execute("SELECT COUNT(*) FROM tg_links WHERE address=?", (address,)).fetchone()[0]

    def tg_links(self) -> list[tuple[int, str, str | None]]:
        """(chat id, address, day last looked at) for every link."""
        with self.lock:
            return self.db.execute("SELECT chat_id, address, last_checked FROM tg_links ORDER BY chat_id, address").fetchall()

    def tg_mark_checked(self, chat_id: int, address: str, day: str) -> None:
        with self.lock, self.db:
            self.db.execute("UPDATE tg_links SET last_checked=? WHERE chat_id=? AND address=?", (day, chat_id, address))

    def tg_remove_chat(self, chat_id: int) -> int:
        """Deletes every link of a chat. Returns how many there were."""
        with self.lock, self.db:
            return self.db.execute("DELETE FROM tg_links WHERE chat_id=?", (chat_id,)).rowcount

    def tg_get_offset(self) -> int | None:
        with self.lock:
            row = self.db.execute("SELECT value FROM tg_state WHERE key='offset'").fetchone()
        return int(row[0]) if row else None

    def tg_set_offset(self, offset: int) -> None:
        with self.lock, self.db:
            self.db.execute("INSERT OR REPLACE INTO tg_state(key, value) VALUES('offset', ?)", (str(offset),))
