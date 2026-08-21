import React, { useState } from 'react';
import {
  GitCompare,
  Play,
  Award,
  ArrowRight,
  TrendingUp,
  Bot,
  Copy,
  Sparkles,
  Layers
} from 'lucide-react';
import { api } from '../services/api';
import { ComparisonResponse } from '../types';
import { ChartCard } from '../components/ChartCard';
import { useToast } from '../context/ToastContext';

export const ComparisonPage: React.FC = () => {
  const [promptA, setPromptA] = useState('Explain machine learning.');
  const [promptB, setPromptB] = useState(
    'Act as an ML professor and explain machine learning to a beginner using three real-world everyday examples, a comparative table of paradigms, and key takeaways without technical jargon.'
  );
  const [isComparing, setIsComparing] = useState(false);
  const [result, setResult] = useState<ComparisonResponse | null>(null);
  const { showToast } = useToast();

  const handleRunComparison = async () => {
    if (!promptA.trim() || !promptB.trim()) {
      showToast('Please provide both Prompt A and Prompt B.', 'error');
      return;
    }

    try {
      setIsComparing(true);
      const res = await api.comparePrompts({
        prompt_a: promptA,
        prompt_b: promptB,
        task_description: 'Comparative Prompt Arena Benchmark'
      });
      setResult(res);
      showToast('A/B Prompt Comparison completed!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Comparison failed', 'error');
    } finally {
      setIsComparing(false);
    }
  };

  // Comparative Radar / Bar Chart Data
  const chartLabels = result?.metric_comparison.map((m) => m.metric) || [];
  const chartDataA = result?.metric_comparison.map((m) => m.score_a) || [];
  const chartDataB = result?.metric_comparison.map((m) => m.score_b) || [];

  const comparisonChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Prompt A (Raw / Baseline)',
        data: chartDataA,
        backgroundColor: 'rgba(244, 63, 94, 0.75)',
        borderColor: '#f43f5e',
        borderRadius: 6
      },
      {
        label: 'Prompt B (Engineered / Adaptive)',
        data: chartDataB,
        backgroundColor: 'rgba(99, 102, 241, 0.85)',
        borderColor: '#6366f1',
        borderRadius: 6
      }
    ]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', paddingBottom: '3rem' }}>
      {/* Page Header */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
          <GitCompare size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Prompt Comparison Arena (A/B Testing)
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '800px', lineHeight: 1.5 }}>
          Run dual prompts simultaneously against the LLM engine to empirically benchmark raw prompts versus engineered prompts across all 6 core quality metrics.
        </p>
      </div>

      {/* Inputs: Side-by-Side Prompts */}
      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Prompt A */}
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--accent-rose)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
            <span style={{ fontWeight: 700, color: 'var(--accent-rose)', fontSize: '0.95rem' }}>
              Prompt A (Baseline / Unstructured)
            </span>
            <span className="badge badge-rose">Raw Query</span>
          </div>
          <textarea
            className="form-textarea"
            value={promptA}
            onChange={(e) => setPromptA(e.target.value)}
            style={{ minHeight: '130px', fontSize: '0.92rem' }}
          />
        </div>

        {/* Prompt B */}
        <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
            <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>
              Prompt B (Structured / Engineered)
            </span>
            <span className="badge badge-primary">Engineered Blueprint</span>
          </div>
          <textarea
            className="form-textarea"
            value={promptB}
            onChange={(e) => setPromptB(e.target.value)}
            style={{ minHeight: '130px', fontSize: '0.92rem' }}
          />
        </div>
      </div>

      {/* Action Button */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={handleRunComparison}
          className="btn btn-primary btn-lg"
          disabled={isComparing}
          style={{ padding: '0.85rem 2.5rem' }}
        >
          <Play size={18} fill="currentColor" />
          {isComparing ? 'Executing Dual LLM Benchmark...' : 'Run Side-by-Side Comparison'}
        </button>
      </div>

      {/* Comparison Results */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
          {/* Winner Banner */}
          <div
            className="glass-card"
            style={{
              padding: '1.5rem 2rem',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.3)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem', marginBottom: '0.5rem' }}>
              <Award size={22} color="var(--accent-amber)" /> Winner: {result.winner} (Score: {result.winner === 'Prompt B' ? result.eval_b.overall_score : result.eval_a.overall_score}/100)
            </div>
            <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              {result.summary_analysis}
            </p>
          </div>

          {/* Metric Comparison Table & Visual Chart */}
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {/* Table */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div className="card-title" style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>
                <Layers size={17} color="var(--primary)" />
                <span>6-Metric Performance Breakdown</span>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '0.6rem 0.5rem' }}>Metric</th>
                    <th style={{ padding: '0.6rem 0.5rem', color: 'var(--accent-rose)' }}>Prompt A</th>
                    <th style={{ padding: '0.6rem 0.5rem', color: 'var(--primary)' }}>Prompt B</th>
                    <th style={{ padding: '0.6rem 0.5rem', textAlign: 'right' }}>Score Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {result.metric_comparison.map((row) => (
                    <tr key={row.metric} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '0.65rem 0.5rem', fontWeight: row.metric.includes('Overall') ? 800 : 500 }}>
                        {row.metric}
                      </td>
                      <td style={{ padding: '0.65rem 0.5rem', fontFamily: 'var(--font-mono)' }}>
                        {row.score_a}
                      </td>
                      <td style={{ padding: '0.65rem 0.5rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                        {row.score_b}
                      </td>
                      <td
                        style={{
                          padding: '0.65rem 0.5rem',
                          textAlign: 'right',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          color: row.delta >= 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)'
                        }}
                      >
                        {row.delta >= 0 ? `+${row.delta}` : row.delta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Chart */}
            <ChartCard
              title="A/B Score Differential Chart"
              subtitle="Comparison across all 6 evaluation criteria"
              type="bar"
              data={comparisonChartData}
              height={320}
            />
          </div>

          {/* Side-by-Side Outputs */}
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {/* Response A */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--accent-rose)', fontSize: '0.92rem' }}>
                  Response A (Score: {result.eval_a.overall_score}/100)
                </span>
                <span className="badge badge-rose">Baseline Response</span>
              </div>
              <div
                className="markdown-body"
                style={{
                  maxHeight: '400px',
                  overflowY: 'auto',
                  background: 'var(--bg-secondary)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.88rem'
                }}
              >
                {result.response_a}
              </div>
            </div>

            {/* Response B */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>
                  Response B (Score: {result.eval_b.overall_score}/100)
                </span>
                <span className="badge badge-emerald">Engineered Response</span>
              </div>
              <div
                className="markdown-body"
                style={{
                  maxHeight: '400px',
                  overflowY: 'auto',
                  background: 'var(--bg-secondary)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.88rem'
                }}
              >
                {result.response_b}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
