#!/usr/bin/env bash
# Downloads Rhubarb Lip Sync 1.13.0 (MIT licence) into tools/bin/rhubarb (not committed).
set -e
[ -x tools/bin/rhubarb/rhubarb ] && exit 0
mkdir -p tools/bin && cd tools/bin
curl -sSL -o rhubarb.zip https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.13.0/Rhubarb-Lip-Sync-1.13.0-Linux.zip
unzip -q -o rhubarb.zip && mv Rhubarb-Lip-Sync-1.13.0-Linux rhubarb && rm rhubarb.zip && chmod +x rhubarb/rhubarb
