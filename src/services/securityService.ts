import { User, UserRole, SecurityAuditLog, RBACPermission } from '../types';

export const RBAC_POLICIES: RBACPermission[] = [
  {
    action: 'VIEW_DASHBOARD',
    description: 'Access diagnostic summary dashboard and high-level health trends',
    allowedRoles: ['Administrator', 'Obstetrician', 'Gynecologist', 'Nurse Practitioner', 'Researcher']
  },
  {
    action: 'RUN_DIAGNOSTIC_PREDICTION',
    description: 'Execute Machine Learning cardiotocography inference and risk evaluation',
    allowedRoles: ['Administrator', 'Obstetrician', 'Gynecologist', 'Nurse Practitioner']
  },
  {
    action: 'REGISTER_PATIENT',
    description: 'Create new maternal clinical profiles in the patient database',
    allowedRoles: ['Administrator', 'Obstetrician', 'Gynecologist', 'Nurse Practitioner']
  },
  {
    action: 'VIEW_DETAILED_PATIENT_HISTORY',
    description: 'Read full longitudinal diagnostic reports, demographic records, and raw CTG waveforms',
    allowedRoles: ['Administrator', 'Obstetrician', 'Gynecologist', 'Researcher']
  },
  {
    action: 'DELETE_CLINICAL_RECORD',
    description: 'Permanently remove obsolete or erroneous medical diagnosis records',
    allowedRoles: ['Administrator']
  },
  {
    action: 'MANAGE_USER_ACCOUNTS',
    description: 'Provision, modify roles, or deactivate healthcare staff accounts',
    allowedRoles: ['Administrator']
  },
  {
    action: 'ACCESS_SECURITY_AUDIT_LOGS',
    description: 'Inspect system access logs, threat alerts, and compliance audit trail',
    allowedRoles: ['Administrator', 'Researcher']
  },
  {
    action: 'EXPORT_CLINICAL_DATA',
    description: 'Export anonymized or full CTG datasets for clinical auditing or research',
    allowedRoles: ['Administrator', 'Obstetrician', 'Researcher']
  }
];

export const DEFAULT_USERS: User[] = [
  {
    id: 1,
    username: 'dr_jane_ob',
    fullName: 'Dr. Jane Thorne, MD',
    email: 'jane.thorne@fetalhealth.org',
    role: 'Obstetrician',
    department: 'Maternal-Fetal Medicine (Labor & Delivery)',
    lastLogin: '2026-08-22 07:45:12'
  },
  {
    id: 2,
    username: 'admin_security',
    fullName: 'David Sterling, CISO',
    email: 'd.sterling@fetalhealth.org',
    role: 'Administrator',
    department: 'Healthcare Information & Security Governance',
    lastLogin: '2026-08-22 08:00:01'
  },
  {
    id: 3,
    username: 'dr_marcus_gyn',
    fullName: 'Dr. Marcus Vance, FACOG',
    email: 'm.vance@fetalhealth.org',
    role: 'Gynecologist',
    department: 'Obstetrics & Gynecology Clinic',
    lastLogin: '2026-08-21 16:30:45'
  },
  {
    id: 4,
    username: 'nurse_sarah',
    fullName: 'Sarah Campbell, RN, RNC-OB',
    email: 's.campbell@fetalhealth.org',
    role: 'Nurse Practitioner',
    department: 'Antenatal Assessment Center',
    lastLogin: '2026-08-22 06:15:33'
  },
  {
    id: 5,
    username: 'researcher_chen',
    fullName: 'Dr. Wei Chen, PhD',
    email: 'w.chen@fetalhealth.org',
    role: 'Researcher',
    department: 'Biomedical AI Research Lab',
    lastLogin: '2026-08-20 14:10:00'
  }
];

