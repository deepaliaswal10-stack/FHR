import React, { useState } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Key, 
  UserCheck, 
  Terminal, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Filter,
  FileCheck,
  Cpu,
  Fingerprint
} from 'lucide-react';
import { User, UserRole, SecurityAuditLog, SecuritySeverity } from '../types';
import { securityService, RBAC_POLICIES, DEFAULT_USERS } from '../services/securityService';

interface SecurityConsoleProps {
  currentUser: User;
  onRoleChange: (role: UserRole) => void;
}

export const SecurityConsole: React.FC<SecurityConsoleProps> = ({
  currentUser,
  onRoleChange
}) => {
  const [logs, setLogs] = useState<SecurityAuditLog[]>(securityService.getAuditLogs());
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [csrfToken, setCsrfToken] = useState<string>(securityService.getCSRFToken());

  // Interactive Test Lab States
  const [sqliInput, setSqliInput] = useState<string>("' OR '1'='1' --");
  const [sqliResult, setSqliResult] = useState<{ isMalicious: boolean; sanitized: string; patternsMatched: string[] } | null>(null);

  const [xssInput, setXssInput] = useState<string>('<script>alert("Hostile Payload")</script><b>Normal Note</b>');
  const [xssResult, setXssResult] = useState<{ isMalicious: boolean; sanitized: string } | null>(null);

  const [passwordInput, setPasswordInput] = useState<string>('ClinicalPass@2026!');
  const [pbkdf2Result, setPbkdf2Result] = useState<{ salt: string; iterations: number; hash: string } | null>(null);

  const [rateLimitCounter, setRateLimitCounter] = useState<number>(1);
  const [rateLimitBlocked, setRateLimitBlocked] = useState<boolean>(false);

  const refreshLogs = () => {
    setLogs([...securityService.getAuditLogs()]);
  };

  const handleTestSQLi = () => {
    const res = securityService.testSQLInjection(sqliInput);
    setSqliResult(res);
    refreshLogs();
  };

  const handleTestXSS = () => {
    const res = securityService.testXSS(xssInput);
    setXssResult(res);
    refreshLogs();
  };

  const handleGeneratePBKDF2 = () => {
    const res = securityService.simulatePBKDF2(passwordInput);
    setPbkdf2Result(res);
    securityService.logEvent({
      eventType: 'AUTHENTICATION',
      action: 'PBKDF2 Key Derivation',
      details: `Generated salted SHA-256 hash (${res.iterations} rounds) for credential storage`,
      severity: 'INFO',
      status: 'VERIFIED'
    });
    refreshLogs();
  };

  const handleRegenCSRF = () => {
    const newToken = securityService.regenerateCSRFToken();
    setCsrfToken(newToken);
    securityService.logEvent({
      eventType: 'CSRF_VALIDATION',
      action: 'CSRF Token Rotation',
      details: 'Rotated cryptographically secure anti-forgery token in session header',
      severity: 'INFO',
      status: 'VERIFIED'
    });
    refreshLogs();
  };

  const handleTriggerRateLimit = () => {
    const res = securityService.checkRateLimit('192.168.1.199', 5); // set low threshold for instant demo
    setRateLimitCounter(res.currentRate);
    setRateLimitBlocked(!res.allowed);
    refreshLogs();
  };

  const filteredLogs = logs.filter(log => {
    if (filterSeverity === 'ALL') return true;
    return log.severity === filterSeverity;
  });

  const getSeverityBadge = (sev: SecuritySeverity) => {
    switch (sev) {
      case 'SUCCESS': return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'INFO': return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'WARNING': return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'CRITICAL': return 'bg-red-500/10 text-red-300 border-red-500/30';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="glass-card p-6 md:p-8 bg-gradient-to-r from-blue-950/40 via-[#0a0f1d] to-[#05070a] border border-white/10 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 font-semibold">Zero-Trust Architecture Layer 9</span>
                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Active & Enforcing
                </span>
              </div>
              <h1 className="font-serif text-2xl italic text-white">Security & Governance Console</h1>
              <p className="text-xs text-white/50 max-w-2xl mt-1.5 font-sans leading-relaxed">
                Zero-trust healthcare cybersecurity layer managing Role-Based Access Control (RBAC), PBKDF2:SHA-256 credential hashing, parameterized SQL execution, HTML entity sanitization, and immutable audit logs.
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center space-x-4 bg-white/[0.03] p-3.5 rounded-xl border border-white/10 shrink-0">
            <div className="text-center px-2">
              <div className="text-xl font-light text-emerald-400 font-sans">100k</div>
              <div className="text-[10px] text-white/40 font-mono">PBKDF2 Rounds</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center px-2">
              <div className="text-xl font-light text-blue-400 font-sans">5 Roles</div>
              <div className="text-[10px] text-white/40 font-mono">RBAC Matrix</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center px-2">
              <div className="text-xl font-light text-purple-400 font-sans">{logs.length}</div>
              <div className="text-[10px] text-white/40 font-mono">Audit Events</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: RBAC Matrix & Role Evaluator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: RBAC Permission Matrix (7 cols) */}
        <div className="lg:col-span-7 glass-card p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-blue-400" />
              <h2 className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
                Layer 9.4: Role-Based Access Control (RBAC) Matrix
              </h2>
            </div>
            <span className="text-[11px] text-white/40 font-mono">Active: <strong className="text-blue-400">{currentUser.role}</strong></span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-white/40">
                  <th className="py-2.5 px-3 font-semibold">Protected Clinical Action</th>
                  <th className="py-2.5 px-2 text-center font-semibold">Admin</th>
                  <th className="py-2.5 px-2 text-center font-semibold">OB/GYN</th>
                  <th className="py-2.5 px-2 text-center font-semibold">Nurse</th>
                  <th className="py-2.5 px-2 text-center font-semibold">Research</th>
                  <th className="py-2.5 px-2 text-center font-semibold">Active User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {RBAC_POLICIES.map(policy => {
                  const hasAdmin = policy.allowedRoles.includes('Administrator');
                  const hasOb = policy.allowedRoles.includes('Obstetrician') || policy.allowedRoles.includes('Gynecologist');
                  const hasNurse = policy.allowedRoles.includes('Nurse Practitioner');
                  const hasResearch = policy.allowedRoles.includes('Researcher');
                  const hasCurrent = policy.allowedRoles.includes(currentUser.role);

                  return (
                    <tr key={policy.action} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-white font-mono text-[11px]">{policy.action}</div>
                        <div className="text-[10px] text-white/40 font-sans">{policy.description}</div>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {hasAdmin ? <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /> : <XCircle className="w-4 h-4 text-white/20 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {hasOb ? <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /> : <XCircle className="w-4 h-4 text-white/20 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {hasNurse ? <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /> : <XCircle className="w-4 h-4 text-white/20 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        {hasResearch ? <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" /> : <XCircle className="w-4 h-4 text-white/20 mx-auto" />}
                      </td>
                      <td className="py-2.5 px-2 text-center bg-blue-500/5">
                        {hasCurrent ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                            GRANTED
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/10 text-red-300 border border-red-500/20">
                            DENIED
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Security Verification & Defense Simulator (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* CSRF Session Token */}
          <div className="glass-card p-5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-white/70 flex items-center space-x-1.5">
                <Key className="w-3.5 h-3.5 text-blue-400" />
                <span>Anti-CSRF Session Token (Layer 9.5)</span>
              </span>
              <button
                type="button"
                onClick={handleRegenCSRF}
                className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center space-x-1 font-semibold transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Rotate</span>
              </button>
            </div>
            <div className="bg-[#05070a] text-emerald-400 p-2.5 rounded-lg font-mono text-[11px] break-all border border-white/10">
              {csrfToken}
            </div>
          </div>

          {/* PBKDF2 Password Hashing Test */}
          <div className="glass-card p-5 border border-white/10 space-y-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-white/70 flex items-center space-x-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-blue-400" />
              <span>PBKDF2 Password Hashing (Layer 9.3)</span>
            </span>
            <div className="flex space-x-2">
              <input
                type="text"
                aria-label="Password to Hash"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                placeholder="Enter clinical password"
                className="w-full text-xs px-3 py-1.5 bg-[#05070a] text-white border border-white/15 rounded-lg font-mono focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleGeneratePBKDF2}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors shrink-0"
              >
                Hash
              </button>
            </div>
            {pbkdf2Result && (
              <div className="p-2.5 bg-[#05070a] rounded-lg border border-white/10 text-[10px] font-mono text-white/70 break-all space-y-1">
                <div><span className="font-bold text-white">Iterations:</span> {pbkdf2Result.iterations}</div>
                <div><span className="font-bold text-white">Hash:</span> {pbkdf2Result.hash}</div>
              </div>
            )}
          </div>

          {/* Injection Defense Lab */}
          <div className="glass-card p-5 border border-white/10 space-y-3.5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-white/70 flex items-center space-x-1.5">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              <span>Vulnerability Neutralization Lab</span>
            </span>

            {/* SQL Injection test */}
            <div>
              <label className="block text-[11px] font-medium text-white/60 mb-1">
                Layer 9.6: SQL Injection Protection Test
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  aria-label="SQL Injection Input"
                  value={sqliInput}
                  onChange={e => setSqliInput(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 bg-[#05070a] text-white border border-white/15 rounded font-mono focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleTestSQLi}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded transition-colors shrink-0"
                >
                  Test SQLi
                </button>
              </div>
              {sqliResult && (
                <div className={`mt-1.5 p-2 rounded text-[11px] font-sans ${sqliResult.isMalicious ? 'bg-red-500/10 text-red-300 border border-red-500/30' : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'}`}>
                  {sqliResult.isMalicious ? '⚠️ SQL Injection Attempt Neutralized by Layer 9 Parser' : '✅ Clean Parameterized Query'}
                </div>
              )}
            </div>

            {/* XSS Sanitization test */}
            <div>
              <label className="block text-[11px] font-medium text-white/60 mb-1">
                Layer 9.7: XSS Sanitizer Test
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  aria-label="XSS HTML Input"
                  value={xssInput}
                  onChange={e => setXssInput(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 bg-[#05070a] text-white border border-white/15 rounded font-mono focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleTestXSS}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded transition-colors shrink-0"
                >
                  Test XSS
                </button>
              </div>
              {xssResult && (
                <div className="mt-1.5 p-2 bg-[#05070a] rounded text-[10px] font-mono text-white/80 border border-white/10 break-all">
                  <span className="font-bold text-amber-400">Sanitized Output:</span> {xssResult.sanitized}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* Layer 9.10: Live Immutable Audit Trail */}
      <div className="glass-card p-6 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-blue-400" />
            <div>
              <h2 className="font-serif text-base italic text-white">
                Security & Diagnostic Audit Trail (Layer 9.10)
              </h2>
              <p className="text-[11px] text-white/40 font-sans">Tamper-evident log of all access, inferences, and security events</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-3.5 h-3.5 text-white/40" />
            <select
              aria-label="Filter Audit Logs by Severity"
              value={filterSeverity}
              onChange={e => setFilterSeverity(e.target.value)}
              className="text-xs border border-white/15 rounded-lg px-2.5 py-1.5 bg-[#05070a] text-white"
            >
              <option value="ALL">All Severities</option>
              <option value="SUCCESS">Success</option>
              <option value="INFO">Info</option>
              <option value="WARNING">Warning</option>
              <option value="CRITICAL">Critical</option>
            </select>

            <button
              type="button"
              onClick={refreshLogs}
              className="p-1.5 text-white/50 hover:text-white border border-white/15 rounded-lg hover:bg-white/5 transition-colors"
              title="Refresh Logs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-white/[0.02] text-white/40 border-b border-white/10 font-mono text-[10px] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-semibold">Event ID & Time</th>
                <th className="py-2.5 px-2 font-semibold">Category</th>
                <th className="py-2.5 px-2 font-semibold">User & Role</th>
                <th className="py-2.5 px-2 font-semibold">IP Origin</th>
                <th className="py-2.5 px-3 font-semibold">Action & Security Details</th>
                <th className="py-2.5 px-2 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="font-mono font-bold text-white">{log.id}</div>
                    <div className="text-[10px] text-white/40 font-mono">{log.timestamp}</div>
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/70 border border-white/10">
                      {log.eventType}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <div className="font-medium text-white">{log.user}</div>
                    <div className="text-[10px] text-white/40">{log.role}</div>
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-white/50">
                    {log.ipAddress}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-white">{log.action}</div>
                    <div className="text-[11px] text-white/50 font-sans">{log.details}</div>
                  </td>
                  <td className="py-2.5 px-2 text-center whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${getSeverityBadge(log.severity)}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
