#!/usr/bin/env bash
# Draws every shot of the igloo video, one at a time. Safe to stop and start again: finished frames are skipped.
#   bash projects/igloo/run_all.sh            full size ("quick": same size as "fast", half the time)
#   PRESET=peek EVERY=6 bash ...run_all.sh    small movement check, every 6th frame
cd "$(dirname "$0")/../.."; export PYTHONUTF8=1
V=projects/igloo; P="${PRESET:-quick}"; E="${EVERY:-1}"; bad=0
for f in ${SHOTS:-$(cd $V/shots && ls s[0-9][0-9]_*.py | sed 's/\.py$//')}; do
  free=$(df -Pk . | awk 'NR==2{print int($4/1048576)}')
  if [ "$free" -lt 4 ]; then echo "STOPPED: only $free GB free on the disk"; exit 2; fi
  t=$(date +%s); mkdir -p $V/renders
  if python blender_engine/render.py $V/shots/$f.py --preset "$P" --split "$E" --part 1 > "$V/renders/$f.$P.log" 2>&1
  then echo "$(date +%T) $f done in $(( ($(date +%s) - t) / 60 )) min, $free GB free"
  else echo "$(date +%T) $f FAILED, see $V/renders/$f.$P.log"; bad=1; fi
done
exit $bad
