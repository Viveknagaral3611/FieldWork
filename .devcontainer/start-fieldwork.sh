#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
export PORT=3000
health_url="http://127.0.0.1:$PORT/healthz"
log_file="${TMPDIR:-/tmp}/fieldwork.log"

if curl --fail --silent --max-time 2 "$health_url" >/dev/null; then
  exit 0
fi

nohup npm start >"$log_file" 2>&1 </dev/null &
server_pid=$!
for ((attempt=0; attempt<30; attempt++)); do
  if curl --fail --silent --max-time 2 "$health_url" >/dev/null; then
    exit 0
  fi
  if ! kill -0 "$server_pid" 2>/dev/null; then
    break
  fi
  sleep 1
done

printf 'FieldWork startup did not complete. See %s for details.\n' "$log_file" >&2
exit 1