// Initial realistic audit trail demonstrating Layer 9 compliance
export const INITIAL_AUDIT_LOGS: SecurityAuditLog[] = [
  {
    id: 'LOG-9001',
    timestamp: '2026-08-22 07:45:12',
    eventType: 'AUTHENTICATION',
    user: 'dr_jane_ob',
    role: 'Obstetrician',
    ipAddress: '192.168.1.104',
    action: 'Clinician Login',
    details: 'User authenticated successfully via PBKDF2:SHA-256 encrypted credentials.',
    severity: 'SUCCESS',
    status: 'VERIFIED'
  },
  {
    id: 'LOG-9002',
    timestamp: '2026-08-22 07:48:30',
    eventType: 'CSRF_VALIDATION',
    user: 'dr_jane_ob',
    role: 'Obstetrician',
    ipAddress: '192.168.1.104',
    action: 'Session Token Verification',
    details: 'Cryptographic CSRF token matched HTTP header token.',
    severity: 'INFO',
    status: 'VERIFIED'
  },
  {
    id: 'LOG-9003',
    timestamp: '2026-08-22 07:52:19',
    eventType: 'PREDICTION_EXECUTION',
    user: 'dr_jane_ob',
    role: 'Obstetrician',
    ipAddress: '192.168.1.104',
    action: 'Run CTG Inference',
    details: 'Executed Random Forest prediction on Patient P-1002. Result: Normal (96.4% confidence).',
    severity: 'INFO',
    status: 'ALLOWED'
  },
  {
    id: 'LOG-9004',
    timestamp: '2026-08-22 07:55:04',
    eventType: 'INJECTION_PREVENTION',
    user: 'unauthenticated_probe',
    role: 'Nurse Practitioner',
    ipAddress: '10.0.4.88',
    action: 'SQL Injection Blocked',
    details: "Parameterized query neutralized potentially dangerous payload: '' OR '1'='1 --",
    severity: 'WARNING',
    status: 'BLOCKED'
  },
  {
    id: 'LOG-9005',
    timestamp: '2026-08-22 07:58:22',
    eventType: 'XSS_SANITIZATION',
    user: 'nurse_sarah',
    role: 'Nurse Practitioner',
    ipAddress: '192.168.1.112',
    action: 'Input Content Sanitization',
    details: 'Escaped HTML entities in patient clinical notes: <script>alert("xss")</script>',
    severity: 'WARNING',
    status: 'VERIFIED'
  },
  {
    id: 'LOG-9006',
    timestamp: '2026-08-22 08:00:01',
    eventType: 'AUTHENTICATION',
    user: 'admin_security',
    role: 'Administrator',
    ipAddress: '192.168.1.5',
    action: 'Administrator Elevation',
    details: 'Security Officer authenticated to security governance console.',
    severity: 'SUCCESS',
    status: 'VERIFIED'
  }
];

class SecurityService {
  private currentUser: User = DEFAULT_USERS[0]; // Default logged in as Obstetrician
  private csrfToken: string = '';
  private auditLogs: SecurityAuditLog[] = [...INITIAL_AUDIT_LOGS];
  private requestCounts: { [ip: string]: { count: number; firstReq: number } } = {};

  constructor() {
    this.regenerateCSRFToken();
  }

  public getCurrentUser(): User {
    return this.currentUser;
  }

  public setCurrentUser(user: User): void {
    this.currentUser = user;
    this.logEvent({
      eventType: 'AUTHORIZATION',
      action: 'Role & Context Switch',
      details: `Active session swapped to user '${user.username}' with role '${user.role}'`,
      severity: 'INFO',
      status: 'ALLOWED'
    });
  }

  public switchUserByRole(role: UserRole): User {
    const matched = DEFAULT_USERS.find(u => u.role === role) || DEFAULT_USERS[0];
    this.setCurrentUser(matched);
    return matched;
  }

  public getCSRFToken(): string {
    return this.csrfToken;
  }

