import React from 'react';
import { 
  Activity, 
  ShieldCheck, 
  Layers, 
  Database, 
  Clock, 
  UserCheck, 
  Sparkles,
  BarChart3,
  Stethoscope
} from 'lucide-react';
import { User, UserRole } from '../types';
import { securityService } from '../services/securityService';

interface NavbarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  currentUser: User;
  onRoleChange: (role: UserRole) => void;
  diagnosticCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onSelectView,
  currentUser,
  onRoleChange,
  diagnosticCount
}) => {
  const roles: UserRole[] = ['Obstetrician', 'Administrator', 'Gynecologist', 'Nurse Practitioner', 'Researcher'];

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'Administrator': return 'bg-purple-500/10 text-purple-300 border-purple-500/30';
      case 'Obstetrician': return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'Gynecologist': return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'Nurse Practitioner': return 'bg-teal-500/10 text-teal-300 border-teal-500/30';
      case 'Researcher': return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#05070a]/95 backdrop-blur-md border-b border-white/10">
      {/* Top Banner / System Identifier */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectView('dashboard')}>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45 flex items-center justify-center">
                <Activity className="w-2.5 h-2.5 -rotate-45" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif text-xl italic tracking-wide text-white">
                  FetalHealth
                  <span className="font-sans font-normal text-xs text-white/40 ml-2 not-italic tracking-wider uppercase">
                    v4.2 PRO
                  </span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  9-Layer System
                </span>
              </div>
              <p className="text-[11px] text-white/40 hidden md:block">Sustainable Cardiotocography Decision Support Framework</p>
            </div>
          </div>

          {/* Quick Stats & Security Badge */}
          <div className="flex items-center space-x-4">
            
            {/* Security Status Indicator */}
            <div 
              onClick={() => onSelectView('security')} 
              className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium cursor-pointer hover:bg-emerald-500/20 transition-colors"
              title="Layer 9 Security: PBKDF2 Active, CSRF Verified, RBAC Enforced"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] tracking-wide">Layer 9 Security Active</span>
            </div>

            {/* Role & Persona Switcher */}
            <div className="flex items-center space-x-2 bg-white/[0.03] p-1.5 rounded-xl border border-white/10">
              <div className="hidden lg:block text-right pr-1">
                <div className="text-xs font-semibold text-white/90 leading-none">{currentUser.fullName}</div>
                <div className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5">{currentUser.department.split(' ')[0]}</div>
              </div>
              
              <select
                aria-label="Switch User Role"
                value={currentUser.role}
                onChange={(e) => {
                  const role = e.target.value as UserRole;
                  securityService.switchUserByRole(role);
                  onRoleChange(role);
                }}
                className={`text-xs font-medium px-2.5 py-1 rounded-lg border bg-[#0a0d14] focus:ring-1 focus:ring-blue-500 focus:outline-none cursor-pointer ${getRoleBadgeColor(currentUser.role)}`}
              >
                {roles.map(r => (
                  <option key={r} value={r} className="bg-[#0b0f17] text-white">Role: {r}</option>
                ))}
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-[#05070a] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-2 py-1.5 overflow-x-auto no-scrollbar">
            
            <button
              id="nav-btn-dashboard"
              onClick={() => onSelectView('dashboard')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                currentView === 'dashboard'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Clinical Dashboard</span>
            </button>

            <button
              id="nav-btn-predict"
              onClick={() => onSelectView('predict')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                currentView === 'predict'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>New CTG Diagnostic</span>
            </button>

            <button
              id="nav-btn-history"
              onClick={() => onSelectView('history')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                currentView === 'history'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Clinical Logs</span>
              {diagnosticCount > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                  currentView === 'history' ? 'bg-blue-500/30 text-blue-300' : 'bg-white/10 text-white/60'
                }`}>
                  {diagnosticCount}
                </span>
              )}
            </button>

            <button
              id="nav-btn-security"
              onClick={() => onSelectView('security')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                currentView === 'security'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Layer 9 Security & RBAC</span>
            </button>

            <button
              id="nav-btn-architecture"
              onClick={() => onSelectView('architecture')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                currentView === 'architecture'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>9 Layers Architecture & Code</span>
            </button>

            <button
              id="nav-btn-dataset"
              onClick={() => onSelectView('dataset')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                currentView === 'dataset'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>UCI CTG Dataset</span>
            </button>

          </nav>
        </div>
      </div>
    </header>
  );
};
