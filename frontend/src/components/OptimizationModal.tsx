import React, { useState } from 'react';
import { X, TrendingUp, ArrowRight, CheckCircle2, Zap, Layers, Copy } from 'lucide-react';
import { PromptVersionResponse } from '../types';
import { useToast } from '../context/ToastContext';

interface OptimizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  versions: PromptVersionResponse[];
}

export const OptimizationModal: React.FC<OptimizationModalProps> = ({
  isOpen,
  onClose,
  versions
}) => {
  const [selectedVerIndex, setSelectedVerIndex] = useState(versions.length - 1);
  const { showToast } = useToast();

  if (!isOpen || versions.length === 0) return null;

  const currentVer = versions[selectedVerIndex] || versions[0];
  const initialScore = versions[0]?.evaluation?.overall_score || 0;
  const latestScore = versions[versions.length - 1]?.evaluation?.overall_score || 0;
  const totalGain = latestScore - initialScore;

  const copyPrompt = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Prompt copied to clipboard!', 'success');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ maxWidth: '950px' }}>
        {/* Modal Header */}
        <div className="card-header" style={{ padding: '1.25rem 1.75rem' }}>
          <div className="card-title">
            <TrendingUp size={20} color="var(--accent-cyan)" />
            <span>Iterative Prompt Optimization History (V1 → V{versions.length})</span>
          </div>
          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Version Score Timeline Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.3)'
            }}
          >
            {versions.map((v, i) => {
              const score = v.evaluation?.overall_score || 0;
              const isSelected = selectedVerIndex === i;

              return (
                <React.Fragment key={v.version_number}>
                  <div
                    onClick={() => setSelectedVerIndex(i)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      cursor: 'pointer',
                      padding: '0.6rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--primary)' : 'var(--bg-secondary)',
                      color: isSelected ? '#ffffff' : 'var(--text-primary)',
                      border: '1px solid',
                      borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 700, opacity: 0.85 }}>
                      Version {v.version_number}
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                      {score}/100
                    </div>
                  </div>

                  {i < versions.length - 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                      <ArrowRight size={18} />
                      <span style={{ fontSize: '0.85rem' }}>
                        +{((versions[i+1]?.evaluation?.overall_score || 0) - (v.evaluation?.overall_score || 0))} pts
                      </span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            <div style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                Cumulative Gain
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: totalGain >= 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                {totalGain >= 0 ? `+${totalGain}` : totalGain} Points
              </div>
            </div>
          </div>

          {/* Selected Version Detail Card */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Zap size={16} color="var(--primary)" />
                Inspecting Version {currentVer.version_number} Synthesis
              </h4>
              <button
                onClick={() => copyPrompt(currentVer.engineered_prompt)}
                className="btn btn-secondary btn-sm"
              >
                <Copy size={13} /> Copy V{currentVer.version_number} Prompt
              </button>
            </div>

            {/* Changes Made */}
            {currentVer.changes_applied && (
              <div
                style={{
                  marginBottom: '1rem',
                  padding: '0.75rem 1rem',
                  background: 'rgba(99, 102, 241, 0.08)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)'
                }}
              >
                <strong style={{ color: 'var(--primary)' }}>Changes Applied in this Cycle: </strong>
                {currentVer.changes_applied}
              </div>
            )}

            {/* Side by side: Prompt vs Response */}
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                  Engineered Prompt (V{currentVer.version_number})
                </div>
                <div
                  style={{
                    maxHeight: '260px',
                    overflowY: 'auto',
                    background: '#050811',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    color: '#93c5fd',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {currentVer.engineered_prompt}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                  Generated AI Response
                </div>
                <div
                  style={{
                    maxHeight: '260px',
                    overflowY: 'auto',
                    background: 'var(--bg-tertiary)',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.84rem',
                    color: 'var(--text-primary)',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {currentVer.response_text || 'No response recorded.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
