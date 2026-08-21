import React from 'react';
import { Cpu, Terminal, Zap, ShieldCheck } from 'lucide-react';
import { SettingsData } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: SettingsData | null;
  isProcessing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  settings,
  isProcessing
}) => {
  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'landing': return 'Adaptive Prompt Generator — Platform Overview';
      case 'dashboard': return 'Executive Analytics Dashboard';
      case 'generator': return 'Adaptive Prompt Engineering Workspace';
      case 'health': return 'Prompt Health Check & Diagnostic Tool';
      case 'compare': return 'Prompt Comparison Arena (A/B Testing)';
      case 'experiments': return 'Multi-Strategy Experimentation Lab';
      case 'history': return 'Prompt Archive & Version History';
      case 'analytics': return 'Empirical Research & Benchmark Insights';
      case 'settings': return 'System Settings & Provider Configuration';
      default: return 'Adaptive Prompt Generator';
    }
  };

  return (
    <header
      style={{
        height: '70px',
        backgroundColor: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {getTabTitle(activeTab)}
        </h1>
        {isProcessing && (
          <span className="badge badge-cyan" style={{ animation: 'pulse 1.5s infinite' }}>
            <Zap size={12} /> Processing Pipeline...
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        {/* Model/Provider Pill */}
        <div
          onClick={() => setActiveTab('settings')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.8rem',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            transition: 'border-color var(--transition-fast)'
          }}
          title="Click to configure AI providers and models"
        >
          <Cpu size={14} color="var(--primary)" />
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {settings?.demo_mode ? 'Demo Engine (Offline)' : settings?.active_provider.toUpperCase()}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
            {settings?.active_model || 'gpt-4o-mini'}
          </span>
        </div>

        {activeTab !== 'generator' && (
          <button
            onClick={() => setActiveTab('generator')}
            className="btn btn-primary btn-sm"
          >
            <Terminal size={14} /> Open Generator
          </button>
        )}
      </div>
    </header>
  );
};
