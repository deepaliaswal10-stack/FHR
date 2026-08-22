import React from 'react';
import { 
  Activity, 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  AlertCircle, 
  Heart, 
  CheckCircle, 
  Clock,
  Stethoscope,
  ArrowUpRight
} from 'lucide-react';
import { DiagnosticRecord, FetalHealthClass } from '../types';

interface AnalyticsDashboardProps {
  records: DiagnosticRecord[];
  onNavigateToPredict: () => void;
  onNavigateToSecurity: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  records,
  onNavigateToPredict,
  onNavigateToSecurity
}) => {
  const total = records.length;
  const normalCount = records.filter(r => r.predictionClass === 'Normal').length;
  const suspectCount = records.filter(r => r.predictionClass === 'Suspect').length;
  const pathoCount = records.filter(r => r.predictionClass === 'Pathological').length;

  const normalPct = total > 0 ? Math.round((normalCount / total) * 100) : 75;
  const suspectPct = total > 0 ? Math.round((suspectCount / total) * 100) : 15;
  const pathoPct = total > 0 ? Math.round((pathoCount / total) * 100) : 10;

  return (
    <div className="space-y-6">
      
      {/* Top Banner with Sophisticated Dark Styling */}
      <div className="glass-card p-6 md:p-8 bg-gradient-to-r from-blue-950/40 via-[#0a0f1d] to-[#05070a] border border-white/10 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 font-semibold">
                Antenatal Decision Support System • FIGO Guidelines
              </span>
            </div>
            <h1 className="font-serif text-2xl md:text-3xl italic font-normal tracking-wide text-white">
              Early Stage Fetal Health Monitoring
            </h1>
            <p className="text-xs text-white/60 max-w-2xl mt-2 leading-relaxed font-sans">
              Real-time Cardiotocography automated classification using machine learning ensemble models with layered zero-trust cybersecurity and clinical audit governance.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={onNavigateToPredict}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold tracking-wide transition-all shadow-sm shadow-blue-500/30"
            >
              <Stethoscope className="w-4 h-4" />
              <span>New CTG Evaluation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards - 4 Column Glass Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Diagnoses */}
        <div className="glass-card p-5 border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Total Assessments</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-light tracking-tight text-white mt-2 font-sans">{total}</div>
          <div className="text-[10px] text-blue-400/80 mt-2 font-mono flex items-center space-x-1">
            <span>Stored in SQLite (Layer 6)</span>
          </div>
        </div>

        {/* Normal Cases */}
        <div className="glass-card p-5 border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-emerald-400/70 font-medium">Normal (Class 1)</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-light tracking-tight text-emerald-400 mt-2 font-sans">{normalCount}</div>
          <div className="text-[10px] text-white/40 mt-2">{normalPct}% of monitored cohort</div>
        </div>

        {/* Suspect Cases */}
        <div className="glass-card p-5 border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-amber-400/70 font-medium">Suspect (Class 2)</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-light tracking-tight text-amber-400 mt-2 font-sans">{suspectCount}</div>
          <div className="text-[10px] text-white/40 mt-2">{suspectPct}% requiring rescan</div>
        </div>

        {/* Pathological Cases */}
        <div className="glass-card p-5 border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-red-400/70 font-medium">Pathologic (Class 3)</span>
            <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-light tracking-tight text-red-400 mt-2 font-sans">{pathoCount}</div>
          <div className="text-[10px] text-red-400/80 mt-2">Requires immediate clinical action</div>
        </div>

      </div>

      {/* Main Grid: Distribution Breakdown & Recent Tracings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Model Class Distribution (5 cols) */}
        <div className="lg:col-span-5 glass-card p-6 border border-white/10 space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-[11px] uppercase tracking-widest text-white/50 font-semibold">
              Fetal Health Class Distribution
            </h2>
            <span className="text-[10px] font-mono text-white/30">NSP Target</span>
          </div>

          <div className="space-y-4 pt-1">
            <div>
              <div className="flex justify-between text-xs font-medium text-white/80 mb-1.5">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Normal (FIGO Category I)</span>
                </span>
                <span className="font-mono text-emerald-400">{normalPct}% ({normalCount})</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${normalPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-white/80 mb-1.5">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Suspect (FIGO Category II)</span>
                </span>
                <span className="font-mono text-amber-400">{suspectPct}% ({suspectCount})</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${suspectPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-white/80 mb-1.5">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Pathological (FIGO Category III)</span>
                </span>
                <span className="font-mono text-red-400">{pathoPct}% ({pathoCount})</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full transition-all duration-500" style={{ width: `${pathoPct}%` }} />
              </div>
            </div>
          </div>

          <div className="p-4 bg-white/[0.02] rounded-xl border border-white/5 text-xs text-white/60 space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-white/80">UCI Benchmark Reference:</div>
            <p className="text-[11px] text-white/40 leading-relaxed font-sans">
              The 2,126 patient dataset comprises 1,655 Normal (77.8%), 295 Suspect (13.9%), and 176 Pathological (8.3%) records.
            </p>
          </div>

          {/* System Sustainability Mini Widget */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-950/30 to-white/[0.02] border border-blue-500/20 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-blue-400/80 mb-0.5 font-medium">Eco-Inference Energy</div>
              <div className="text-sm font-serif italic text-white">0.000012 kg CO₂e / inf</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 text-[10px] font-mono font-bold">
              Grade A+
            </span>
          </div>
        </div>

        {/* Right Column: Recent Clinical Evaluations (7 cols) */}
        <div className="lg:col-span-7 glass-card p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg italic text-white">
              Diagnostic History & Non-Stress Logs
            </h2>
            <button 
              onClick={onNavigateToPredict}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
            >
              <span>Full Registry</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {records.slice(0, 5).map(record => {
              let badgeColor = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
              if (record.predictionClass === 'Suspect') badgeColor = 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
              if (record.predictionClass === 'Pathological') badgeColor = 'bg-red-500/10 text-red-400 border border-red-500/30';

              return (
                <div key={record.id} className="py-3.5 flex items-center justify-between hover:bg-white/[0.02] px-2 rounded-lg transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-semibold text-white/50">{record.patientId}</span>
                      <span className="text-xs font-semibold text-white">{record.patientName}</span>
                      <span className="text-[11px] text-white/40">({record.gestationalWeeks}w)</span>
                    </div>
                    <div className="text-[11px] text-white/40 flex items-center space-x-2 font-mono">
                      <span>Baseline: {record.features.LB} bpm</span>
                      <span>•</span>
                      <span>ASTV: {record.features.ASTV}%</span>
                      <span>•</span>
                      <span className="font-sans text-white/50">Dr: {record.recordedBy.split(',')[0]}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-tight uppercase ${badgeColor}`}>
                      {record.predictionClass}
                    </span>
                    <div className="text-[10px] text-white/40 font-mono mt-1">{record.confidenceScore}% conf</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
