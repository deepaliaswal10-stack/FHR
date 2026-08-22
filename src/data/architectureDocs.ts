import { ArchitectureLayerDoc } from '../types';

export const ARCHITECTURE_LAYERS: ArchitectureLayerDoc[] = [
  {
    id: 1,
    name: 'Overview Layer',
    title: 'Layer 1: System Framework & Clinical Context',
    description: 'Defines the biomedical context, dataset structure from the UCI / Kaggle repository (2,126 records, 40 attributes), clinical objectives, and high-level 9-layer system topology for sustainable prenatal decision support.',
    primaryTechnology: 'Biomedical CTG / System Architecture',
    responsibilities: [
      'Problem definition and clinical justification of automated CTG analysis',
      'Target mapping: Normal (1), Suspect (2), Pathological (3) fetal health states',
      'Establishing 9-layer layered processing lifecycle from signal to decision',
      'Standards compliance with FIGO & ACOG cardiotocography interpretation guidelines'
    ],
    codeSnippets: [
      {
        filename: 'dataset_summary.md',
        language: 'markdown',
        code: `# CTG Dataset Characteristics
- Total valid records: 2,126
- Physiological Parameters: 21 core clinical features
- Target Variable: NSP (1=Normal [77.8%], 2=Suspect [13.9%], 3=Pathological [8.3%])
- Baseline FHR (LB): 106 - 160 bpm (Mean: 133.3 bpm)`
      }
    ]
  },
  {
    id: 2,
    name: 'Data Preprocessing',
    title: 'Layer 2: Data Preprocessing Layer',
    description: 'Systematic cleaning and validation pipeline that handles data loading, missing value imputation, duplicate removal, numerical range bounds, and feature standard scaling.',
    primaryTechnology: 'Python / Pandas / NumPy / Scikit-learn',
    responsibilities: [
      'Data Loading and verification of column integrity',
      'Mean/Median missing value imputation & corrupted rows removal',
      'Physiological range bounds verification (e.g. FHR 100-200 bpm)',
      'StandardScaler & MinMaxScaler transformations',
      'Stratified 80/20 train-test splitting with random state reproducibility'
    ],
    codeSnippets: [
      {
        filename: 'preprocessing_layer.py',
        language: 'python',
        code: `import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

def preprocess_ctg_data(file_path):
    df = pd.read_csv(file_path)
    df = df.dropna(subset=['NSP'])
    df = df.drop_duplicates()
    
    # 21 Core Clinical Features
    features = ['LB', 'AC', 'FM', 'UC', 'DL', 'DS', 'DP', 'ASTV', 'MSTV', 
                'ALTV', 'MLTV', 'Width', 'Min', 'Max', 'Nmax', 'Nzeros', 
                'Mode', 'Mean', 'Median', 'Variance', 'Tendency']
    
    X = df[features]
    y = df['NSP'].astype(int) - 1 # 0-indexed
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    return X_train_scaled, X_test_scaled, y_train, y_test, scaler`
      }
    ]
  },
  {
    id: 3,
    name: 'Feature Engineering',
    title: 'Layer 3: Feature Engineering Layer',
    description: 'Identifies influential clinical signals, analyzes feature importance, produces Pearson correlation matrices, removes redundant collinear features, and executes Recursive Feature Elimination (RFE).',
    primaryTechnology: 'Scikit-learn / Seaborn / Matplotlib',
    responsibilities: [
      'Gini impurity-based feature importance ranking using Random Forest',
      'Pairwise correlation heatmap analysis to identify multicollinearity',
      'Automated Recursive Feature Elimination (RFE) for feature optimization',
      'Principal Component Analysis (PCA) dimensionality reduction evaluation'
    ],
    codeSnippets: [
      {
        filename: 'feature_engineering.py',
        language: 'python',
        code: `from sklearn.feature_selection import RFE
from sklearn.ensemble import RandomForestClassifier

def perform_rfe(X_train, y_train, n_features=15):
    estimator = RandomForestClassifier(n_estimators=100, random_state=42)
    selector = RFE(estimator, n_features_to_select=n_features, step=1)
    selector = selector.fit(X_train, y_train)
    
    print("Feature Ranking:", selector.ranking_)
    print("Selected Features Mask:", selector.support_)
    return selector`
      }
    ]
  },
  {
    id: 4,
    name: 'Machine Learning',
    title: 'Layer 4: Machine Learning Layer',
    description: 'Evaluates supervised classification algorithms (Decision Tree, Random Forest, XGBoost, Logistic Regression) using multiclass ROC-AUC, F1-scores, precision, recall, and 5-fold cross-validation.',
    primaryTechnology: 'Random Forest / XGBoost / Scikit-learn',
    responsibilities: [
      'Comparative benchmarking across tree-based and linear classifiers',
      'Multi-class confusion matrix and sensitivity/recall analysis',
      'Hyperparameter tuning for class imbalance mitigation',
      'Model serialization to model.pkl using joblib'
    ],
    codeSnippets: [
      {
        filename: 'model_evaluation.py',
        language: 'python',
        code: `from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix
import joblib

def train_and_export(X_train, y_train, X_test, y_test):
    rf = RandomForestClassifier(n_estimators=150, max_depth=15, 
                                class_weight='balanced', random_state=42)
    rf.fit(X_train, y_train)
    
    y_pred = rf.predict(X_test)
    print(classification_report(y_test, y_pred, 
          target_names=['Normal', 'Suspect', 'Pathological']))
    
    joblib.dump(rf, 'model.pkl')
    return rf`
      }
    ]
  },
  {
    id: 5,
    name: 'Backend Processing',
    title: 'Layer 5: Backend Processing Layer',
    description: 'Lightweight REST API orchestrating client requests, session management, input validation, inference pipeline execution, and JSON response generation.',
    primaryTechnology: 'Python Flask / Werkzeug / Flask-CORS',
    responsibilities: [
      'REST API route controllers (/register, /login, /predict, /history, /dashboard)',
      'Cross-Origin Resource Sharing (CORS) management',
      'Pre-inference clinical bounds validation',
      'Confidence score computation from class probability vectors'
    ],
    codeSnippets: [
      {
        filename: 'app.py',
        language: 'python',
        code: `from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib, numpy as np

app = Flask(__name__)
CORS(app)

model = joblib.load('model.pkl')
scaler = joblib.load('scaler.pkl')

@app.route('/api/predict', methods=['POST'])
def predict_endpoint():
    data = request.get_json()
    features = [data[f] for f in ['LB','AC','FM','UC','DL','DS','DP',
                'ASTV','MSTV','ALTV','MLTV','Width','Min','Max','Nmax',
                'Nzeros','Mode','Mean','Median','Variance','Tendency']]
    
    scaled = scaler.transform(np.array(features).reshape(1, -1))
    pred_idx = int(model.predict(scaled)[0])
    probs = model.predict_proba(scaled)[0]
    
    labels = {0: 'Normal', 1: 'Suspect', 2: 'Pathological'}
    return jsonify({
        'status': 'success',
        'prediction': labels[pred_idx],
        'confidence': round(float(probs[pred_idx]) * 100, 2)
    })`
      }
    ]
  },
  {
    id: 6,
    name: 'Database Layer',
    title: 'Layer 6: Relational Database Layer',
    description: 'Permanent memory maintaining relational integrity across Users, Patients, and Predictions with foreign keys, cascading actions, and indexed audit queries.',
    primaryTechnology: 'SQLite3 / Relational Schema',
    responsibilities: [
      'Users table (User_ID, Name, Email, PasswordHash, Role)',
      'Patients table (Patient_ID, Mother_Name, Age, Gestational_Week, Contact)',
      'Predictions table with 1:N foreign key linking and raw JSON CTG payloads',
      'ACID transactional guarantees for continuous patient history tracking'
    ],
    codeSnippets: [
      {
        filename: 'schema.sql',
        language: 'sql',
        code: `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT DEFAULT 'Obstetrician',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
    patient_id TEXT PRIMARY KEY,
    mother_name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gestational_weeks INTEGER NOT NULL,
    contact TEXT,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS predictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id TEXT NOT NULL,
    features_json TEXT NOT NULL,
    prediction_class TEXT NOT NULL,
    confidence_score REAL NOT NULL,
    recorded_by TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);`
      }
    ]
  },
  {
    id: 7,
    name: 'Frontend Layer',
    title: 'Layer 7: Presentation & User Interface Layer',
    description: 'Intuitive single-page application (SPA) with responsive design, dynamic view-switching, color-coded diagnostic badges (Green/Amber/Red), and async REST communication.',
    primaryTechnology: 'HTML5 / CSS3 / JavaScript / Bootstrap 5 / React',
    responsibilities: [
      'Real-time form validation with physiological bounds helpers',
      'Responsive design for clinic desktops, delivery-room tablets, and mobile devices',
      'Instant visual feedback: Green (Normal), Amber (Suspect), Red (Pathological)',
      'Asynchronous REST API communication via native Fetch API'
    ],
    codeSnippets: [
      {
        filename: 'index.html',
        language: 'html',
        code: `<!-- Prediction Result Panel UI -->
<div class="card result-card">
  <div class="badge badge-pathological">Pathological</div>
  <h2>Fetal Distress Detected</h2>
  <div class="progress">
    <div class="progress-bar bg-danger" style="width: 94.2%">94.2% Confidence</div>
  </div>
  <p class="recommendation">Immediate Obstetric Consultation Required</p>
</div>`
      }
    ]
  },
  {
    id: 8,
    name: 'Prediction Engine',
    title: 'Layer 8: Prediction Engine Module',
    description: 'Isolated computational core encapsulating clinical range bounds validation, custom exceptions, vector reshaping, standard scaling, and probability estimation.',
    primaryTechnology: 'Object-Oriented Python (prediction_engine.py)',
    responsibilities: [
      'Encapsulates FetalHealthPredictionEngine class',
      'Strict physiological boundary enforcement (Layer 2.7)',
      'Z-score standard scaling with pre-fitted parameters',
      'Direct output translation to structured clinical evaluation dictionary'
    ],
    codeSnippets: [
      {
        filename: 'prediction_engine.py',
        language: 'python',
        code: `class FetalHealthPredictionEngine:
    FEATURE_ORDER = ['LB','AC','FM','UC','DL','DS','DP','ASTV','MSTV',
                     'ALTV','MLTV','Width','Min','Max','Nmax','Nzeros',
                     'Mode','Mean','Median','Variance','Tendency']
    
    def __init__(self, model_path="model.pkl", scaler_path="scaler.pkl"):
        self.model = joblib.load(model_path)
        self.scaler = joblib.load(scaler_path)

    def evaluate(self, raw_input):
        validated = self.validate(raw_input)
        vec = np.array([validated[f] for f in self.FEATURE_ORDER]).reshape(1, -1)
        scaled = self.scaler.transform(vec)
        
        pred_idx = int(self.model.predict(scaled)[0])
        probs = self.model.predict_proba(scaled)[0]
        labels = {0: "Normal", 1: "Suspect", 2: "Pathological"}
        
        return {
            "prediction_class": labels[pred_idx],
            "confidence_score": float(probs[pred_idx]),
            "probabilities": dict(zip(labels.values(), probs))
        }`
      }
    ]
  },
  {
    id: 9,
    name: 'Security Layer',
    title: 'Layer 9: Security & Governance Layer',
    description: 'Comprehensive cybersecurity and clinical data protection layer incorporating PBKDF2/bcrypt password hashing, Role-Based Access Control (RBAC), SQLi & XSS sanitization, CSRF token validation, IP rate limiting, and immutable audit trails.',
    primaryTechnology: 'Cryptography / RBAC / CSP / Audit Logging (security_manager.py)',
    responsibilities: [
      'Cryptographic password hashing using PBKDF2 with SHA-256 and salt',
      'Role-Based Access Control (RBAC) with granular permissions per clinical role',
      'SQL Injection prevention via parameterized queries and regex pattern detection',
      'XSS sanitization preventing hostile HTML/JavaScript script tag execution',
      'CSRF token generation, header verification, and session timeout management',
      'Immutable audit logging capturing every diagnostic and security event'
    ],
    codeSnippets: [
      {
        filename: 'security_manager.py',
        language: 'python',
        code: `import re, secrets, sqlite3
from functools import wraps
from flask import request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash

class SecurityManager:
    """
    Layer 9: Security Layer implementation for Fetal Health Monitoring System.
    Encapsulates Authentication, RBAC, XSS/SQLi Sanitization, and Audit Logging.
    """
    
    ROLE_PERMISSIONS = {
        'Administrator': ['VIEW_DASHBOARD', 'RUN_PREDICTION', 'REGISTER_PATIENT', 
                          'VIEW_HISTORY', 'DELETE_RECORD', 'VIEW_AUDIT_LOGS'],
        'Obstetrician':  ['VIEW_DASHBOARD', 'RUN_PREDICTION', 'REGISTER_PATIENT', 
                          'VIEW_HISTORY', 'EXPORT_DATA'],
        'Gynecologist':  ['VIEW_DASHBOARD', 'RUN_PREDICTION', 'REGISTER_PATIENT', 
                          'VIEW_HISTORY'],
        'Nurse Practitioner': ['VIEW_DASHBOARD', 'RUN_PREDICTION', 'REGISTER_PATIENT'],
        'Researcher':    ['VIEW_DASHBOARD', 'VIEW_HISTORY', 'VIEW_AUDIT_LOGS', 'EXPORT_DATA']
    }

    @staticmethod
    def hash_password(plain_password: str) -> str:
        """Secure PBKDF2:SHA256 password hashing with salt."""
        return generate_password_hash(plain_password, method="pbkdf2:sha256:100000")

    @staticmethod
    def verify_password(plain_password: str, password_hash: str) -> bool:
        """Constant-time password hash comparison."""
        return check_password_hash(password_hash, plain_password)

    @staticmethod
    def sanitize_xss(raw_text: str) -> str:
        """Neutralizes hostile HTML entities to prevent Cross-Site Scripting."""
        if not raw_text: return ""
        return (str(raw_text)
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace('"', "&quot;")
                .replace("'", "&#x27;"))

    @classmethod
    def require_permission(cls, required_permission: str):
        """Decorator enforcing Role-Based Access Control on Flask routes."""
        def decorator(f):
            @wraps(f)
            def decorated_function(*args, **kwargs):
                user_role = session.get('role')
                if not user_role:
                    return jsonify({'status': 'error', 'message': 'Unauthenticated'}), 401
                
                allowed_permissions = cls.ROLE_PERMISSIONS.get(user_role, [])
                if required_permission not in allowed_permissions:
                    # Log unauthorized access attempt in audit table
                    cls.log_audit_event('AUTHORIZATION_VIOLATION', session.get('username'),
                                       f'Denied action: {required_permission}', 'CRITICAL')
                    return jsonify({'status': 'error', 'message': 'Access forbidden: Insufficient permissions'}), 403
                return f(*args, **kwargs)
            return decorated_function
        return decorator`
      }
    ]
  }
];