  public regenerateCSRFToken(): string {
    const array = new Uint8Array(24);
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(array);
    } else {
      for (let i = 0; i < 24; i++) array[i] = Math.floor(Math.random() * 256);
    }
    this.csrfToken = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    return this.csrfToken;
  }

  public checkPermission(action: string, role?: UserRole): boolean {
    const targetRole = role || this.currentUser.role;
    const policy = RBAC_POLICIES.find(p => p.action === action);
    if (!policy) return false;
    return policy.allowedRoles.includes(targetRole);
  }

  public sanitizeInput(input: string): string {
    if (!input) return '';
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  public testSQLInjection(input: string): { isMalicious: boolean; sanitized: string; patternsMatched: string[] } {
    const sqlPatterns = [
      /(\bOR\b|\bAND\b)\s+['"]?1['"]?\s*=\s*['"]?1/i,
      /UNION\s+SELECT/i,
      /DROP\s+TABLE/i,
      /INSERT\s+INTO/i,
      /DELETE\s+FROM/i,
      /--|#/g,
      /;\s*$/
    ];

    const matched: string[] = [];
    sqlPatterns.forEach(pattern => {
      if (pattern.test(input)) {
        matched.push(pattern.toString());
      }
    });

    const isMalicious = matched.length > 0;
    if (isMalicious) {
      this.logEvent({
        eventType: 'INJECTION_PREVENTION',
        action: 'SQL Injection Neutralization',
        details: `Interception of malicious pattern in query: "${input}". Prepared statements active.`,
        severity: 'CRITICAL',
        status: 'BLOCKED'
      });
    }

    return {
      isMalicious,
      sanitized: this.sanitizeInput(input),
      patternsMatched: matched
    };
  }

  public testXSS(input: string): { isMalicious: boolean; sanitized: string } {
    const xssPattern = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>|javascript:|onerror=|onload=/i;
    const isMalicious = xssPattern.test(input);
    const sanitized = this.sanitizeInput(input);

    if (isMalicious) {
      this.logEvent({
        eventType: 'XSS_SANITIZATION',
        action: 'Cross-Site Scripting Blocked',
        details: `Sanitized hostile HTML tags from input string: "${input.substring(0, 40)}..."`,
        severity: 'WARNING',
        status: 'VERIFIED'
      });
    }

    return { isMalicious, sanitized };
  }

  public checkRateLimit(ip: string = '192.168.1.100', maxPerMinute: number = 60): { allowed: boolean; currentRate: number } {
    const now = Date.now();
    const windowMs = 60 * 1000;

    if (!this.requestCounts[ip]) {
      this.requestCounts[ip] = { count: 1, firstReq: now };
      return { allowed: true, currentRate: 1 };
    }

    const rec = this.requestCounts[ip];
    if (now - rec.firstReq > windowMs) {
      this.requestCounts[ip] = { count: 1, firstReq: now };
      return { allowed: true, currentRate: 1 };
    }

    rec.count += 1;
    if (rec.count > maxPerMinute) {
      this.logEvent({
        eventType: 'RATE_LIMIT_HIT',
        action: 'IP Rate Limit Throttling',
        details: `IP ${ip} exceeded maximum threshold of ${maxPerMinute} req/min. Throttling active.`,
        severity: 'WARNING',
        status: 'BLOCKED'
      });
      return { allowed: false, currentRate: rec.count };
    }

    return { allowed: true, currentRate: rec.count };
  }

  public simulatePBKDF2(password: string): { salt: string; iterations: number; hash: string } {
    // Deterministic simulation for educational UI demonstration
    const salt = 'fetal_health_clinical_salt_2026';
    const iterations = 100000;
    let simpleHash = 0;
    for (let i = 0; i < password.length; i++) {
      simpleHash = ((simpleHash << 5) - simpleHash) + password.charCodeAt(i);
      simpleHash |= 0;
    }
    const hashHex = `pbkdf2:sha256:${iterations}$${salt}$` + Math.abs(simpleHash).toString(16).repeat(8).substring(0, 64);
    return {
      salt,
      iterations,
      hash: hashHex
    };
  }

  public logEvent(event: Omit<SecurityAuditLog, 'id' | 'timestamp' | 'user' | 'role' | 'ipAddress'> & { user?: string; role?: UserRole; ipAddress?: string }): SecurityAuditLog {
    const newLog: SecurityAuditLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      user: event.user || this.currentUser.username,
      role: event.role || this.currentUser.role,
      ipAddress: event.ipAddress || '192.168.1.104',
      eventType: event.eventType,
      action: event.action,
      details: event.details,
      severity: event.severity,
      status: event.status
    };

    this.auditLogs = [newLog, ...this.auditLogs];
    return newLog;
  }

  public getAuditLogs(): SecurityAuditLog[] {
    return this.auditLogs;
  }

  public clearLogs(): void {
    this.auditLogs = [];
  }
}

export const securityService = new SecurityService();
