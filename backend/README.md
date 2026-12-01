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

## Built

`/v1/members`, `/v1/member`, `/v1/status`, `/healthz`. Member activity and retention are `null` until
a data source is chosen.

## Layout

| File | Job |
|---|---|
| `app/chain.py` | Queries the chain's RPC |
| `app/ring.py` | Reads the ring, validates paths |
| `app/main.py` | The API |
| `tests/` | Tests with a fake chain |
