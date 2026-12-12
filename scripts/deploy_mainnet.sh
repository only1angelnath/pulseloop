#!/usr/bin/env bash
# PulseLoop mainnet deploy helper. One package per run, with a check before and after.
# Nothing is sent unless you type the confirmation. Needs gnokey and the deployer key in your keybase.
#
#   ./scripts/deploy_mainnet.sh check        balance, module paths, local tests, ring status (sends nothing)
#   ./scripts/deploy_mainnet.sh ring         deploy ring/v1       (first: everything imports it)
#   ./scripts/deploy_mainnet.sh guestbook    deploy guestbook/v1  (joins the ring in init)
#   ./scripts/deploy_mainnet.sh pulse        deploy pulse/v2
#   ./scripts/deploy_mainnet.sh alpha        deploy demo/v1/alpha (joins the ring in init)
#   ./scripts/deploy_mainnet.sh beta         deploy demo/v1/beta
#   ./scripts/deploy_mainnet.sh status NAME  show the on-chain status of one package
#
# Overrides: KEY=name GAS_FEE=25000ugnot GAS_WANTED=25000000 MAX_DEPOSIT=3000000ugnot
set -euo pipefail

ADDR="g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t"
KEY="${KEY:-pulseloop}"
REMOTE="https://rpc.gno.land:443"
CHAIN="gnoland-1"
NS="gno.land/r/${ADDR}/pulseloop"
REALM_DIR="${HOME}/pulseloop/realm"
GAS_FEE="${GAS_FEE:-25000ugnot}"
GAS_WANTED="${GAS_WANTED:-25000000}"
MAX_DEPOSIT="${MAX_DEPOSIT:-3000000ugnot}"

# name -> "path suffix|directory under realm/"
spec() {
  case "$1" in
    ring)      echo "ring/v1|ring" ;;
    guestbook) echo "guestbook/v1|guestbook" ;;
    pulse)     echo "pulse/v2|pulse_v2" ;;
    alpha)     echo "demo/v1/alpha|demo/v1/alpha" ;;
    beta)      echo "demo/v1/beta|demo/v1/beta" ;;
    *) echo "unknown package: $1" >&2; return 1 ;;
  esac
}

pkg_status() {   # $1 = full package path
  gnokey query vm/qpkgmeta_json -data "$1" -remote "$REMOTE" 2>&1 || true
}

check_module() { # $1 = name; fails unless gnomod.toml has the expected module path
  local s dir path
  s="$(spec "$1")"; path="${NS}/${s%%|*}"; dir="${REALM_DIR}/${s##*|}"
  if ! grep -q "^module = \"${path}\"" "${dir}/gnomod.toml"; then
    echo "FAIL: ${dir}/gnomod.toml module is not ${path}" >&2; return 1
  fi
  echo "ok   module path  ${path}"
}

cmd="${1:-}"

case "$cmd" in
  check)
    echo "== mainnet balance of ${ADDR}"
    gnokey query "bank/balances/${ADDR}" -remote "$REMOTE" || true
    echo "== old path check"
    if grep -rn "gno.land/r/pulseloop/" "$REALM_DIR" ; then echo "FAIL: old paths found" >&2; exit 1; fi
    echo "ok   no old paths"
    echo "== module paths"
    for n in ring guestbook pulse alpha beta; do check_module "$n"; done
    echo "== local tests (needs the gno binary)"
    if command -v gno >/dev/null 2>&1; then
      for d in ring pulse_v2 guestbook demo/v1/alpha demo/v1/beta; do
        (cd "${REALM_DIR}/${d}" && gno test . >/dev/null 2>&1 && echo "ok   gno test ${d}") || echo "NOTE gno test ${d}: failed or has no tests, run it by hand"
      done
    else
      echo "NOTE gno not installed; skipped"
    fi
    echo "== ring status on mainnet"
    pkg_status "${NS}/ring/v1"
    ;;

  status)
    s="$(spec "${2:?usage: status NAME}")"
    pkg_status "${NS}/${s%%|*}"
    ;;

  ring|guestbook|pulse|alpha|beta)
    s="$(spec "$cmd")"; suffix="${s%%|*}"; dir="${REALM_DIR}/${s##*|}"; path="${NS}/${suffix}"
    check_module "$cmd"
    echo "== balance"
    gnokey query "bank/balances/${ADDR}" -remote "$REMOTE" || true
    if [ "$cmd" != "ring" ]; then
      echo "== ring must be live first (its status):"
      pkg_status "${NS}/ring/v1"
    fi
    echo "== this package now:"
    pkg_status "$path"
    echo
    echo "About to deploy ${path} to ${CHAIN} (real GNOT, cannot be changed or deleted)."
    echo "gas-fee ${GAS_FEE}, gas-wanted ${GAS_WANTED}, max-deposit ${MAX_DEPOSIT}, key ${KEY}"
    read -r -p "Type DEPLOY ${cmd} to continue: " answer
    [ "$answer" = "DEPLOY ${cmd}" ] || { echo "Cancelled."; exit 1; }
    gnokey maketx addpkg \
      -pkgpath "$path" -pkgdir "$dir" \
      -gas-fee "$GAS_FEE" -gas-wanted "$GAS_WANTED" -max-deposit "$MAX_DEPOSIT" \
      -broadcast -chainid "$CHAIN" -remote "$REMOTE" "$KEY"
    echo "== status after:"
    pkg_status "$path"
    ;;

  *)
    sed -n '2,15p' "$0"; exit 1 ;;
esac
