import React from 'react';
import { Target, Layers, Compass, CheckCircle, ShieldAlert, BookOpen } from 'lucide-react';
import { ContextExtractionResult } from '../types';

interface AnalysisCardProps {
  intent: string;
  confidence: number;
  context: ContextExtractionResult;
  strategy: string;
  rationale: string;
  structureComponents: string[];
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  intent,
  confidence,
  context,
  strategy,
  rationale,
  structureComponents
}) => {
  const getIntentBadgeColor = (i: string) => {
    switch (i) {
      case 'Coding': return 'badge-cyan';
      case 'Education': return 'badge-primary';
      case 'Explanation': return 'badge-purple';
      case 'Comparison': return 'badge-amber';
      case 'Research': return 'badge-emerald';
      default: return 'badge-primary';
    }
  };

  return (
    <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
      <div className="card-header">
        <div className="card-title">
          <Target size={18} color="var(--primary)" />
          <span>Stage 1: AI Intent & Context Analysis</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className={`badge ${getIntentBadgeColor(intent)}`}>
            Intent: {intent} ({confidence}%)
          </span>
          <span className="badge badge-emerald">
            {context.complexity_level} Level
          </span>
        </div>
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {/* Topic & Domain Grid */}
        <div className="grid-2" style={{ gap: '1rem' }}>
          <div className="glass-panel" style={{ padding: '0.85rem 1rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>
              Extracted Topic
            </div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              {context.topic || 'General Inquiry'}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '0.85rem 1rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.25rem' }}>
              Technical Domain & Audience
            </div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              {context.technical_domain} • <span style={{ color: 'var(--text-secondary)' }}>{context.audience}</span>
            </div>
          </div>
        </div>

        {/* Selected Strategy Box */}
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(6, 182, 212, 0.08) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.25)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--primary)' }}>
              <Compass size={17} /> Recommended Strategy: {strategy}
            </div>
            <span className="badge badge-primary">Engineered Blueprint</span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {rationale}
          </p>

          {/* Active Modular Framework Components */}
          {structureComponents && structureComponents.length > 0 && (
            <div style={{ marginTop: '0.8rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginRight: '0.25rem' }}>
                Active Scaffold Modules:
              </span>
              {structureComponents.map((comp) => (
                <span
                  key={comp}
                  style={{
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-mono)',
                    padding: '0.15rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                    fontWeight: 600
                  }}
                >
                  {comp}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Extracted Constraints */}
        {context.constraints && context.constraints.length > 0 && (
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Layers size={14} /> Extracted Constraints & Guardrails
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {context.constraints.map((c, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: '0.82rem',
                    padding: '0.25rem 0.6rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-secondary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <CheckCircle size={12} color="var(--accent-emerald)" /> {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
