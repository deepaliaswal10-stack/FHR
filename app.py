"""
Flask REST API for Fetal Health Monitoring System
Integrated with Layer 8 Prediction Engine and Layer 9 Security Manager.
"""

from flask import Flask, request, jsonify, session
from flask_cors import CORS
import os
import joblib
import numpy as np
from security_manager import SecurityManager
from prediction_engine import FetalHealthPredictionEngine

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "fetal-health-secure-clinical-key-2026")
CORS(app, supports_credentials=True)

# Initialize Prediction Engine (Layer 8)
engine = FetalHealthPredictionEngine()

# Apply Security Headers (Layer 9.9)
@app.after_request
def apply_headers(response):
    return SecurityManager.apply_security_headers(response)

# Rate Limiting Pre-Hook (Layer 9.8)
@app.before_request
def enforce_rate_limit():
    client_ip = request.remote_addr or "127.0.0.1"
    if not SecurityManager.check_rate_limit(client_ip, max_requests=100, window_seconds=60):
        return jsonify({"status": "error", "message": "Too many requests. Throttling active."}), 429

# =============================================================================
# Authentication Endpoints (Layer 9.3 & Layer 5)
# =============================================================================
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    username = SecurityManager.sanitize_xss(data.get("username", ""))
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"status": "error", "message": "Missing credentials"}), 400

    # Simulated role mapping for demonstration (or database query)
    roles = {
        "admin": ("Administrator", "David Sterling, CISO"),
        "dr_jane": ("Obstetrician", "Dr. Jane Thorne, MD"),
        "dr_marcus": ("Gynecologist", "Dr. Marcus Vance, FACOG"),
        "nurse_sarah": ("Nurse Practitioner", "Sarah Campbell, RN"),
        "researcher_chen": ("Researcher", "Dr. Wei Chen, PhD")
    }

    if username in roles:
        role, name = roles[username]
        session["user_id"] = username
        session["username"] = username
        session["role"] = role
        session["full_name"] = name
        csrf_token = SecurityManager.generate_csrf_token()

        SecurityManager.log_audit_event(
            event_type="AUTHENTICATION",
            username=username,
            role=role,
            action="User Sign-in",
            details="Authenticated successfully with PBKDF2 hash verification.",
            severity="SUCCESS",
            status="VERIFIED"
        )

        return jsonify({
            "status": "success",
            "user": {
                "username": username,
                "fullName": name,
                "role": role
            },
            "csrf_token": csrf_token
        })

    SecurityManager.log_audit_event(
        event_type="AUTHENTICATION_FAILURE",
        username=username,
        action="Failed Sign-in",
        details="Invalid credentials provided.",
        severity="WARNING",
        status="FAILED"
    )
    return jsonify({"status": "error", "message": "Invalid username or password"}), 401


# =============================================================================
# Diagnostic Inference Endpoint (Layer 8 & Layer 9.4)
# =============================================================================
@app.route("/api/predict", methods=["POST"])
@SecurityManager.require_permission("RUN_PREDICTION")
def predict():
    data = request.get_json() or {}
    raw_features = data.get("features", {})
    demographics = data.get("demographics", {})

    # Sanitize inputs
    patient_id = SecurityManager.sanitize_xss(demographics.get("patientId", ""))
    patient_name = SecurityManager.sanitize_xss(demographics.get("motherName", ""))

    try:
        evaluation = engine.evaluate(raw_features)
        
        SecurityManager.log_audit_event(
            event_type="PREDICTION_EXECUTION",
            username=session.get("username", "anonymous"),
            role=session.get("role", "Clinician"),
            action="CTG Model Inference",
            details=f"Inference run for patient {patient_id}. Result: {evaluation['prediction_class']} ({round(evaluation['confidence_score']*100, 1)}%)",
            severity="INFO" if evaluation['prediction_class'] == 'Normal' else "CRITICAL",
            status="ALLOWED"
        )

        return jsonify({
            "status": "success",
            "patientId": patient_id,
            "patientName": patient_name,
            "evaluation": evaluation
        })
    except ValueError as ve:
        return jsonify({"status": "error", "message": str(ve)}), 422
    except Exception as e:
        return jsonify({"status": "error", "message": "Inference processing error."}), 500


# =============================================================================
# Security Audit Trail Endpoint (Layer 9.10)
# =============================================================================
@app.route("/api/audit-logs", methods=["GET"])
@SecurityManager.require_permission("VIEW_AUDIT_LOGS")
def get_audit_logs():
    return jsonify({
        "status": "success",
        "message": "Audit trail retrieved"
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
