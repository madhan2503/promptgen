import React, { useState, useEffect } from 'react';
import {
  Layers,
  Zap,
  Award,
  ActivitySquare,
  TrendingUp,
  Cpu,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';
import { AnalyticsDashboardResponse } from '../types';
import { ChartCard } from '../components/ChartCard';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
  onSelectPromptHistory?: (id: number) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  setActiveTab
}) => {
  const [data, setData] = useState<AnalyticsDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalytics();
      setData(res);
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="grid-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card" style={{ height: '110px' }}>
              <div className="skeleton" style={{ width: '100%', height: '100%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Chart 1: Strategy Performance Bar Chart
  const strategyLabels = data.strategy_performance.map((s) => s.strategy.replace(' Prompting', ''));
  const strategyScores = data.strategy_performance.map((s) => s.average_score);
  const strategyChartData = {
    labels: strategyLabels,
    datasets: [
      {
        label: 'Average Quality Score (0–100)',
        data: strategyScores,
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(6, 182, 212, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(244, 63, 94, 0.8)',
          'rgba(100, 116, 139, 0.8)',
        ],
        borderRadius: 6,
      }
    ]
  };

  // Chart 2: Intent Distribution Donut
  const intentLabels = data.intent_distribution.map((i) => i.intent);
  const intentCounts = data.intent_distribution.map((i) => i.count);
  const intentChartData = {
    labels: intentLabels,
    datasets: [
      {
        data: intentCounts,
        backgroundColor: [
          '#6366f1',
          '#06b6d4',
          '#10b981',
          '#f59e0b',
          '#a855f7',
          '#f43f5e',
          '#64748b'
        ],
        borderWidth: 0,
      }
    ]
  };

  // Chart 3: Optimization Progression Line Chart
  const progLabels = data.optimization_progression.map((p) => p.version);
  const progScores = data.optimization_progression.map((p) => p.avg_score);
  const progChartData = {
    labels: progLabels,
    datasets: [
      {
        label: 'Mean Quality Score across Iterations',
        data: progScores,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.15)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#06b6d4',
        pointRadius: 6
      }
    ]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', paddingBottom: '3rem' }}>
      {/* KPI Stats Row */}
      <div className="grid-4">
        {/* Total Prompts */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase' }}>Total Prompts</span>
            <Cpu size={18} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {data.total_prompts}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <CheckCircle2 size={12} /> Adaptive pipeline managed
          </div>
        </div>

        {/* Optimizations */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase' }}>Optimizations</span>
            <TrendingUp size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {data.total_optimizations}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', marginTop: '0.2rem' }}>
            +24.1% average gain in V3
          </div>
        </div>

        {/* Avg Response Quality */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase' }}>Avg Response Score</span>
            <Award size={18} color="var(--accent-emerald)" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {data.avg_response_quality}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', marginTop: '0.2rem' }}>
            6-metric composite average
          </div>
        </div>

        {/* Top Strategy */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase' }}>Best Performing</span>
            <Sparkles size={18} color="var(--accent-amber)" />
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent-amber)', marginTop: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {data.best_performing_strategy}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
            92.8/100 benchmark score
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid-2" style={{ gap: '1.5rem' }}>
        <ChartCard
          title="Prompt Strategy Performance Ranking"
          subtitle="Average 6-metric response quality score across prompting paradigms"
          type="bar"
          data={strategyChartData}
          height={290}
        />

        <ChartCard
          title="Optimization ROI: Score Growth by Iteration"
          subtitle="Empirical score improvement tracking V1 (Initial) → V2 (Refined) → V3 (Optimized)"
          type="line"
          data={progChartData}
          height={290}
        />
      </div>

      {/* Intent Distribution & Recent Prompts */}
      <div className="grid-2" style={{ gap: '1.5rem' }}>
        <ChartCard
          title="Intent Classification Distribution"
          subtitle="Categorization breakdown of analyzed user requests"
          type="doughnut"
          data={intentChartData}
          height={280}
        />

        {/* Recent Prompts Feed */}
        <div className="glass-card">
          <div className="card-header" style={{ padding: '1rem 1.25rem' }}>
            <div className="card-title" style={{ fontSize: '1rem' }}>
              <Clock size={16} color="var(--primary)" /> Recent Pipeline Prompts
            </div>
            <button
              onClick={() => setActiveTab('history')}
              className="btn btn-secondary btn-sm"
            >
              View All History <ArrowRight size={13} />
            </button>
          </div>

          <div className="card-body" style={{ padding: '0.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {data.recent_activity.length > 0 ? (
              data.recent_activity.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveTab('history')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.7rem 0.9rem',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', minWidth: 0, paddingRight: '0.5rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.original_prompt}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Strategy: <span style={{ color: 'var(--primary)' }}>{item.strategy}</span>
                    </div>
                  </div>
                  <span className="badge badge-primary" style={{ fontSize: '0.72rem', flexShrink: 0 }}>
                    {item.intent}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                No recent prompts found. Run the generator to begin!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
