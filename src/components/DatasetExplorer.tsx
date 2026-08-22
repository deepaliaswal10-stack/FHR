import React from 'react';
import { Database, Info, Activity, BarChart2, Layers } from 'lucide-react';
import { PHYSIOLOGICAL_RANGES } from '../data/ctgDataset';

export const DatasetExplorer: React.FC = () => {
  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 border border-white/10">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-xl italic text-white">
              Cardiotocography (CTG) Dataset Architecture
            </h1>
            <p className="text-xs text-white/50 font-sans mt-0.5">
              UCI Machine Learning Repository Reference: 2,126 fetal heart rate recordings with 21 core extracted features
            </p>
          </div>
        </div>
      </div>

      {/* Dataset Core Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5 border border-white/10">
          <div className="text-[11px] font-mono uppercase tracking-wider text-white/40">Total Observations</div>
          <div className="text-3xl font-light text-white font-sans mt-1.5 tracking-tight">2,126</div>
          <p className="text-[11px] text-white/50 font-sans mt-1">Cardiotocograms with expert consensus labels</p>
        </div>

        <div className="glass-card p-5 border border-white/10">
          <div className="text-[11px] font-mono uppercase tracking-wider text-white/40">Target Classes (NSP)</div>
          <div className="text-3xl font-light text-blue-400 font-sans mt-1.5 tracking-tight">3 Classes</div>
          <p className="text-[11px] text-white/50 font-sans mt-1">1: Normal (1,655), 2: Suspect (295), 3: Pathological (176)</p>
        </div>

        <div className="glass-card p-5 border border-white/10">
          <div className="text-[11px] font-mono uppercase tracking-wider text-white/40">Feature Dimensions</div>
          <div className="text-3xl font-light text-purple-400 font-sans mt-1.5 tracking-tight">21 Parameters</div>
          <p className="text-[11px] text-white/50 font-sans mt-1">Time-series heart rate variability & histogram features</p>
        </div>
      </div>

      {/* Feature Reference Table */}
      <div className="glass-card p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
            21 Extracted Cardiotocographic Features & Physiological Ranges
          </h2>
          <span className="text-[11px] font-mono text-white/40">Layers 2, 3, 4, and 8</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-white/[0.02] text-white/40 border-b border-white/10 font-mono text-[10px] uppercase tracking-wider">
                <th className="py-2.5 px-3 font-semibold">Symbol</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Feature Name</th>
                <th className="py-2.5 px-2 font-semibold">Unit</th>
                <th className="py-2.5 px-2 font-semibold">Typical Range</th>
                <th className="py-2.5 px-3 font-semibold">Clinical Significance & Target Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {Object.entries(PHYSIOLOGICAL_RANGES).map(([key, config]) => (
                <tr key={key} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-blue-400">{key}</td>
                  <td className="py-3 px-3 font-medium text-white">{config.label}</td>
                  <td className="py-3 px-2 font-mono text-white/40">{config.unit}</td>
                  <td className="py-3 px-2 font-mono text-white/80">{config.min} - {config.max}</td>
                  <td className="py-3 px-3 text-white/60 font-sans leading-relaxed">{config.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
