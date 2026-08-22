import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Navbar } from './components/Navbar';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { DiagnosticForm } from './components/DiagnosticForm';
import { PredictionResultCard } from './components/PredictionResultCard';
import { SecurityConsole } from './components/SecurityConsole';
import { ArchitectureViewer } from './components/ArchitectureViewer';
import { HistoryLogs } from './components/HistoryLogs';
import { DatasetExplorer } from './components/DatasetExplorer';
import { 
  DiagnosticRecord, 
  PatientDemographics, 
  CTGFeatures, 
  UserRole, 
  User 
} from './types';
import { evaluateCTG, PredictionOutput } from './services/predictionModel';
import { securityService, DEFAULT_USERS } from './services/securityService';

export const INITIAL_RECORDS: DiagnosticRecord[] = [
  {
    id: 101,
    patientId: 'P-1002',
    patientName: 'Sarah Jenkins',
    age: 28,
    gestationalWeeks: 34,
    features: {
      LB: 132, AC: 4, FM: 0, UC: 4, DL: 2, DS: 0, DP: 0,
      ASTV: 17, MSTV: 2.1, ALTV: 0, MLTV: 10.4, Width: 130,
      Min: 68, Max: 198, Nmax: 6, Nzeros: 1, Mode: 141,
      Mean: 136, Median: 140, Variance: 12, Tendency: 0
    },
    predictionClass: 'Normal',
    confidenceScore: 96.4,
    classProbabilities: { Normal: 96.4, Suspect: 2.8, Pathological: 0.8 },
    keyRiskFactors: ['Optimal baseline (132 bpm) with healthy accelerations and normal short-term variability'],
    recordedBy: 'Dr. Jane Thorne, MD',
    role: 'Obstetrician',
    timestamp: '2026-08-22 07:52:19'
  },
  {
    id: 102,
    patientId: 'P-1001',
    patientName: 'Maria Rodriguez',
    age: 34,
    gestationalWeeks: 36,
    features: {
      LB: 120, AC: 0, FM: 0, UC: 0, DL: 0, DS: 0, DP: 0,
      ASTV: 73, MSTV: 0.5, ALTV: 43, MLTV: 2.4, Width: 64,
      Min: 62, Max: 126, Nmax: 2, Nzeros: 0, Mode: 120,
      Mean: 137, Median: 121, Variance: 73, Tendency: 1
    },
    predictionClass: 'Suspect',
    confidenceScore: 84.1,
    classProbabilities: { Normal: 11.2, Suspect: 84.1, Pathological: 4.7 },
    keyRiskFactors: ['Critical ASTV (73%) > 70% threshold', 'Moderate ALTV (43%)', 'Non-reactive tracing (Zero accelerations)'],
    recordedBy: 'Dr. Jane Thorne, MD',
    role: 'Obstetrician',
    timestamp: '2026-08-21 14:20:05'
  },
  {
    id: 103,
    patientId: 'P-1006',
    patientName: 'Rachel Green',
    age: 29,
    gestationalWeeks: 39,
    features: {
      LB: 134, AC: 1, FM: 0, UC: 10, DL: 9, DS: 0, DP: 2,
      ASTV: 26, MSTV: 5.9, ALTV: 0, MLTV: 0, Width: 150,
      Min: 50, Max: 200, Nmax: 5, Nzeros: 3, Mode: 76,
      Mean: 107, Median: 107, Variance: 170, Tendency: 0
    },
    predictionClass: 'Pathological',
    confidenceScore: 94.2,
    classProbabilities: { Normal: 2.1, Suspect: 3.7, Pathological: 94.2 },
    keyRiskFactors: ['Multiple Prolonged Decelerations (DP=2)', 'Frequent light decelerations (DL=9)', 'High FHR dispersion (Variance=170)'],
    recordedBy: 'Dr. Marcus Vance, FACOG',
    role: 'Gynecologist',
    timestamp: '2026-08-21 10:15:32'
  }
];

