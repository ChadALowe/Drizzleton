#!/bin/sh
# Redraws all the art, then writes it into scene/ and game/.
set -e
cd "$(dirname "$0")/art"
python3 build_scene.py
python3 page.py
python3 dark.py
python3 build_game.py
