import React from 'react';
import { 
  CheckCircle, 
  AlertTriangle, 
  AlertOctagon, 
  ShieldCheck, 
  Download, 
  Share2, 
  FileText,
  Activity,
  Heart,
  TrendingUp
} from 'lucide-react';
import { DiagnosticRecord, FetalHealthClass } from '../types';
import { PredictionOutput } from '../services/predictionModel';

interface PredictionResultCardProps {
  record: DiagnosticRecord;
  evaluation: PredictionOutput;
  onNewDiagnostic: () => void;
}

export const PredictionResultCard: React.FC<PredictionResultCardProps> = ({
  record,
  evaluation,
  onNewDiagnostic
}) => {
  const getTheme = (cls: FetalHealthClass) => {
    switch (cls) {
      case 'Normal':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
          text: 'text-white',
          subtext: 'text-emerald-300/80',
          border: 'border-emerald-500/30',
          progressBar: 'bg-emerald-500',
          icon: <CheckCircle className="w-8 h-8 text-emerald-400" />,
          title: 'Normal Cardiotocographic Pattern',
          subtitle: 'Physiological fetal state with appropriate variability and reactivity.'
        };
      case 'Suspect':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30',
          badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
          text: 'text-white',
          subtext: 'text-amber-300/80',
          border: 'border-amber-500/30',
          progressBar: 'bg-amber-500',
          icon: <AlertTriangle className="w-8 h-8 text-amber-400" />,
          title: 'Suspect CTG Pattern (Equivocal)',
          subtitle: 'Atypical reactivity or variability. Requires enhanced surveillance.'
        };
      case 'Pathological':
        return {
          bg: 'bg-red-500/10 border-red-500/30',
          badge: 'bg-red-500/20 text-red-300 border border-red-500/30',
          text: 'text-white',
          subtext: 'text-red-300/80',
          border: 'border-red-500/30',
          progressBar: 'bg-red-500',
          icon: <AlertOctagon className="w-8 h-8 text-red-400" />,
          title: 'Pathological CTG Pattern (Critical Distress)',
          subtitle: 'Abnormal fetal heart rate dynamics indicating risk of hypoxia/acidemia.'
        };
    }
  };

  const theme = getTheme(evaluation.predictionClass);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="glass-card rounded-2xl border border-white/10 shadow-sm overflow-hidden space-y-6 p-6">
      
      {/* Top Status Header */}
      <div className={`p-5 rounded-xl border ${theme.bg} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div className="flex items-start space-x-4">
          <div className="p-2.5 bg-[#05070a]/60 rounded-xl border border-white/10">
            {theme.icon}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${theme.badge}`}>
                {evaluation.predictionClass} Fetal Health
              </span>
              <span className="text-xs text-white/50 font-mono">Patient: {record.patientId}</span>
            </div>
            <h2 className={`text-xl font-serif italic mt-1.5 ${theme.text}`}>{theme.title}</h2>
            <p className={`text-xs mt-0.5 font-sans ${theme.subtext}`}>{theme.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-col items-end justify-center bg-[#05070a]/80 backdrop-blur-xs px-4 py-2.5 rounded-xl border border-white/10">
          <span className="text-[10px] uppercase font-mono tracking-wider text-white/40 font-medium">Confidence Score</span>
          <div className="text-2xl font-light tracking-tight text-white font-sans">{evaluation.confidenceScore}%</div>
          <span className="text-[10px] text-white/40 font-mono">Random Forest Ensemble</span>
        </div>
      </div>

      {/* Grid: Probability Distribution & Key Risk Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Multiclass Probability Vector */}
        <div className="bg-white/[0.02] p-5 rounded-xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-white/60 flex items-center space-x-2">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              <span>Multi-Class Probability Distribution</span>
            </h3>
            <span className="text-[10px] font-mono text-white/40">Sum = 100%</span>
          </div>

          <div className="space-y-3.5 pt-1">
            {/* Normal */}
            <div>
              <div className="flex justify-between text-xs font-medium text-white/80 mb-1.5">
                <span>Class 1: Normal (Physiological)</span>
                <span className="font-mono text-emerald-400">{evaluation.classProbabilities.Normal}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700" 
                  style={{ width: `${evaluation.classProbabilities.Normal}%` }}
                />
              </div>
            </div>

            {/* Suspect */}
            <div>
              <div className="flex justify-between text-xs font-medium text-white/80 mb-1.5">
                <span>Class 2: Suspect (Equivocal)</span>
                <span className="font-mono text-amber-400">{evaluation.classProbabilities.Suspect}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500 rounded-full transition-all duration-700" 
                  style={{ width: `${evaluation.classProbabilities.Suspect}%` }}
                />
              </div>
            </div>

            {/* Pathological */}
            <div>
              <div className="flex justify-between text-xs font-medium text-white/80 mb-1.5">
                <span>Class 3: Pathological (Distress)</span>
                <span className="font-mono text-red-400">{evaluation.classProbabilities.Pathological}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 rounded-full transition-all duration-700" 
                  style={{ width: `${evaluation.classProbabilities.Pathological}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Explainable AI Risk Triggers & SHAP Impacts */}
        <div className="bg-white/[0.02] p-5 rounded-xl border border-white/10 space-y-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-widest text-white/60 flex items-center space-x-2">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span>Physiological Factors & Feature Weights</span>
          </h3>

          <div className="space-y-2 pt-1">
            {evaluation.keyRiskFactors.map((factor, idx) => (
              <div key={idx} className="text-xs text-white/90 bg-white/[0.03] p-2.5 rounded-lg border border-white/5 flex items-start space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                <span className="font-sans leading-relaxed">{factor}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Clinical Recommendation Box */}
      <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30">
        <h3 className="text-[11px] font-semibold uppercase tracking-widest text-blue-400 mb-1.5 flex items-center space-x-1.5">
          <FileText className="w-4 h-4 text-blue-400" />
          <span>FIGO/ACOG Guideline Clinical Recommendation</span>
        </h3>
        <p className="text-xs text-blue-100 leading-relaxed font-sans">
          {evaluation.clinicalRecommendation}
        </p>
      </div>

      {/* Patient & Practitioner Summary Metadata */}
      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white/60 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Mother Name</span>
          <span className="font-medium text-white">{record.patientName} ({record.age}y)</span>
        </div>
        <div>
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Gestational Age</span>
          <span className="font-medium text-white">{record.gestationalWeeks} Weeks</span>
        </div>
        <div>
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Clinician</span>
          <span className="font-medium text-white">{record.recordedBy}</span>
        </div>
        <div>
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Timestamp</span>
          <span className="font-medium text-white font-mono">{record.timestamp}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onNewDiagnostic}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white/80 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
        >
          Evaluate Another Tracing
        </button>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/15 hover:bg-white/10 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Print Clinical PDF</span>
          </button>
          
          <div className="flex items-center space-x-1.5 text-[11px] text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-xl border border-emerald-500/20 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Persisted to SQLite • Signed by Layer 9</span>
          </div>
        </div>
      </div>

    </div>
  );
};