export default function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [currentUser, setCurrentUser] = useState<User>(securityService.getCurrentUser());
  const [records, setRecords] = useState<DiagnosticRecord[]>(INITIAL_RECORDS);
  const [activeRecord, setActiveRecord] = useState<DiagnosticRecord | null>(null);
  const [activeEvaluation, setActiveEvaluation] = useState<PredictionOutput | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  const handleRoleChange = (role: UserRole) => {
    const updated = securityService.switchUserByRole(role);
    setCurrentUser(updated);
  };

  const handleRunDiagnostic = (demographics: PatientDemographics, features: CTGFeatures) => {
    setIsEvaluating(true);

    setTimeout(() => {
      const evaluation = evaluateCTG(features);
      
      const newRecord: DiagnosticRecord = {
        id: Date.now(),
        patientId: demographics.patientId,
        patientName: demographics.motherName,
        age: demographics.age,
        gestationalWeeks: demographics.gestationalWeeks,
        features,
        predictionClass: evaluation.predictionClass,
        confidenceScore: evaluation.confidenceScore,
        classProbabilities: evaluation.classProbabilities,
        keyRiskFactors: evaluation.keyRiskFactors,
        recordedBy: currentUser.fullName,
        role: currentUser.role,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };

      setRecords(prev => [newRecord, ...prev]);
      setActiveRecord(newRecord);
      setActiveEvaluation(evaluation);
      setIsEvaluating(false);

      // Audit log entry via Layer 9 Security Service
      securityService.logEvent({
        eventType: 'PREDICTION_EXECUTION',
        action: `CTG Evaluation (${evaluation.predictionClass})`,
        details: `Evaluated patient ${demographics.patientId} (${demographics.motherName}). Outcome: ${evaluation.predictionClass} with ${evaluation.confidenceScore}% confidence.`,
        severity: evaluation.predictionClass === 'Pathological' ? 'CRITICAL' : evaluation.predictionClass === 'Suspect' ? 'WARNING' : 'SUCCESS',
        status: 'ALLOWED'
      });

      if (evaluation.predictionClass === 'Normal') {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      }
    }, 600);
  };

  const handleDeleteRecord = (id: number) => {
    const recToDelete = records.find(r => r.id === id);
    if (!recToDelete) return;

    if (!securityService.checkPermission('DELETE_CLINICAL_RECORD', currentUser.role)) {
      alert(`Access Denied: Only Administrator role can delete clinical records.`);
      return;
    }

    if (window.confirm(`Are you sure you want to permanently delete record for ${recToDelete.patientName} (${recToDelete.patientId})?`)) {
      setRecords(prev => prev.filter(r => r.id !== id));
      if (activeRecord?.id === id) {
        setActiveRecord(null);
        setActiveEvaluation(null);
      }

      securityService.logEvent({
        eventType: 'RECORD_DELETION',
        action: 'Delete Clinical Record',
        details: `Deleted diagnosis record #${id} for patient ${recToDelete.patientId}. Performed by ${currentUser.username}.`,
        severity: 'WARNING',
        status: 'VERIFIED'
      });
    }
  };

  const handleViewRecord = (rec: DiagnosticRecord) => {
    setActiveRecord(rec);
    const evalResult = evaluateCTG(rec.features);
    setActiveEvaluation(evalResult);
    setCurrentView('predict');
  };

  return (
    <div className="min-h-screen bg-[#05070a] text-[#f0f0f0] flex flex-col font-sans selection:bg-blue-600/30 selection:text-blue-200">
      
      {/* Top App Navbar */}
      <Navbar
        currentView={currentView}
        onSelectView={(v) => {
          setCurrentView(v);
          if (v === 'predict' && !activeRecord) {
            // Keep current form
          }
        }}
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        diagnosticCount={records.length}
      />

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentView === 'dashboard' && (
          <AnalyticsDashboard
            records={records}
            onNavigateToPredict={() => {
              setActiveRecord(null);
              setActiveEvaluation(null);
              setCurrentView('predict');
            }}
            onNavigateToSecurity={() => setCurrentView('security')}
          />
        )}

        {currentView === 'predict' && (
          <div className="space-y-6">
            {activeRecord && activeEvaluation ? (
              <PredictionResultCard
                record={activeRecord}
                evaluation={activeEvaluation}
                onNewDiagnostic={() => {
                  setActiveRecord(null);
                  setActiveEvaluation(null);
                }}
              />
            ) : (
              <DiagnosticForm
                onSubmit={handleRunDiagnostic}
                currentUserRole={currentUser.role}
                isEvaluating={isEvaluating}
              />
            )}
          </div>
        )}

        {currentView === 'history' && (
          <HistoryLogs
            records={records}
            onDeleteRecord={handleDeleteRecord}
            currentUserRole={currentUser.role}
            onViewRecord={handleViewRecord}
          />
        )}

        {currentView === 'security' && (
          <SecurityConsole
            currentUser={currentUser}
            onRoleChange={handleRoleChange}
          />
        )}

        {currentView === 'architecture' && (
          <ArchitectureViewer />
        )}

        {currentView === 'dataset' && (
          <DatasetExplorer />
        )}
      </main>

      {/* Persistent Sophisticated Dark Footer */}
      <footer className="h-10 border-t border-white/10 bg-[#05070a] px-4 sm:px-8 flex items-center justify-between text-[11px] text-white/40 tracking-wider">
        <div className="flex items-center gap-3">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-white/50">Encryption: AES-256 / PBKDF2</span>
        </div>
        <div className="hidden md:flex items-center gap-4 text-white/40 font-mono text-[10px]">
          <span>Ensemble Model: Random Forest + LightGBM</span>
          <span className="text-white/20">•</span>
          <span>Carbon Footprint: ~0.000012 kg CO₂e / inf</span>
          <span className="text-white/20">•</span>
          <span>Layer 9 Active</span>
        </div>
        <div className="font-mono text-[10px] text-white/40">
          CTG Framework v4.2 PRO
        </div>
      </footer>

    </div>
  );
}
