#!/usr/bin/env bash
# RENDER + AUTO-QA in one job (owner 2026-12-10: "check and fix mistakes along the way").
# Usage: bash tools/render_qa.sh <Composition> <out.mp4> [any remotion render args, e.g. --frames=120-260 --concurrency=4]
# Renders, then runs tools/qa_all.py on the result (QUICK for --frames segments / clips < 12 s, FULL otherwise).
# Use it for every render — above all background renders, so the QA result lands with the completion notice.
# Exit code: the render's if it failed, else qa_all's (1 = something to fix).
set -uo pipefail
COMP="${1:?composition}"; OUT="${2:?out.mp4}"; shift 2
cd "$(dirname "$0")/.."
# `python3` is a dead shortcut on the owner's PC: use whichever of the two really runs
if python3 -c "" 2>/dev/null; then PY=python3; else PY=python; fi
# Dead render copies of stopped runs fill the disk (owner 2026-12-26): clear them before this render makes its own.
# Prints a line only when it removed one; never stops the render.
$PY tools/clean_bundles.py --quiet || true
npx remotion render "$COMP" "$OUT" "$@"
rc=$?
if [ $rc -ne 0 ]; then echo "RENDER FAILED (exit $rc) — no QA run"; exit $rc; fi
QUICK=""
case " $* " in *" --frames"*) QUICK="--quick";; esac
echo; echo "================ AUTO-QA ================"
$PY tools/qa_all.py "$OUT" $QUICK
