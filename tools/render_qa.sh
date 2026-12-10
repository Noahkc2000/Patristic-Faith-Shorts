#!/usr/bin/env bash
# RENDER + AUTO-QA in one job (owner 2026-12-10: "check and fix mistakes along the way").
# Usage: bash tools/render_qa.sh <Composition> <out.mp4> [any remotion render args, e.g. --frames=120-260 --concurrency=4]
# Renders, then runs tools/qa_all.py on the result (QUICK for --frames segments / clips < 12 s, FULL otherwise).
# Use it for every render — above all background renders, so the QA result lands with the completion notice.
# Exit code: the render's if it failed, else qa_all's (1 = something to fix).
set -uo pipefail
COMP="${1:?composition}"; OUT="${2:?out.mp4}"; shift 2
cd "$(dirname "$0")/.."
npx remotion render "$COMP" "$OUT" "$@"
rc=$?
if [ $rc -ne 0 ]; then echo "RENDER FAILED (exit $rc) — no QA run"; exit $rc; fi
QUICK=""
case " $* " in *" --frames"*) QUICK="--quick";; esac
echo; echo "================ AUTO-QA ================"
python3 tools/qa_all.py "$OUT" $QUICK
