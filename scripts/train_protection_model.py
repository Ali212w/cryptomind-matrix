#!/usr/bin/env python3
"""
Train an IsolationForest anomaly detector on the NSL-KDD dataset and persist
the artifact for ProtectionCore to load at runtime.

Usage:
    python scripts/train_protection_model.py

Inputs (already on disk):
    data/nsl_kdd/KDDTrain+.txt
    data/nsl_kdd/KDDTest+.txt

Outputs:
    models/protection_model.joblib   # {model, scaler, encoders, feature_names, metrics}
    models/protection_metrics.json   # human-readable metrics summary

Design notes:
- IsolationForest is *unsupervised* — we train on the "normal" subset of
  KDDTrain+ only, treating attacks as anomalies at evaluation time. This is
  the standard NSL-KDD anomaly-detection baseline (vs. supervised multi-class
  classification on labelled attacks).
- Categorical features (protocol_type, service, flag) are LabelEncoded. The
  encoders are persisted so the runtime can transform live feature dicts
  identically. Unknown categorical values at inference time fall back to a
  sentinel index (-1) so we never crash on novel protocols/services.
- We tune `contamination` against the held-out test set's true anomaly ratio
  to keep precision/recall balanced.
"""
from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd
from joblib import dump
from sklearn.ensemble import IsolationForest
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.preprocessing import LabelEncoder, StandardScaler

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data" / "nsl_kdd"
MODELS_DIR = REPO_ROOT / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

# Standard NSL-KDD column names (41 features + 'label' + 'difficulty').
COLUMN_NAMES = [
    "duration", "protocol_type", "service", "flag", "src_bytes", "dst_bytes",
    "land", "wrong_fragment", "urgent", "hot", "num_failed_logins",
    "logged_in", "num_compromised", "root_shell", "su_attempted", "num_root",
    "num_file_creations", "num_shells", "num_access_files",
    "num_outbound_cmds", "is_host_login", "is_guest_login", "count",
    "srv_count", "serror_rate", "srv_serror_rate", "rerror_rate",
    "srv_rerror_rate", "same_srv_rate", "diff_srv_rate", "srv_diff_host_rate",
    "dst_host_count", "dst_host_srv_count", "dst_host_same_srv_rate",
    "dst_host_diff_srv_rate", "dst_host_same_src_port_rate",
    "dst_host_srv_diff_host_rate", "dst_host_serror_rate",
    "dst_host_srv_serror_rate", "dst_host_rerror_rate",
    "dst_host_srv_rerror_rate", "label", "difficulty",
]
CATEGORICAL = ["protocol_type", "service", "flag"]
FEATURE_COLUMNS = [c for c in COLUMN_NAMES if c not in ("label", "difficulty")]


def load_split(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path, header=None, names=COLUMN_NAMES)
    # Binary label: 1 = anomaly (any attack), 0 = normal.
    df["is_anomaly"] = (df["label"] != "normal").astype(int)
    return df


def fit_categorical_encoders(train_df: pd.DataFrame) -> dict[str, LabelEncoder]:
    encoders: dict[str, LabelEncoder] = {}
    for col in CATEGORICAL:
        le = LabelEncoder()
        # Reserve index 0 for unknown values seen at runtime.
        le.fit(["__UNKNOWN__"] + sorted(train_df[col].unique().tolist()))
        encoders[col] = le
    return encoders


def apply_encoders(
    df: pd.DataFrame, encoders: dict[str, LabelEncoder]
) -> pd.DataFrame:
    df = df.copy()
    for col, le in encoders.items():
        known = set(le.classes_)
        df[col] = df[col].map(lambda v: v if v in known else "__UNKNOWN__")
        df[col] = le.transform(df[col])
    return df


