#!/usr/bin/env bash
# Render the Schenectady shots one after another (draft preset), logging progress. Usage: bash render_queue.sh s01_hook s02_portland …
cd "$(dirname "$0")/../.."
for s in "$@"; do
  echo "=== $s start $(date +%T)"
  python3 blender_engine/render.py projects/schenectady/shots/$s.py ${FORCE:+--force} 2>&1 | grep -E "\[engine\] (frame|done)|Error:|Traceback" | grep -E "done|Error|Traceback|frame [0-9]+ \([0-9]+/[0-9]+\) " | awk 'NR%10==1 || /done|Error|Traceback/'
  echo "=== $s end $(date +%T)"
done
echo "QUEUE DONE"
