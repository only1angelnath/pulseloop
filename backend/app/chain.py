"""Read-only access to a Gno chain over its RPC (ABCI queries)."""
import base64
import json
import re

import httpx


class ChainError(Exception):
    """The chain could not be reached, or it refused the query."""


class ChainClient:
    def __init__(self, rpc_url: str, client: httpx.AsyncClient):
        self.rpc_url = rpc_url
        self.client = client

    async def _query(self, path: str, data: str) -> str:
        params = {"path": f'"{path}"', "data": "0x" + data.encode().hex()}
        try:
            resp = await self.client.get(f"{self.rpc_url}/abci_query", params=params)
            resp.raise_for_status()
            body = resp.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise ChainError(f"chain unreachable: {exc}") from exc

        response = (body.get("result") or {}).get("response") or {}
        error = (response.get("ResponseBase") or {}).get("Error")
        if error:
            raise ChainError(f"query failed: {response['ResponseBase'].get('Log', '')[:200]}")
        value = (response.get("ResponseBase") or {}).get("Data") or response.get("Value") or ""
        try:
            return base64.b64decode(value).decode("utf-8")
        except (ValueError, UnicodeDecodeError) as exc:
            raise ChainError("chain returned an unreadable answer") from exc

    async def latest_height(self) -> int:
        try:
            resp = await self.client.get(f"{self.rpc_url}/status")
            resp.raise_for_status()
            return int(resp.json()["result"]["sync_info"]["latest_block_height"])
        except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
            raise ChainError(f"could not read the latest block height: {exc}") from exc

    async def qeval(self, expression: str) -> str:
        """Evaluate `pkgpath.Func(args)`; returns the raw answer text."""
        return await self._query("vm/qeval", expression)

    async def qrender(self, realm_path: str, render_path: str = "") -> str:
        return await self._query("vm/qrender", f"{realm_path}:{render_path}")

    async def package_status(self, pkg_path: str) -> str:
        """Returns "live", "inert" or "absent"."""
        raw = await self._query("vm/qpkgmeta_json", pkg_path)
        try:
            return str(json.loads(raw).get("status", "absent"))
        except ValueError as exc:
            raise ChainError("unreadable package status") from exc


_STRING_ANSWER = re.compile(r'^\((".*")\s+string\)$', re.S)
_BOOL_ANSWER = re.compile(r"^\((true|false)\s+bool\)$")
_INT_ANSWER = re.compile(r"^\((-?\d+)\s+int\)$")


def parse_string(answer: str) -> str:
    match = _STRING_ANSWER.match(answer.strip())
    if not match:
        raise ChainError(f"expected a string answer, got {answer[:80]!r}")
    try:
        return json.loads(match.group(1))
    except ValueError as exc:
        raise ChainError("could not read the string answer") from exc


def parse_bool(answer: str) -> bool:
    match = _BOOL_ANSWER.match(answer.strip())
    if not match:
        raise ChainError(f"expected a bool answer, got {answer[:80]!r}")
    return match.group(1) == "true"


def parse_int(answer: str) -> int:
    match = _INT_ANSWER.match(answer.strip())
    if not match:
        raise ChainError(f"expected an int answer, got {answer[:80]!r}")
    return int(match.group(1))
