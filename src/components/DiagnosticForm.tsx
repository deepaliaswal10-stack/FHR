import React, { useState } from 'react';
import { 
  Heart, 
  Sparkles, 
  AlertCircle, 
  RotateCcw, 
  Stethoscope, 
  Sliders, 
  HelpCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { CTGFeatures, PatientDemographics, UserRole } from '../types';
import { CTG_PRESETS, PHYSIOLOGICAL_RANGES, CTGPreset } from '../data/ctgDataset';
import { securityService } from '../services/securityService';

interface DiagnosticFormProps {
  onSubmit: (demographics: PatientDemographics, features: CTGFeatures) => void;
  currentUserRole: UserRole;
  isEvaluating: boolean;
}

export const DiagnosticForm: React.FC<DiagnosticFormProps> = ({
  onSubmit,
  currentUserRole,
  isEvaluating
}) => {
  const canRun = securityService.checkPermission('RUN_DIAGNOSTIC_PREDICTION', currentUserRole);

  // Demographics state
  const [demographics, setDemographics] = useState<PatientDemographics>({
    patientId: 'P-1048',
    motherName: 'Victoria Hastings',
    age: 29,
    gestationalWeeks: 36,
    contactNumber: '+1 (555) 234-5678',
    notes: 'Routine 36-week CTG evaluation. Patient reports normal fetal movements.'
  });

  // 21 CTG feature parameters state
  const [features, setFeatures] = useState<CTGFeatures>({
    LB: 133,
    AC: 3,
    FM: 0,
    UC: 4,
    DL: 1,
    DS: 0,
    DP: 0,
    ASTV: 35,
    MSTV: 1.4,
    ALTV: 0,
    MLTV: 9.2,
    Width: 84,
    Min: 72,
    Max: 156,
    Nmax: 4,
    Nzeros: 0,
    Mode: 138,
    Mean: 135,
    Median: 137,
    Variance: 8,
    Tendency: 0
  });

  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const handleApplyPreset = (preset: CTGPreset) => {
    setSelectedPresetId(preset.id);
    setDemographics({
      patientId: preset.patientId,
      motherName: preset.patientName,
      age: preset.age,
      gestationalWeeks: preset.gestationalWeeks,
      contactNumber: '+1 (555) 019-2834',
      notes: `Imported preset: ${preset.name}. ${preset.description}`
    });
    setFeatures({ ...preset.features });
    setValidationErrors({});
    
    securityService.logEvent({
      eventType: 'DATA_ACCESS',
      action: 'Load Preset Case',
      details: `Loaded clinical preset "${preset.name}" (${preset.category}) for ${preset.patientName}`,
      severity: 'INFO',
      status: 'ALLOWED'
    });
  };

  const handleFeatureChange = (key: keyof CTGFeatures, value: string) => {
    const num = parseFloat(value);
    setFeatures(prev => ({
      ...prev,
      [key]: isNaN(num) ? 0 : num
    }));

    // Live validation against physiological bounds
    const config = PHYSIOLOGICAL_RANGES[key];
    if (config) {
      if (num < config.min || num > config.max) {
        setValidationErrors(prev => ({
          ...prev,
          [key]: `Outside clinical bounds (${config.min} - ${config.max} ${config.unit})`
        }));
      } else {
        setValidationErrors(prev => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canRun) {
      alert(`Access Forbidden: Role "${currentUserRole}" does not have permission to execute diagnostic predictions.`);
      return;
    }

    // Check for demographic completeness
    if (!demographics.patientId.trim() || !demographics.motherName.trim()) {
      alert('Please provide a valid Patient ID and Mother Name.');
      return;
    }

    // Final security check & sanitization test
    const sqliTest = securityService.testSQLInjection(demographics.patientId + ' ' + demographics.motherName);
    const xssTest = securityService.testXSS(demographics.notes || '');

    const sanitizedDemographics: PatientDemographics = {
      ...demographics,
      patientId: securityService.sanitizeInput(demographics.patientId),
      motherName: securityService.sanitizeInput(demographics.motherName),
      notes: xssTest.sanitized
    };

    onSubmit(sanitizedDemographics, features);
  };

  const renderField = (key: keyof CTGFeatures, colSpan: string = 'col-span-1') => {
    const config = PHYSIOLOGICAL_RANGES[key];
    const val = features[key];
    const hasError = !!validationErrors[key];

    return (
      <div key={key} className={`${colSpan} bg-white/[0.02] p-2.5 rounded-lg border ${hasError ? 'border-red-500/50 bg-red-500/5' : 'border-white/10'}`}>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor={`input-${key}`} className="text-xs font-medium text-white/80 flex items-center space-x-1">
            <span>{config?.label || key}</span>
            <span className="text-[10px] text-white/40 font-mono">({key})</span>
          </label>
          <span className="text-[10px] text-white/40 font-mono">
            {config?.min}–{config?.max} {config?.unit}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <input
            id={`input-${key}`}
            type="number"
            step={key === 'MSTV' || key === 'MLTV' ? '0.1' : '1'}
            value={val}
            onChange={(e) => handleFeatureChange(key, e.target.value)}
            className="w-full bg-[#05070a] px-2.5 py-1 text-xs font-mono font-semibold text-white border border-white/15 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {hasError && (
          <p className="text-[10px] text-red-400 mt-1 flex items-center space-x-1">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span>{validationErrors[key]}</span>
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* RBAC Permission Banner if restricted */}
      {!canRun && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start space-x-3 text-amber-300">
          <Lock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold">Restricted Role: </span>
            Your current role (<span className="font-semibold underline">{currentUserRole}</span>) is restricted from running live ML diagnostic evaluations. Please switch to <span className="font-semibold">Obstetrician</span> or <span className="font-semibold">Administrator</span> using the top selector to execute predictions.
          </div>
        </div>
      )}

      {/* Preset Selector Banner */}
      <div className="glass-card p-5 border border-white/10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <h2 className="text-[11px] uppercase tracking-widest text-white/50 font-semibold">Clinical CTG Benchmark Presets</h2>
          </div>
          <span className="text-[11px] text-white/40 font-mono">Verified Gold Standard Records</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CTG_PRESETS.map(preset => {
            const isSelected = selectedPresetId === preset.id;
            let badgeClass = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
            if (preset.category === 'Suspect') badgeClass = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
            if (preset.category === 'Pathological') badgeClass = 'bg-red-500/10 text-red-300 border-red-500/30';

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-600/15 ring-1 ring-blue-500/30' 
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-white truncate">{preset.name}</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${badgeClass}`}>
                    {preset.category}
                  </span>
                </div>
                <p className="text-[11px] text-white/50 line-clamp-2 leading-relaxed">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Diagnostic Form */}
      <form onSubmit={handleSubmit} className="glass-card p-6 border border-white/10 space-y-6">
        
        {/* Section 1: Patient Demographics */}
        <div>
          <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center text-[10px] font-bold">1</span>
              <h2 className="font-serif text-sm italic font-normal text-white">Maternal & Patient Information</h2>
            </div>
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Layer 6 Integrity</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="input-patientId" className="block text-xs font-medium text-white/70 mb-1">Patient ID *</label>
              <input
                id="input-patientId"
                type="text"
                required
                value={demographics.patientId}
                onChange={e => setDemographics(p => ({ ...p, patientId: e.target.value }))}
                placeholder="e.g. P-1048"
                className="w-full text-xs px-3 py-2 bg-[#05070a] text-white border border-white/15 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="input-motherName" className="block text-xs font-medium text-white/70 mb-1">Mother's Full Name *</label>
              <input
                id="input-motherName"
                type="text"
                required
                value={demographics.motherName}
                onChange={e => setDemographics(p => ({ ...p, motherName: e.target.value }))}
                placeholder="e.g. Victoria Hastings"
                className="w-full text-xs px-3 py-2 bg-[#05070a] text-white border border-white/15 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="input-age" className="block text-xs font-medium text-white/70 mb-1">Maternal Age (Years)</label>
              <input
                id="input-age"
                type="number"
                min="14"
                max="55"
                value={demographics.age}
                onChange={e => setDemographics(p => ({ ...p, age: parseInt(e.target.value) || 28 }))}
                className="w-full text-xs px-3 py-2 bg-[#05070a] text-white border border-white/15 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="input-gestationalWeeks" className="block text-xs font-medium text-white/70 mb-1">Gestational Age (Weeks)</label>
              <input
                id="input-gestationalWeeks"
                type="number"
                min="20"
                max="44"
                value={demographics.gestationalWeeks}
                onChange={e => setDemographics(p => ({ ...p, gestationalWeeks: parseInt(e.target.value) || 36 }))}
                className="w-full text-xs px-3 py-2 bg-[#05070a] text-white border border-white/15 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: FHR Baseline & Uterine Activity */}
        <div>
          <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center text-[10px] font-bold">2</span>
              <h2 className="font-serif text-sm italic font-normal text-white">Baseline Rate & Activity Parameters</h2>
            </div>
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Cardiotocographic Signals</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {renderField('LB')}
            {renderField('AC')}
            {renderField('FM')}
            {renderField('UC')}
          </div>
        </div>

        {/* Section 3: Heart Rate Variability & Decelerations */}
        <div>
          <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center text-[10px] font-bold">3</span>
              <h2 className="font-serif text-sm italic font-normal text-white">Variability Measures & Decelerations</h2>
            </div>
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Short/Long Term Indices</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {renderField('ASTV')}
            {renderField('MSTV')}
            {renderField('ALTV')}
            {renderField('MLTV')}
            {renderField('DL')}
            {renderField('DS')}
            {renderField('DP')}
          </div>
        </div>

        {/* Section 4: FHR Histogram Statistics */}
        <div>
          <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center text-[10px] font-bold">4</span>
              <h2 className="font-serif text-sm italic font-normal text-white">Histogram Distribution & Morphology</h2>
            </div>
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Statistical Dispersion Metrics</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {renderField('Width')}
            {renderField('Min')}
            {renderField('Max')}
            {renderField('Nmax')}
            {renderField('Nzeros')}
            {renderField('Mode')}
            {renderField('Mean')}
            {renderField('Median')}
            {renderField('Variance')}
            {renderField('Tendency')}
          </div>
        </div>

        {/* Section 5: Clinical Notes (Sanitized via XSS filter) */}
        <div>
          <label htmlFor="input-notes" className="block text-xs font-medium text-white/70 mb-1">
            Clinical Notes & Observations (Sanitized via Layer 9 Anti-XSS Engine)
          </label>
          <textarea
            id="input-notes"
            rows={2}
            value={demographics.notes}
            onChange={e => setDemographics(p => ({ ...p, notes: e.target.value }))}
            placeholder="Enter clinical examination notes..."
            className="w-full text-xs px-3 py-2 bg-[#05070a] text-white border border-white/15 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              setFeatures({
                LB: 133, AC: 3, FM: 0, UC: 4, DL: 1, DS: 0, DP: 0,
                ASTV: 35, MSTV: 1.4, ALTV: 0, MLTV: 9.2, Width: 84,
                Min: 72, Max: 156, Nmax: 4, Nzeros: 0, Mode: 138,
                Mean: 135, Median: 137, Variance: 8, Tendency: 0
              });
              setValidationErrors({});
            }}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-medium text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            id="btn-evaluate-ctg"
            type="submit"
            disabled={isEvaluating || !canRun}
            className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-semibold tracking-wide shadow-sm transition-all ${
              canRun && !isEvaluating
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20 cursor-pointer'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>{isEvaluating ? 'Executing Layer 8 ML Inference...' : 'Evaluate Cardiotocogram (Layer 8)'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};
