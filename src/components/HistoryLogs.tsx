import React, { useState } from 'react';
import { 
  Clock, 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Download, 
  ShieldCheck, 
  Lock,
  FileSpreadsheet
} from 'lucide-react';
import { DiagnosticRecord, UserRole, FetalHealthClass } from '../types';
import { securityService } from '../services/securityService';

interface HistoryLogsProps {
  records: DiagnosticRecord[];
  onDeleteRecord: (id: number) => void;
  currentUserRole: UserRole;
  onViewRecord: (record: DiagnosticRecord) => void;
}

export const HistoryLogs: React.FC<HistoryLogsProps> = ({
  records,
  onDeleteRecord,
  currentUserRole,
  onViewRecord
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<string>('ALL');

  const canDelete = securityService.checkPermission('DELETE_CLINICAL_RECORD', currentUserRole);
  const canExport = securityService.checkPermission('EXPORT_CLINICAL_DATA', currentUserRole);

  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      r.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.recordedBy.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (classFilter === 'ALL') return matchesSearch;
    return matchesSearch && r.predictionClass === classFilter;
  });

  const handleExportCSV = () => {
    if (!canExport) {
      alert(`Access Forbidden: Role "${currentUserRole}" does not have permission to export clinical records.`);
      return;
    }

    const headers = [
      'Patient ID', 'Mother Name', 'Age', 'Gestational Weeks', 'Prediction', 'Confidence (%)',
      'LB', 'AC', 'FM', 'UC', 'DL', 'DS', 'DP', 'ASTV', 'MSTV', 'ALTV', 'MLTV',
      'Mode', 'Mean', 'Median', 'Variance', 'Clinician', 'Timestamp'
    ];

    const rows = filteredRecords.map(r => [
      r.patientId,
      `"${r.patientName}"`,
      r.age,
      r.gestationalWeeks,
      r.predictionClass,
      r.confidenceScore,
      r.features.LB,
      r.features.AC,
      r.features.FM,
      r.features.UC,
      r.features.DL,
      r.features.DS,
      r.features.DP,
      r.features.ASTV,
      r.features.MSTV,
      r.features.ALTV,
      r.features.MLTV,
      r.features.Mode,
      r.features.Mean,
      r.features.Median,
      r.features.Variance,
      `"${r.recordedBy}"`,
      `"${r.timestamp}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `fetal_health_clinical_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    securityService.logEvent({
      eventType: 'DATA_ACCESS',
      action: 'CSV Clinical Data Export',
      details: `Exported ${filteredRecords.length} diagnostic records. Compliant with HIPAA export policy.`,
      severity: 'INFO',
      status: 'ALLOWED'
    });
  };

  return (
    <div className="glass-card p-6 border border-white/10 space-y-5">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <h1 className="font-serif text-lg italic text-white">
              Longitudinal Clinical Diagnostic Logs
            </h1>
          </div>
          <p className="text-xs text-white/50 mt-1 font-sans">
            Relational history of maternal non-stress test assessments and ML classifications (Layer 6)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-2.5" />
            <input
              type="text"
              aria-label="Search patient ID or clinician"
              placeholder="Search patient, ID, clinician..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="text-xs pl-8 pr-3 py-1.5 bg-[#05070a] text-white border border-white/15 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 w-52 placeholder-white/30"
            />
          </div>

          {/* Class Filter */}
          <select
            aria-label="Filter by Classification"
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
            className="text-xs border border-white/15 rounded-lg px-2.5 py-1.5 bg-[#05070a] text-white"
          >
            <option value="ALL">All Classifications</option>
            <option value="Normal">Normal</option>
            <option value="Suspect">Suspect</option>
            <option value="Pathological">Pathological</option>
          </select>

          {/* Export CSV button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Records Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-white/[0.02] text-white/40 border-b border-white/10 uppercase font-mono text-[10px] tracking-wider">
              <th className="py-3 px-3 font-semibold">Patient & Gestation</th>
              <th className="py-3 px-2 font-semibold">FHR Baseline (LB)</th>
              <th className="py-3 px-2 font-semibold">Variability (ASTV/MSTV)</th>
              <th className="py-3 px-2 font-semibold">Decelerations (DL/DP)</th>
              <th className="py-3 px-2 font-semibold">Prediction & Conf</th>
              <th className="py-3 px-2 font-semibold">Clinician</th>
              <th className="py-3 px-2 font-semibold">Timestamp</th>
              <th className="py-3 px-2 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-white/40">
                  No diagnostic records matched your criteria.
                </td>
              </tr>
            ) : (
              filteredRecords.map(record => {
                let badgeStyle = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
                if (record.predictionClass === 'Suspect') badgeStyle = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
                if (record.predictionClass === 'Pathological') badgeStyle = 'bg-red-500/10 text-red-300 border-red-500/30';

                return (
                  <tr key={record.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-white">{record.patientName}</div>
                      <div className="text-[11px] text-white/40 font-mono">
                        {record.patientId} • {record.gestationalWeeks}w ({record.age}y)
                      </div>
                    </td>

                    <td className="py-3.5 px-2 font-mono text-white/80">
                      {record.features.LB} bpm
                    </td>

                    <td className="py-3.5 px-2 font-mono text-white/80">
                      ASTV: {record.features.ASTV}% / MSTV: {record.features.MSTV}
                    </td>

                    <td className="py-3.5 px-2 font-mono text-white/80">
                      DL: {record.features.DL} | DP: {record.features.DP}
                    </td>

                    <td className="py-3.5 px-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase tracking-wider ${badgeStyle}`}>
                        {record.predictionClass}
                      </span>
                      <div className="text-[10px] text-white/40 font-mono mt-0.5">{record.confidenceScore}%</div>
                    </td>

                    <td className="py-3.5 px-2 text-white/80">
                      <div className="font-medium text-white">{record.recordedBy}</div>
                      <div className="text-[10px] text-white/40">{record.role}</div>
                    </td>

                    <td className="py-3.5 px-2 text-[11px] text-white/40 whitespace-nowrap font-mono">
                      {record.timestamp}
                    </td>

                    <td className="py-3.5 px-2 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => onViewRecord(record)}
                          className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors"
                          title="View Full Diagnosis"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {canDelete ? (
                          <button
                            onClick={() => onDeleteRecord(record.id)}
                            className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete Record (Admin Only)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span title="Deletion requires Administrator role" className="p-1.5 text-white/20">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
