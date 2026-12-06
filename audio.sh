#!/usr/bin/env bash
# Decrypts secrets.enc.env with your age key (via sops) and generates audio for the given pages
# (default: every lesson-*.html). Existing clips are skipped, so this is cheap to re-run.
set -euo pipefail
cd "$(dirname "$0")"
sops exec-env secrets.enc.env "python3 generate_audio.py $*"
