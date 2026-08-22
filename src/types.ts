export type FetalHealthClass = 'Normal' | 'Suspect' | 'Pathological';

export type UserRole = 'Administrator' | 'Obstetrician' | 'Gynecologist' | 'Nurse Practitioner' | 'Researcher';

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  lastLogin: string;
}

export interface CTGFeatures {
  LB: number;        // Baseline FHR (bpm): 100-200
  AC: number;        // Accelerations: 0-30
  FM: number;        // Fetal movements: 0-1000
  UC: number;        // Uterine contractions: 0-50
  DL: number;        // Light decelerations: 0-30
  DS: number;        // Severe decelerations: 0-15
  DP: number;        // Prolonged decelerations: 0-15
  ASTV: number;      // Abnormal short term variability (%): 0-100
  MSTV: number;      // Mean value of short term variability: 0-15
  ALTV: number;      // Percentage of abnormal long term variability (%): 0-100
  MLTV: number;      // Mean value of long term variability: 0-60
  Width: number;     // Histogram width: 0-250
  Min: number;       // Histogram minimum FHR: 30-200
  Max: number;       // Histogram maximum FHR: 50-250
  Nmax: number;      // Number of histogram peaks: 0-30
  Nzeros: number;    // Number of histogram zeros: 0-20
  Mode: number;      // Histogram mode: 50-200
  Mean: number;      // Histogram mean: 50-200
  Median: number;    // Histogram median: 50-200
  Variance: number;  // Histogram variance: 0-300
  Tendency: number;  // Histogram tendency: -1 to 1
}

export interface PatientDemographics {
  patientId: string;
  motherName: string;
  age: number;
  gestationalWeeks: number;
  contactNumber?: string;
  notes?: string;
}

export interface DiagnosticRecord {
  id: number;
  patientId: string;
  patientName: string;
  age: number;
  gestationalWeeks: number;
  features: CTGFeatures;
  predictionClass: FetalHealthClass;
  confidenceScore: number;
  classProbabilities: {
    Normal: number;
    Suspect: number;
    Pathological: number;
  };
  keyRiskFactors: string[];
  recordedBy: string;
  role: string;
  timestamp: string;
}

export type SecuritySeverity = 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  eventType: 'AUTHENTICATION' | 'AUTHORIZATION' | 'DATA_ACCESS' | 'PREDICTION_EXECUTION' | 'RECORD_DELETION' | 'INJECTION_PREVENTION' | 'XSS_SANITIZATION' | 'CSRF_VALIDATION' | 'RATE_LIMIT_HIT';
  user: string;
  role: UserRole;
  ipAddress: string;
  action: string;
  details: string;
  severity: SecuritySeverity;
  status: 'ALLOWED' | 'BLOCKED' | 'FAILED' | 'VERIFIED';
}

export interface RBACPermission {
  action: string;
  description: string;
  allowedRoles: UserRole[];
}

export interface ArchitectureLayerDoc {
  id: number;
  name: string;
  title: string;
  description: string;
  primaryTechnology: string;
  responsibilities: string[];
  codeSnippets: {
    filename: string;
    language: string;
    code: string;
  }[];
}
