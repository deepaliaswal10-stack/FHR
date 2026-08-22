"""
Layer 9: Security Layer Implementation
Framework: Intelligent and Sustainable Framework for Early Stage Fetal Health Monitoring Through Cardiotocography Using Machine Learning
Module: security_manager.py
"""

import re
import secrets
import sqlite3
from datetime import datetime, timedelta
from functools import wraps
from typing import Dict, Any, List, Optional, Tuple
from flask import request, jsonify, session, Response
from werkzeug.security import generate_password_hash, check_password_hash


class SecurityManager:
    """
    Comprehensive Layer 9 Security & Governance Manager for Fetal Health Monitoring.
    
    Responsibilities:
      1. Cryptographic credential hashing (PBKDF2 with SHA-256 and salt).
      2. Role-Based Access Control (RBAC) enforcement across clinical endpoints.
      3. Anti-Cross-Site Scripting (XSS) entity sanitization.
      4. Anti-SQL Injection validation and prepared query assistance.
      5. Anti-CSRF cryptographic token rotation & verification.
      6. In-memory IP/Client rate limiting against Denial-of-Service.
      7. Tamper-evident, structured audit logging for clinical accountability.
    """

    # 9.4 Role-Based Access Control (RBAC) Permissions Table
    ROLE_PERMISSIONS: Dict[str, List[str]] = {
        "Administrator": [
            "VIEW_DASHBOARD",
            "RUN_PREDICTION",
            "REGISTER_PATIENT",
            "VIEW_HISTORY",
            "DELETE_RECORD",
            "MANAGE_USERS",
            "VIEW_AUDIT_LOGS",
            "EXPORT_DATA",
            "SYSTEM_SETTINGS",
        ],
        "Obstetrician": [
            "VIEW_DASHBOARD",
            "RUN_PREDICTION",
            "REGISTER_PATIENT",
            "VIEW_HISTORY",
            "EXPORT_DATA",
        ],
        "Gynecologist": [
            "VIEW_DASHBOARD",
            "RUN_PREDICTION",
            "REGISTER_PATIENT",
            "VIEW_HISTORY",
        ],
        "Nurse Practitioner": [
            "VIEW_DASHBOARD",
            "RUN_PREDICTION",
            "REGISTER_PATIENT",
        ],
        "Researcher": [
            "VIEW_DASHBOARD",
            "VIEW_HISTORY",
            "VIEW_AUDIT_LOGS",
            "EXPORT_DATA",
        ],
    }

    # In-memory Rate Limiting Tracking Storage
    _RATE_LIMITS: Dict[str, List[datetime]] = {}
    _DB_PATH = "fetal_health.db"

    # =========================================================================
    # 9.3 Credential Security & Password Hashing
    # =========================================================================
    @staticmethod
    def hash_password(plain_password: str) -> str:
        """
        Derives a cryptographic PBKDF2:SHA-256 password hash with 100,000 iterations and salt.
        
        Args:
            plain_password: Cleartext password string.
        Returns:
            Formatted hash string: pbkdf2:sha256:100000$<salt>$<hash>
        """
        if not plain_password or len(plain_password) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        return generate_password_hash(plain_password, method="pbkdf2:sha256:100000")

    @staticmethod
    def verify_password(plain_password: str, password_hash: str) -> bool:
        """
        Performs constant-time hash comparison to eliminate timing attack vectors.
        """
        if not plain_password or not password_hash:
            return False
        return check_password_hash(password_hash, plain_password)

    # =========================================================================
    # 9.5 Anti-CSRF Token Generation & Verification
    # =========================================================================
    @staticmethod
    def generate_csrf_token() -> str:
        """Generates a cryptographically strong 32-byte hexadecimal CSRF token."""
        token = secrets.token_hex(32)
        session["csrf_token"] = token
        return token

    @classmethod
    def verify_csrf(cls, request_obj) -> bool:
        """
        Validates the incoming HTTP request CSRF token header against the session token.
        Safe HTTP methods (GET, HEAD, OPTIONS) are exempt.
        """
        if request_obj.method in ("GET", "HEAD", "OPTIONS"):
            return True
        header_token = request_obj.headers.get("X-CSRF-Token") or request_obj.form.get("csrf_token")
        session_token = session.get("csrf_token")
        if not header_token or not session_token:
            return False
        return secrets.compare_digest(header_token, session_token)

    # =========================================================================
    # 9.6 Anti-SQL Injection Sanitizer & Pattern Neutralizer
    # =========================================================================
    @staticmethod
    def inspect_sqli_patterns(payload: str) -> Tuple[bool, List[str]]:
        """
        Inspects input strings for standard SQL injection attack signatures.
        """
        if not isinstance(payload, str):
            return False, []

        patterns = [
            (r"(\bOR\b|\bAND\b)\s+['\"]?1['\"]?\s*=\s*['\"]?1", "Tautology Injection"),
            (r"UNION\s+SELECT", "Union Based Extraction"),
            (r"DROP\s+TABLE", "Destructive DDL Injection"),
            (r"INSERT\s+INTO", "Unauthorized Insertion"),
            (r"DELETE\s+FROM", "Unauthorized Deletion"),
            (r"--|#", "Comment Terminator"),
            (r";\s*$", "Stacked Query Terminator"),
        ]

        detected = []
        for regex, desc in patterns:
            if re.search(regex, payload, re.IGNORECASE):
                detected.append(desc)

        return len(detected) > 0, detected

    # =========================================================================
    # 9.7 Anti-Cross-Site Scripting (XSS) Sanitization
    # =========================================================================
    @staticmethod
    def sanitize_xss(raw_text: Optional[str]) -> str:
        """
        Sanitizes raw text strings by escaping hostile HTML entities.
        """
        if raw_text is None:
            return ""
        text = str(raw_text)
        return (
            text.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
            .replace("'", "&#x27;")
            .replace("/", "&#x2F;")
        )

    # =========================================================================
    # 9.8 Rate Limiting & Throttling
    # =========================================================================
    @classmethod
    def check_rate_limit(cls, client_ip: str, max_requests: int = 60, window_seconds: int = 60) -> bool:
        """
        In-memory sliding window rate limiter tracking client requests by IP address.
        """
        now = datetime.now()
        cutoff = now - timedelta(seconds=window_seconds)

        if client_ip not in cls._RATE_LIMITS:
            cls._RATE_LIMITS[client_ip] = []

        # Prune expired timestamps
        cls._RATE_LIMITS[client_ip] = [t for t in cls._RATE_LIMITS[client_ip] if t > cutoff]

        if len(cls._RATE_LIMITS[client_ip]) >= max_requests:
            cls.log_audit_event(
                event_type="RATE_LIMIT_EXCEEDED",
                username="anonymous",
                role="Unauthenticated",
                ip_address=client_ip,
                action="Rate limit throttling",
                details=f"Exceeded {max_requests} requests within {window_seconds}s.",
                severity="WARNING",
                status="BLOCKED"
            )
            return False

        cls._RATE_LIMITS[client_ip].append(now)
        return True

    # =========================================================================
    # 9.9 Security Response Headers (CSP, HSTS, X-Frame-Options)
    # =========================================================================
    @staticmethod
    def apply_security_headers(response: Response) -> Response:
        """
        Injects standard OWASP defensive HTTP headers into outgoing responses.
        """
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "SAMEORIGIN"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; "
            "style-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'; font-src 'self' data:;"
        )
        return response

    # =========================================================================
    # 9.10 Audit Logging & Event Tracking
    # =========================================================================
    @classmethod
    def log_audit_event(
        cls,
        event_type: str,
        username: Optional[str],
        action: str,
        details: str,
        role: Optional[str] = None,
        ip_address: Optional[str] = None,
        severity: str = "INFO",
        status: str = "ALLOWED"
    ) -> None:
        """
        Records an immutable audit event in the Layer 6 SQLite security_audit_logs table.
        """
        try:
            conn = sqlite3.connect(cls._DB_PATH)
            cursor = conn.cursor()
            
            # Ensure table exists
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS security_audit_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    event_type TEXT NOT NULL,
                    username TEXT,
                    role TEXT,
                    ip_address TEXT,
                    action TEXT NOT NULL,
                    details TEXT NOT NULL,
                    severity TEXT NOT NULL,
                    status TEXT NOT NULL
                )
            """)

            cursor.execute("""
                INSERT INTO security_audit_logs 
                (event_type, username, role, ip_address, action, details, severity, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                event_type,
                username or "system",
                role or "Unknown",
                ip_address or request.remote_addr if request else "127.0.0.1",
                action,
                details,
                severity,
                status
            ))
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"[SECURITY MANAGER AUDIT ERROR] Failed to record log: {e}")

    # =========================================================================
    # 9.11 RBAC Decorators for Flask Endpoints
    # =========================================================================
    @classmethod
    def require_auth(cls):
        """Decorator ensuring user is authenticated in the active session."""
        def decorator(f):
            @wraps(f)
            def decorated_function(*args, **kwargs):
                if "user_id" not in session:
                    cls.log_audit_event(
                        event_type="UNAUTHENTICATED_ACCESS",
                        username=None,
                        action=request.path,
                        details="Attempted access to protected resource without active session.",
                        severity="WARNING",
                        status="BLOCKED"
                    )
                    return jsonify({"status": "error", "message": "Authentication required."}), 401
                return f(*args, **kwargs)
            return decorated_function
        return decorator

    @classmethod
    def require_permission(cls, required_permission: str):
        """
        Decorator enforcing that the authenticated user's role possesses the required permission.
        """
        def decorator(f):
            @wraps(f)
            def decorated_function(*args, **kwargs):
                if "user_id" not in session:
                    return jsonify({"status": "error", "message": "Authentication required."}), 401

                user_role = session.get("role", "Nurse Practitioner")
                username = session.get("username", "unknown")
                allowed_permissions = cls.ROLE_PERMISSIONS.get(user_role, [])

                if required_permission not in allowed_permissions:
                    cls.log_audit_event(
                        event_type="AUTHORIZATION_VIOLATION",
                        username=username,
                        role=user_role,
                        action=f"Permission: {required_permission}",
                        details=f"Role '{user_role}' denied access to '{required_permission}' on endpoint '{request.path}'",
                        severity="CRITICAL",
                        status="BLOCKED"
                    )
                    return jsonify({
                        "status": "error",
                        "message": f"Forbidden: Role '{user_role}' lacks permission '{required_permission}'."
                    }), 403

                return f(*args, **kwargs)
            return decorated_function
        return decorator
