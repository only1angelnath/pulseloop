# PulseLoop backend

Read-only API over the PulseLoop ring. Contract: `docs/api.md`.

## Run

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python3 -m pytest -q
python3 -m uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/v1/members

The server also collects calls to every member from the chain's indexer every 5 minutes and keeps
them in `pulseloop.db` (ignored by git). To see what it finds without starting the server:

```bash
python3 -m app.collect
python3 -m app.collect --path gno.land/r/<address>/<name>
```

## Endpoints

`/v1/members`, `/v1/member`, `/v1/status`, `/v1/badge.svg`, `/healthz`.
`activity` and `retention` are `null` for a member until its first scan finishes.

## Layout

| File | Job |
|---|---|
| `app/chain.py` | Queries the chain's RPC |
| `app/ring.py` | Reads the ring, validates paths |
| `app/indexer.py` | Reads calls from the indexer; checks every message itself |
| `app/store.py` | SQLite store |
| `app/collector.py`, `app/collect.py` | Keeps the store up to date; command line |
| `app/stats.py` | Activity, retention and badge |
| `app/main.py` | The API |
| `tests/` | Tests with a fake chain and a fake indexer |
