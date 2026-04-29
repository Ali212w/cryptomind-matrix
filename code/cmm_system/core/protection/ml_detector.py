"""
Lazy loader and inference wrapper for the ProtectionCore IsolationForest
artifact produced by `scripts/train_protection_model.py`.

The artifact (models/protection_model.joblib) is a dict containing the trained
model, scaler, label encoders, feature names, and metrics. We keep all
inference logic in this module so the bulk ProtectionCore class stays
untouched and the dependency on a trained artifact is contained.
"""
from __future__ import annotations

import logging
import threading
from pathlib import Path
from typing import Any, Optional

import numpy as np

logger = logging.getLogger(__name__)

# Resolve the repo root so we can find models/protection_model.joblib
# regardless of where Python is invoked from.
_REPO_ROOT = Path(__file__).resolve().parents[4]
_MODEL_PATH = _REPO_ROOT / "models" / "protection_model.joblib"


class MLAnomalyDetector:
    """Loads the trained IsolationForest artifact lazily on first prediction.

    A single instance is shared per ProtectionCore. The load is guarded by a
    lock so concurrent first-calls don't race.
    """

    def __init__(self, model_path: Optional[Path] = None) -> None:
        self.model_path: Path = model_path or _MODEL_PATH
        self._artifact: Optional[dict[str, Any]] = None
        self._load_error: Optional[str] = None
        self._lock = threading.Lock()

    # ------- public API -------

    @property
    def is_loaded(self) -> bool:
        return self._artifact is not None

    @property
    def load_error(self) -> Optional[str]:
        return self._load_error

    def metrics(self) -> dict[str, Any]:
        """Return the metrics recorded at training time, or {} if not loaded."""
        if self._ensure_loaded() and self._artifact is not None:
            return dict(self._artifact.get("metrics", {}))
        return {}

    def status(self) -> dict[str, Any]:
        """Compact status snapshot for /api/protection/status & dashboard cards."""
        loaded = self._ensure_loaded()
        return {
            "model_loaded": loaded,
            "model_path": str(self.model_path),
            "load_error": self._load_error,
            "metrics": self.metrics() if loaded else {},
        }

    def predict(self, features: dict[str, Any]) -> dict[str, Any]:
        """Run an anomaly prediction against a feature dict.

        Missing numeric features default to 0.0; unknown categorical values are
        mapped to the reserved __UNKNOWN__ slot. Both behaviours match the
        training preprocessor, which is critical — silent feature mismatches
        are a classic source of ML bugs.
        """
        if not self._ensure_loaded() or self._artifact is None:
            return {
                "model_loaded": False,
                "is_anomaly": False,
                "anomaly_score": 0.0,
                "confidence": 0.0,
                "error": self._load_error or "model not loaded",
            }

        artifact = self._artifact
        feature_names: list[str] = artifact["feature_names"]
        categorical: list[str] = artifact["categorical_features"]
        encoders: dict[str, Any] = artifact["encoders"]
        scaler = artifact["scaler"]
        model = artifact["model"]

        row: list[float] = []
        for col in feature_names:
            v = features.get(col, 0)
            if col in categorical:
                le = encoders[col]
                known = set(le.classes_)
                token = v if v in known else "__UNKNOWN__"
                v = int(le.transform([token])[0])
            try:
                row.append(float(v))
            except (TypeError, ValueError):
                row.append(0.0)

        x = np.asarray([row], dtype=float)
        x_scaled = scaler.transform(x)
        # IsolationForest: predict returns 1 (inlier) or -1 (outlier).
        raw_pred = int(model.predict(x_scaled)[0])
        # score_samples: lower = more anomalous. Negate so higher = more anomalous.
        anomaly_score = float(-model.score_samples(x_scaled)[0])
        # Heuristic confidence in [0, 1]: distance-from-zero of the decision
        # function, clipped. A larger absolute decision function value = the
        # tree forest is more certain. This is monotonic with model
        # confidence, which is what the UI cares about.
        decision = float(model.decision_function(x_scaled)[0])
        confidence = float(np.clip(abs(decision) * 5.0, 0.0, 1.0))

        return {
            "model_loaded": True,
            "is_anomaly": raw_pred == -1,
            "anomaly_score": anomaly_score,
            "confidence": confidence,
            "decision_function": decision,
        }

    # ------- internal -------

    def _ensure_loaded(self) -> bool:
        if self._artifact is not None:
            return True
        if self._load_error is not None:
            return False
        with self._lock:
            if self._artifact is not None:
                return True
            if self._load_error is not None:
                return False
            try:
                # Defer joblib import so importing this module is cheap.
                from joblib import load
            except Exception as e:
                self._load_error = f"joblib import failed: {e}"
                return False
            if not self.model_path.exists():
                self._load_error = f"model artifact missing at {self.model_path}"
                logger.warning(self._load_error)
                return False
            try:
                self._artifact = load(self.model_path)
                logger.info(
                    "MLAnomalyDetector: loaded artifact from %s "
                    "(F1=%.4f, ROC_AUC=%.4f)",
                    self.model_path,
                    self._artifact["metrics"].get("f1", 0.0),
                    self._artifact["metrics"].get("roc_auc", 0.0),
                )
                return True
            except Exception as e:
                self._load_error = f"failed to load artifact: {e}"
                logger.exception(self._load_error)
                return False
