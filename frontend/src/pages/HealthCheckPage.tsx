import React, { useState } from 'react';
import {
  ActivitySquare,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Copy,
  Terminal,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { HealthCheckResponse } from '../types';
import { useToast } from '../context/ToastContext';

interface HealthCheckPageProps {
  onLoadIntoGenerator: (promptText: string) => void;
}

export const HealthCheckPage: React.FC<HealthCheckPageProps> = ({
  onLoadIntoGenerator
}) => {
  const [promptText, setPromptText] = useState('Explain machine learning to a beginner.');
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<HealthCheckResponse | null>(null);
  const { showToast } = useToast();

  const handleRunHealthCheck = async () => {
    if (!promptText.trim()) {
      showToast('Please enter a prompt to evaluate.', 'error');
      return;
    }

    try {
      setIsChecking(true);
      const res = await api.checkHealth(promptText);
      setResult(res);
      showToast('Prompt Health Check diagnostic completed!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Health check failed', 'error');
    } finally {
      setIsChecking(false);
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 85) return 'var(--accent-emerald)';
    if (score >= 70) return 'var(--primary)';
    if (score >= 55) return 'var(--accent-amber)';
    return 'var(--accent-rose)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', paddingBottom: '3rem' }}>
      {/* Page Header */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
          <ActivitySquare size={24} color="var(--accent-emerald)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Prompt Health Check & Diagnostic Tool
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '800px', lineHeight: 1.5 }}>
          Inspect your raw prompt for structural weaknesses, missing boundary constraints, ambiguous scope, missing target audiences, and conflicting rules before sending it to an LLM.
        </p>
      </div>

      {/* Input Form */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Prompt to Diagnose</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {promptText.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          </label>
          <textarea
            className="form-textarea"
            placeholder="Enter any prompt to analyze its quality and structural completeness..."
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            style={{ minHeight: '110px' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={handleRunHealthCheck}
            className="btn btn-primary"
            disabled={isChecking}
            style={{ padding: '0.75rem 1.6rem' }}
          >
            <ShieldCheck size={16} />
            {isChecking ? 'Running Diagnostic Rubric...' : 'Run Health Check'}
          </button>
        </div>
      </div>

      {/* Diagnostic Results Card */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Top Score Banner */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
              <div className="score-circle" style={{ borderColor: getHealthColor(result.health_score) }}>
                <span className="score-value" style={{ color: getHealthColor(result.health_score) }}>
                  {result.health_score}
                </span>
                <span className="score-label">Health / 100</span>
              </div>

              <div style={{ flex: 1, minWidth: '240px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                  {result.health_score >= 80 ? 'Prompt is Structurally Healthy' : result.health_score >= 60 ? 'Moderate Health — Missing Key Elements' : 'Critical Gaps Detected'}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                  {result.recommendation_summary}
                </p>
              </div>

              <button
                onClick={() => onLoadIntoGenerator(result.enhanced_prompt)}
                className="btn btn-emerald"
                style={{ padding: '0.75rem 1.4rem' }}
              >
                <Terminal size={16} /> Load Enhanced Blueprint in Generator
              </button>
            </div>
          </div>

          {/* Missing Checklist & Strengths Grid */}
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {/* Missing Elements */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--accent-rose)', fontSize: '0.95rem', marginBottom: '1rem' }}>
                <XCircle size={17} /> Missing Critical Parameters
              </div>
              {result.missing_elements.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {result.missing_elements.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.6rem 0.9rem',
                        background: 'rgba(244, 63, 94, 0.06)',
                        border: '1px solid rgba(244, 63, 94, 0.2)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <span style={{ color: 'var(--accent-rose)', fontWeight: 800 }}>✗</span>
                      <span>Missing: <strong>{item}</strong></span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--accent-emerald)', fontSize: '0.9rem' }}>
                  ✓ No missing required parameters detected!
                </div>
              )}
            </div>

            {/* Detected Strengths */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--accent-emerald)', fontSize: '0.95rem', marginBottom: '1rem' }}>
                <CheckCircle2 size={17} /> Detected Prompt Strengths
              </div>
              {result.detected_strengths.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {result.detected_strengths.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.6rem 0.9rem',
                        background: 'rgba(16, 185, 129, 0.06)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <span style={{ color: 'var(--accent-emerald)', fontWeight: 800 }}>✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Basic baseline prompt without specialized scaffolding.
                </div>
              )}
            </div>
          </div>

          {/* Actionable Issues & Recommendations */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={18} color="var(--accent-amber)" />
              <span>Diagnostic Issues & Fix Recommendations</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {result.issues.map((issue, idx) => (
                <div
                  key={idx}
                  className="glass-panel"
                  style={{
                    padding: '1rem',
                    borderLeft: `4px solid ${issue.severity === 'high' ? 'var(--accent-rose)' : 'var(--accent-amber)'}`
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                      {issue.category}
                    </span>
                    <span className={`badge ${issue.severity === 'high' ? 'badge-rose' : 'badge-amber'}`} style={{ fontSize: '0.7rem' }}>
                      {issue.severity} priority
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                    {issue.message}
                  </p>
                  <div style={{ fontSize: '0.84rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                    💡 Fix: {issue.recommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Auto-Enhanced Prompt Blueprint */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={18} color="var(--primary)" />
                <span>Auto-Engineered Fix Blueprint</span>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(result.enhanced_prompt);
                  showToast('Enhanced prompt copied!', 'success');
                }}
                className="btn btn-secondary btn-sm"
              >
                <Copy size={13} /> Copy Enhanced Prompt
              </button>
            </div>

            <div
              style={{
                background: '#050811',
                padding: '1.25rem',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.88rem',
                color: '#93c5fd',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                maxHeight: '320px',
                overflowY: 'auto'
              }}
            >
              {result.enhanced_prompt}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
