#!/usr/bin/env bash
# Download the NSL-KDD train+test files for ProtectionCore ML training.
# Re-run safely; existing files are overwritten.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="$REPO_ROOT/data/nsl_kdd"
mkdir -p "$TARGET"

BASE='https://raw.githubusercontent.com/HoaNP/NSL-KDD-DataSet/master'
echo "[NSL-KDD] downloading to $TARGET"
curl -fsSL -o "$TARGET/KDDTrain+.txt" "$BASE/KDDTrain%2B.txt"
curl -fsSL -o "$TARGET/KDDTest+.txt"  "$BASE/KDDTest%2B.txt"

ls -lh "$TARGET"
echo "[NSL-KDD] done. Train the model with: python scripts/train_protection_model.py"
