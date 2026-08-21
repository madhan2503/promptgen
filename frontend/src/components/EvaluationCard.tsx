import React from 'react';
import { Award, Zap, ThumbsUp, AlertTriangle, Lightbulb, ArrowUpRight } from 'lucide-react';
import { EvaluationResult } from '../types';

interface EvaluationCardProps {
  evaluation: EvaluationResult;
  versionNumber: number;
  onTriggerOptimize: () => void;
  isOptimizing: boolean;
}

export const EvaluationCard: React.FC<EvaluationCardProps> = ({
  evaluation,
  versionNumber,
  onTriggerOptimize,
  isOptimizing
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'var(--accent-emerald)';
    if (score >= 80) return 'var(--primary)';
    if (score >= 70) return 'var(--accent-cyan)';
    if (score >= 60) return 'var(--accent-amber)';
    return 'var(--accent-rose)';
  };

  const metrics = [
    { label: 'Relevance', score: evaluation.relevance, weight: '22%' },
    { label: 'Clarity', score: evaluation.clarity, weight: '18%' },
    { label: 'Completeness', score: evaluation.completeness, weight: '20%' },
    { label: 'Instruction Following', score: evaluation.instruction_following, weight: '20%' },
    { label: 'Accuracy', score: evaluation.accuracy, weight: '12%' },
    { label: 'Consistency', score: evaluation.consistency, weight: '8%' },
  ];

  return (
    <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
      <div className="card-header">
        <div className="card-title">
          <Award size={18} color="var(--accent-amber)" />
          <span>Stage 4: 6-Dimensional Response Evaluation</span>
        </div>
        <span className="badge badge-purple">
          Rubric Version {versionNumber}
        </span>
      </div>

      <div className="card-body">
        {/* Top Hero: Score Circle + Quick Summary */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div className="score-circle" style={{ borderColor: getScoreColor(evaluation.overall_score) }}>
            <span className="score-value" style={{ color: getScoreColor(evaluation.overall_score) }}>
              {evaluation.overall_score}
            </span>
            <span className="score-label">Score / 100</span>
          </div>

          <div style={{ flex: 1, minWidth: '220px' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              {evaluation.overall_score >= 90 ? 'Outstanding Prompt Execution' : evaluation.overall_score >= 80 ? 'Strong High-Quality Output' : 'Good Foundation — Optimization Recommended'}
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Scored across 6 weighted evaluation dimensions with deterministic rubrics.
              {versionNumber < 3 ? ' Trigger the prompt optimization engine to eliminate identified weaknesses.' : ' Maximum optimization cycles reached for this session.'}
            </p>
          </div>

          {versionNumber < 3 && (
            <button
              onClick={onTriggerOptimize}
              className="btn btn-accent"
              disabled={isOptimizing}
              style={{ padding: '0.75rem 1.4rem' }}
            >
              <Zap size={16} />
              {isOptimizing ? 'Optimizing Prompt...' : `Optimize to Version ${versionNumber + 1}`}
            </button>
          )}
        </div>

        {/* 6 Metrics Progress Grid */}
        <div className="grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
          {metrics.map((m) => (
            <div key={m.label} className="metric-bar-item glass-panel" style={{ padding: '0.75rem 1rem' }}>
              <div className="metric-bar-header">
                <span>{m.label} <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>({m.weight})</span></span>
                <span style={{ color: getScoreColor(m.score), fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  {m.score}/100
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${m.score}%`,
                    backgroundColor: getScoreColor(m.score)
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Strengths & Weaknesses Breakdown */}
        <div className="grid-2" style={{ gap: '1rem' }}>
          {/* Strengths */}
          <div className="glass-panel" style={{ background: 'rgba(16, 185, 129, 0.04)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-emerald)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.6rem' }}>
              <ThumbsUp size={15} /> Identified Strengths
            </div>
            <ul style={{ listStyle: 'none', paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {evaluation.strengths.map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>✓</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses / Opportunities */}
          <div className="glass-panel" style={{ background: 'rgba(245, 158, 11, 0.04)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-amber)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.6rem' }}>
              <AlertTriangle size={15} /> Improvement Targets (For V{versionNumber + 1})
            </div>
            <ul style={{ listStyle: 'none', paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {evaluation.weaknesses.map((w, i) => (
                <li key={i} style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>•</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
