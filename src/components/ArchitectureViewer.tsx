import React, { useState } from 'react';
import { 
  Layers, 
  Code2, 
  Copy, 
  Check, 
  ChevronRight, 
  BookOpen, 
  Cpu, 
  ShieldCheck, 
  Database, 
  FileCode,
  Layout
} from 'lucide-react';
import { ARCHITECTURE_LAYERS } from '../data/architectureDocs';
import { ArchitectureLayerDoc } from '../types';

export const ArchitectureViewer: React.FC = () => {
  const [selectedLayerId, setSelectedLayerId] = useState<number>(9);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const selectedLayer = ARCHITECTURE_LAYERS.find(l => l.id === selectedLayerId) || ARCHITECTURE_LAYERS[8];

  const handleCopyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card p-6 border border-white/10">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-xl italic text-white">
              9-Layer Fetal Health Monitoring Architecture
            </h1>
            <p className="text-xs text-white/50 font-sans mt-0.5">
              Complete engineering design and source code repository from Layer 1 through Layer 9
            </p>
          </div>
        </div>
      </div>

      {/* Layer Navigation Cards */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
        {ARCHITECTURE_LAYERS.map(layer => {
          const isSelected = selectedLayerId === layer.id;
          const isSecurity = layer.id === 9;

          return (
            <button
              key={layer.id}
              onClick={() => setSelectedLayerId(layer.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-600/30 text-white border-blue-500/60 shadow-lg shadow-blue-500/10'
                  : isSecurity
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15'
                    : 'glass-card-interactive border-white/10 text-white/70 hover:text-white'
              }`}
            >
              <div className={`text-[10px] font-mono font-bold uppercase tracking-wider mb-1 ${
                isSelected ? 'text-blue-300' : isSecurity ? 'text-emerald-400' : 'text-white/40'
              }`}>
                Layer {layer.id}
              </div>
              <div className="text-xs font-semibold truncate">{layer.name}</div>
            </button>
          );
        })}
      </div>

      {/* Layer Detailed Specification & Code Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Responsibilities & Tech (5 cols) */}
        <div className="lg:col-span-5 glass-card p-6 border border-white/10 space-y-5">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">
                Layer {selectedLayer.id} of 9
              </span>
              <span className="text-[11px] text-white/40 font-mono">{selectedLayer.primaryTechnology}</span>
            </div>
            <h2 className="font-serif text-lg italic text-white mt-1">{selectedLayer.title}</h2>
            <p className="text-xs text-white/60 leading-relaxed mt-2 font-sans">{selectedLayer.description}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-widest text-white/70 mb-3 flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>Core Responsibilities & Specs</span>
            </h3>
            <ul className="space-y-2">
              {selectedLayer.responsibilities.map((resp, i) => (
                <li key={i} className="text-xs text-white/70 bg-white/[0.02] p-3 rounded-lg border border-white/5 flex items-start space-x-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                  <span className="leading-relaxed font-sans">{resp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Code Snippets & Implementation (7 cols) */}
        <div className="lg:col-span-7 glass-card rounded-xl border border-white/10 shadow-lg overflow-hidden flex flex-col">
          {selectedLayer.codeSnippets.map((snippet, idx) => (
            <div key={idx} className="flex-1 flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 bg-white/[0.03] border-b border-white/10">
                <div className="flex items-center space-x-2">
                  <FileCode className="w-4 h-4 text-blue-400" />
                  <span className="font-mono text-xs font-semibold text-white/90">{snippet.filename}</span>
                  <span className="text-[10px] font-mono text-white/40 uppercase">({snippet.language})</span>
                </div>
                <button
                  onClick={() => handleCopyCode(snippet.code, `${selectedLayer.id}-${idx}`)}
                  className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-white/80 transition-colors"
                >
                  {copiedKey === `${selectedLayer.id}-${idx}` ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-white/40" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 overflow-x-auto bg-[#030508] flex-1">
                <pre className="text-xs font-mono text-emerald-400/90 leading-relaxed">
                  <code>{snippet.code}</code>
                </pre>
              </div>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
};