def main() -> int:
    print("=" * 60)
    print("CryptoMind Matrix — Protection Core ML training")
    print("=" * 60)

    train_path = DATA_DIR / "KDDTrain+.txt"
    test_path = DATA_DIR / "KDDTest+.txt"
    for p in (train_path, test_path):
        if not p.exists():
            print(f"❌ missing dataset file: {p}")
            return 1

    print(f"📂 loading train: {train_path}")
    train_df = load_split(train_path)
    print(f"   shape={train_df.shape}, anomaly_ratio={train_df['is_anomaly'].mean():.3f}")

    print(f"📂 loading test:  {test_path}")
    test_df = load_split(test_path)
    print(f"   shape={test_df.shape}, anomaly_ratio={test_df['is_anomaly'].mean():.3f}")

    print("🔤 fitting categorical encoders on train …")
    encoders = fit_categorical_encoders(train_df)
    train_df = apply_encoders(train_df, encoders)
    test_df = apply_encoders(test_df, encoders)

    X_train = train_df[FEATURE_COLUMNS].astype(float).values
    y_train = train_df["is_anomaly"].values
    X_test = test_df[FEATURE_COLUMNS].astype(float).values
    y_test = test_df["is_anomaly"].values

    # Train IsolationForest on the normal subset only.
    X_train_normal = X_train[y_train == 0]
    print(f"📐 fitting StandardScaler on {len(X_train_normal):,} normal rows …")
    scaler = StandardScaler()
    X_train_normal_s = scaler.fit_transform(X_train_normal)
    X_test_s = scaler.transform(X_test)

    # We train on the *normal* subset only, so contamination here is the
    # expected anomaly rate at deployment, not the test-set ratio. Using the
    # inflated NSL-KDD test ratio (~0.57) would make the detector flag half
    # of legitimate traffic in production. 0.1 is the sklearn default and
    # well-justified for an anomaly detector that should be conservative.
    contamination = 0.1
    print(f"🌳 training IsolationForest (contamination={contamination:.3f}) …")
    t0 = time.time()
    model = IsolationForest(
        n_estimators=200,
        max_samples="auto",
        contamination=contamination,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train_normal_s)
    train_secs = time.time() - t0
    print(f"   trained in {train_secs:.2f}s")

    print("📊 evaluating on test set …")
    # IsolationForest predict: 1 = inlier (normal), -1 = outlier (anomaly).
    raw_pred = model.predict(X_test_s)
    y_pred = (raw_pred == -1).astype(int)
    # Use *negative* score so that higher = more anomalous (intuitive).
    anomaly_score = -model.score_samples(X_test_s)

    metrics = {
        "precision": precision_score(y_test, y_pred),
        "recall": recall_score(y_test, y_pred),
        "f1": f1_score(y_test, y_pred),
        "roc_auc": roc_auc_score(y_test, anomaly_score),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "test_anomaly_ratio": float(y_test.mean()),
        "train_normal_rows": int(len(X_train_normal)),
        "train_seconds": round(train_secs, 2),
        "contamination": contamination,
        "n_estimators": 200,
        "n_features": len(FEATURE_COLUMNS),
    }

    print("\n--- Test metrics ---")
    for k in ("precision", "recall", "f1", "roc_auc"):
        print(f"  {k:>12s}: {metrics[k]:.4f}")
    print(f"  confusion[TN, FP / FN, TP]: {metrics['confusion_matrix']}")
    print("\n--- per-class detail ---")
    print(classification_report(y_test, y_pred, target_names=["normal", "anomaly"]))

    artifact_path = MODELS_DIR / "protection_model.joblib"
    metrics_path = MODELS_DIR / "protection_metrics.json"

    dump(
        {
            "model": model,
            "scaler": scaler,
            "encoders": encoders,
            "feature_names": FEATURE_COLUMNS,
            "categorical_features": CATEGORICAL,
            "metrics": metrics,
            "version": 1,
        },
        artifact_path,
        compress=3,
    )
    metrics_path.write_text(json.dumps(metrics, indent=2))
    size_kb = artifact_path.stat().st_size / 1024
    print(f"\n💾 saved {artifact_path} ({size_kb:.0f} KB)")
    print(f"💾 saved {metrics_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
