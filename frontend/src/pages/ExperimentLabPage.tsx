import React, { useState } from 'react';
import {
  FlaskConical,
  Play,
  Download,
  Award,
  CheckSquare,
  Square,
  Clock,
  Layers,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { api } from '../services/api';
import { ExperimentReportResponse, StrategyBenchmarkItem } from '../types';
import { ChartCard } from '../components/ChartCard';
import { useToast } from '../context/ToastContext';

export const ExperimentLabPage: React.FC = () => {
  const [topic, setTopic] = useState('Explain cloud computing architecture and service models.');
  const [availableStrategies] = useState([
    'Zero-Shot Prompting',
    'Role + Structured Prompting',
    'Few-Shot Prompting',
    'Structured + Constraint Prompting',
    'Critic/Refinement Prompting',
    'Comparative Prompting'
  ]);
  const [selectedStrategies, setSelectedStrategies] = useState<string[]>([
    'Zero-Shot Prompting',
    'Role + Structured Prompting',
    'Few-Shot Prompting',
    'Structured + Constraint Prompting'
  ]);
  const [customConstraints, setCustomConstraints] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [report, setReport] = useState<ExperimentReportResponse | null>(null);
  const [selectedBenchmark, setSelectedBenchmark] = useState<StrategyBenchmarkItem | null>(null);

  const { showToast } = useToast();

  const toggleStrategy = (strat: string) => {
    if (selectedStrategies.includes(strat)) {
      if (selectedStrategies.length <= 2) {
        showToast('Please keep at least 2 strategies selected for comparison.', 'info');
        return;
      }
      setSelectedStrategies(selectedStrategies.filter((s) => s !== strat));
    } else {
      setSelectedStrategies([...selectedStrategies, strat]);
    }
  };

  const handleRunExperiment = async () => {
    if (!topic.trim()) {
      showToast('Please enter an experiment topic.', 'error');
      return;
    }

    try {
      setIsRunning(true);
      const res = await api.runExperiment({
        topic,
        strategies: selectedStrategies,
        custom_constraints: customConstraints || undefined
      });
      setReport(res);
      setSelectedBenchmark(res.benchmarks[0] || null);
      showToast(`Experiment completed across ${res.benchmarks.length} strategies!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Experiment run failed', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  // Export as CSV
  const handleExportCSV = () => {
    if (!report) return;

    const headers = ['Strategy', 'Overall Score', 'Relevance', 'Clarity', 'Completeness', 'Instruction Following', 'Accuracy', 'Consistency', 'Latency (ms)'];
    const rows = report.benchmarks.map((b) => [
      `"${b.strategy_name}"`,
      b.overall_score,
      b.relevance,
      b.clarity,
      b.completeness,
      b.instruction_following,
      b.accuracy,
      b.consistency,
      b.latency_ms
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `experiment_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Experiment benchmark report exported as CSV!', 'success');
  };

  // Chart data for Leaderboard
  const chartLabels = report?.benchmarks.map((b) => b.strategy_name.replace(' Prompting', '')) || [];
  const chartScores = report?.benchmarks.map((b) => b.overall_score) || [];
  const benchmarkChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Overall Quality Score (0–100)',
        data: chartScores,
        backgroundColor: [
          'rgba(99, 102, 241, 0.85)',
          'rgba(6, 182, 212, 0.85)',
          'rgba(16, 185, 129, 0.85)',
          'rgba(245, 158, 11, 0.85)',
          'rgba(168, 85, 247, 0.85)',
          'rgba(244, 63, 94, 0.85)'
        ],
        borderRadius: 6
      }
    ]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', paddingBottom: '3rem' }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
          <FlaskConical size={24} color="var(--accent-cyan)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Multi-Strategy Experimentation Lab
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '800px', lineHeight: 1.5 }}>
          Empirically test how different prompting paradigms (Zero-Shot, Few-Shot, Role, Structured, Constraint) perform on the exact same task with uniform 6-dimensional evaluation criteria.
        </p>
      </div>

      {/* Setup Card */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div className="form-group">
          <label className="form-label">Experiment Task / Topic Scope</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Explain cloud computing service models..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Select Strategies to Benchmark ({selectedStrategies.length} selected)
          </label>
          <div className="grid-3" style={{ gap: '0.75rem' }}>
            {availableStrategies.map((strat) => {
              const isSelected = selectedStrategies.includes(strat);
              return (
                <div
                  key={strat}
                  onClick={() => toggleStrategy(strat)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.75rem 1rem',
                    background: isSelected ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-secondary)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  {isSelected ? (
                    <CheckSquare size={17} color="var(--primary)" />
                  ) : (
                    <Square size={17} color="var(--text-muted)" />
                  )}
                  <span style={{ fontSize: '0.88rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {strat}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button
            onClick={handleRunExperiment}
            className="btn btn-primary btn-lg"
            disabled={isRunning}
            style={{ padding: '0.8rem 2.2rem' }}
          >
            <Play size={17} fill="currentColor" />
            {isRunning ? 'Running Multi-Strategy Batch...' : 'Run Experiment Benchmark'}
          </button>
        </div>
      </div>

      {/* Experiment Results Report */}
      {report && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
          {/* Executive Summary Card */}
          <div
            className="glass-card"
            style={{
              padding: '1.5rem 2rem',
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(99, 102, 241, 0.1) 100%)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem'
            }}
          >
            <div style={{ flex: 1, minWidth: '280px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)', fontWeight: 800, fontSize: '1.15rem', marginBottom: '0.35rem' }}>
                <Award size={20} color="var(--accent-amber)" /> Benchmark Winner: {report.best_performing_strategy}
              </div>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                {report.executive_summary}
              </p>
            </div>

            <button
              onClick={handleExportCSV}
              className="btn btn-emerald"
            >
              <FileSpreadsheet size={16} /> Export Report (CSV)
            </button>
          </div>

          {/* Leaderboard Table & Performance Chart */}
          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {/* Table */}
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div className="card-title" style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>
                <TrendingUp size={17} color="var(--accent-emerald)" />
                <span>Strategy Leaderboard Ranking</span>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '0.6rem 0.4rem' }}>Rank</th>
                    <th style={{ padding: '0.6rem 0.4rem' }}>Strategy</th>
                    <th style={{ padding: '0.6rem 0.4rem', textAlign: 'center' }}>Score</th>
                    <th style={{ padding: '0.6rem 0.4rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {report.benchmarks.map((bm, index) => {
                    const isSelected = selectedBenchmark?.strategy_name === bm.strategy_name;
                    return (
                      <tr
                        key={bm.strategy_name}
                        onClick={() => setSelectedBenchmark(bm)}
                        style={{
                          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                          background: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                          cursor: 'pointer'
                        }}
                      >
                        <td style={{ padding: '0.7rem 0.4rem', fontWeight: 800, color: index === 0 ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                          #{index + 1}
                        </td>
                        <td style={{ padding: '0.7rem 0.4rem', fontWeight: 600 }}>
                          {bm.strategy_name}
                        </td>
                        <td style={{ padding: '0.7rem 0.4rem', textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 800, color: bm.overall_score >= 85 ? 'var(--accent-emerald)' : 'var(--accent-cyan)' }}>
                          {bm.overall_score}/100
                        </td>
                        <td style={{ padding: '0.7rem 0.4rem', textAlign: 'right' }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBenchmark(bm);
                            }}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                          >
                            Inspect Output
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Chart */}
            <ChartCard
              title="Strategy Score Comparison"
              subtitle="Score comparison for topic task execution"
              type="bar"
              data={benchmarkChartData}
              height={290}
            />
          </div>

          {/* Selected Strategy Detail View */}
          {selectedBenchmark && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Award size={18} color="var(--primary)" />
                  <span>Output Details: {selectedBenchmark.strategy_name} ({selectedBenchmark.overall_score}/100)</span>
                </div>
                <span className="badge badge-cyan">
                  <Clock size={12} /> {selectedBenchmark.latency_ms}ms Latency
                </span>
              </div>

              <div className="grid-2" style={{ gap: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                    Engineered Prompt Scaffolding
                  </div>
                  <div
                    style={{
                      maxHeight: '280px',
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
                    {selectedBenchmark.engineered_prompt}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                    Generated AI Completion
                  </div>
                  <div
                    className="markdown-body"
                    style={{
                      maxHeight: '280px',
                      overflowY: 'auto',
                      background: 'var(--bg-secondary)',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem'
                    }}
                  >
                    {selectedBenchmark.response_text}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
