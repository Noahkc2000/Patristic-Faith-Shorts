#!/usr/bin/env bash
# Kept for old instructions: same as  /render-pc schenectady  (or  bash tools/x3d_render_pc.sh schenectady).
exec bash "$(dirname "$0")/../../tools/x3d_render_pc.sh" schenectady "$@"
