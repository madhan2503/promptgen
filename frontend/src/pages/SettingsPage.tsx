import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Key,
  Cpu,
  Sliders,
  Database,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Lock
} from 'lucide-react';
import { api } from '../services/api';
import { SettingsData } from '../types';
import { useToast } from '../context/ToastContext';

interface SettingsPageProps {
  onSettingsUpdated: (newSettings: SettingsData) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onSettingsUpdated }) => {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reseeding, setReseeding] = useState(false);

  // Form State
  const [demoMode, setDemoMode] = useState(true);
  const [activeProvider, setActiveProvider] = useState('demo');
  const [activeModel, setActiveModel] = useState('gpt-4o-mini');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);

  const [openaiKey, setOpenaiKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');

  const { showToast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const s = await api.getSettings();
      setSettings(s);
      setDemoMode(s.demo_mode);
      setActiveProvider(s.active_provider);
      setActiveModel(s.active_model);
      setTemperature(s.temperature);
      setMaxTokens(s.max_tokens);
      setOllamaUrl(s.ollama_base_url);
    } catch (err) {
      console.error('Failed to load settings', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      const updated = await api.updateSettings({
        demo_mode: demoMode,
        active_provider: activeProvider,
        active_model: activeModel,
        temperature,
        max_tokens: maxTokens,
        openai_api_key: openaiKey || undefined,
        gemini_api_key: geminiKey || undefined,
        anthropic_api_key: anthropicKey || undefined,
        groq_api_key: groqKey || undefined,
        ollama_base_url: ollamaUrl
      });

      setSettings(updated);
      onSettingsUpdated(updated);
      setOpenaiKey('');
      setGeminiKey('');
      setAnthropicKey('');
      setGroqKey('');
      showToast('Settings and LLM configuration updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReseed = async () => {
    if (!window.confirm('Reseed the database with default research datasets and sample prompts?')) return;

    try {
      setReseeding(true);
      await api.reseedDatabase();
      showToast('Database successfully seeded with benchmark data!', 'success');
    } catch (err) {
      showToast('Failed to seed database.', 'error');
    } finally {
      setReseeding(false);
    }
  };

  if (loading || !settings) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading configuration settings...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', paddingBottom: '3rem', maxWidth: '1000px' }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.4rem' }}>
          <Settings size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            System Settings & AI Configuration
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5 }}>
          Configure LLM API providers, manage environment variables securely, or toggle Offline Demo Mode.
        </p>
      </div>

      {/* Demo Mode Banner */}
      <div
        className="glass-card"
        style={{
          padding: '1.5rem 2rem',
          borderLeft: `5px solid ${demoMode ? 'var(--accent-amber)' : 'var(--accent-emerald)'}`
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
              <Shield size={18} color={demoMode ? 'var(--accent-amber)' : 'var(--accent-emerald)'} />
              <span>Offline Demo Engine Status</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: 1.45 }}>
              When Demo Mode is enabled, realistic mock responses and evaluations are synthesized with zero external API key requirements.
            </p>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem' }}>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
            />
            <span>Enable Offline Demo Mode</span>
          </label>
        </div>
      </div>

      {/* LLM Provider & Model Selection */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Cpu size={18} color="var(--primary)" />
          <span>Active Provider & Hyperparameters</span>
        </h3>

        <div className="grid-2" style={{ gap: '1.25rem', marginBottom: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label">LLM Provider</label>
            <select
              className="form-select"
              value={activeProvider}
              onChange={(e) => setActiveProvider(e.target.value)}
            >
              <option value="demo">Demo Mock Engine (Zero Key Required)</option>
              <option value="openai">OpenAI (GPT-4o, GPT-4o-mini)</option>
              <option value="gemini">Google Gemini (Gemini 1.5 Flash/Pro)</option>
              <option value="anthropic">Anthropic Claude (Claude 3.5 Sonnet)</option>
              <option value="groq">Groq (Llama-3.1-8b/70b)</option>
              <option value="ollama">Ollama (Local Self-Hosted)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Active Model Identifier</label>
            <input
              type="text"
              className="form-input"
              value={activeModel}
              onChange={(e) => setActiveModel(e.target.value)}
              placeholder="e.g. gpt-4o-mini or gemini-1.5-flash"
            />
          </div>
        </div>

        {/* Sliders */}
        <div className="grid-2" style={{ gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Temperature</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{temperature}</span>
            </label>
            <input
              type="range"
              min="0.0"
              max="1.5"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Max Generation Tokens</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{maxTokens}</span>
            </label>
            <input
              type="range"
              min="512"
              max="4096"
              step="128"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>
        </div>
      </div>

      {/* Secure API Key Inputs */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={18} color="var(--accent-amber)" />
            <span>API Key Credentials (Stored Locally in Backend)</span>
          </h3>
          <span className="badge badge-emerald" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Lock size={12} /> Never Exposed to Client
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>OpenAI API Key</span>
              {settings.has_openai_key && <span style={{ color: 'var(--accent-emerald)', fontSize: '0.78rem' }}>✓ Key Active in Server</span>}
            </label>
            <input
              type="password"
              className="form-input"
              placeholder={settings.has_openai_key ? '•••••••••••••••••••• (Leave blank to keep existing)' : 'sk-...'}
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Google Gemini API Key</span>
              {settings.has_gemini_key && <span style={{ color: 'var(--accent-emerald)', fontSize: '0.78rem' }}>✓ Key Active in Server</span>}
            </label>
            <input
              type="password"
              className="form-input"
              placeholder={settings.has_gemini_key ? '•••••••••••••••••••• (Leave blank to keep existing)' : 'AIzaSy...'}
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Anthropic API Key</span>
              {settings.has_anthropic_key && <span style={{ color: 'var(--accent-emerald)', fontSize: '0.78rem' }}>✓ Key Active in Server</span>}
            </label>
            <input
              type="password"
              className="form-input"
              placeholder={settings.has_anthropic_key ? '•••••••••••••••••••• (Leave blank to keep existing)' : 'sk-ant-...'}
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Groq API Key</span>
              {settings.has_groq_key && <span style={{ color: 'var(--accent-emerald)', fontSize: '0.78rem' }}>✓ Key Active in Server</span>}
            </label>
            <input
              type="password"
              className="form-input"
              placeholder={settings.has_groq_key ? '•••••••••••••••••••• (Leave blank to keep existing)' : 'gsk_...'}
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <button
            onClick={handleSaveSettings}
            className="btn btn-primary"
            disabled={saving}
            style={{ padding: '0.75rem 2rem' }}
          >
            {saving ? 'Updating Configuration...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      {/* Database Maintenance */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Database size={17} color="var(--primary)" />
              <span>Database & Seed Dataset</span>
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Populate or refresh the SQLite database with realistic prompt histories and benchmark experiments.
            </p>
          </div>

          <button
            onClick={handleReseed}
            className="btn btn-secondary"
            disabled={reseeding}
          >
            <RefreshCw size={15} />
            {reseeding ? 'Seeding...' : 'Seed Sample Dataset'}
          </button>
        </div>
      </div>
    </div>
  );
};
