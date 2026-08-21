import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  Filter,
  Trash2,
  Terminal,
  Eye,
  Clock,
  Layers,
  Award,
  X,
  Copy
} from 'lucide-react';
import { api } from '../services/api';
import { PromptHistoryItem, PromptDetailResponse } from '../types';
import { useToast } from '../context/ToastContext';

interface HistoryPageProps {
  onLoadIntoGenerator: (promptText: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onLoadIntoGenerator }) => {
  const [historyItems, setHistoryItems] = useState<PromptHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIntent, setSelectedIntent] = useState('All');
  const [selectedStrategy, setSelectedStrategy] = useState('All');
  const [activeDetail, setActiveDetail] = useState<PromptDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    fetchHistory();
  }, [search, selectedIntent, selectedStrategy]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const items = await api.getHistory({
        search: search || undefined,
        intent: selectedIntent !== 'All' ? selectedIntent : undefined,
        strategy: selectedStrategy !== 'All' ? selectedStrategy : undefined
      });
      setHistoryItems(items);
    } catch (err) {
      console.error('Failed to fetch prompt history', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInspectPrompt = async (id: number) => {
    try {
      setDetailLoading(true);
      const detail = await api.getPromptDetail(id);
      setActiveDetail(detail);
    } catch (err) {
      showToast('Failed to load prompt details.', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeletePrompt = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this prompt and all its optimization history?')) return;

    try {
      await api.deletePrompt(id);
      setHistoryItems((prev) => prev.filter((p) => p.id !== id));
      if (activeDetail?.id === id) setActiveDetail(null);
      showToast('Prompt record deleted successfully.', 'success');
    } catch (err) {
      showToast('Failed to delete prompt record.', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem', paddingBottom: '3rem' }}>
      {/* Page Header */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.5rem' }}>
          <History size={24} color="var(--primary)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Prompt Archive & Version History
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '800px', lineHeight: 1.5 }}>
          Search, filter, and inspect previously generated prompts, their 6-metric response evaluations, and iterative optimization histories.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div className="grid-3" style={{ gap: '1rem', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search prompts or topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.4rem' }}
            />
          </div>

          {/* Intent Filter */}
          <select
            className="form-select"
            value={selectedIntent}
            onChange={(e) => setSelectedIntent(e.target.value)}
          >
            <option value="All">All Intents (Filter)</option>
            <option value="Coding">Coding</option>
            <option value="Education">Education</option>
            <option value="Explanation">Explanation</option>
            <option value="Comparison">Comparison</option>
            <option value="Research">Research</option>
            <option value="Summarization">Summarization</option>
            <option value="Creative Writing">Creative Writing</option>
          </select>

          {/* Strategy Filter */}
          <select
            className="form-select"
            value={selectedStrategy}
            onChange={(e) => setSelectedStrategy(e.target.value)}
          >
            <option value="All">All Strategies (Filter)</option>
            <option value="Structured + Constraint Prompting">Structured + Constraint</option>
            <option value="Role + Structured Prompting">Role + Structured</option>
            <option value="Comparative Prompting">Comparative Prompting</option>
            <option value="Few-Shot Prompting">Few-Shot Prompting</option>
            <option value="Critic/Refinement Prompting">Critic/Refinement</option>
            <option value="Zero-Shot Prompting">Zero-Shot</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
              <th style={{ padding: '0.9rem 1.25rem' }}>Prompt / Topic</th>
              <th style={{ padding: '0.9rem 1rem' }}>Intent</th>
              <th style={{ padding: '0.9rem 1rem' }}>Strategy Blueprint</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>Versions</th>
              <th style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>Quality Score</th>
              <th style={{ padding: '0.9rem 1.25rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {historyItems.length > 0 ? (
              historyItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => handleInspectPrompt(item.id)}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    cursor: 'pointer',
                    transition: 'background var(--transition-fast)'
                  }}
                  className="table-row-hover"
                >
                  <td style={{ padding: '0.9rem 1.25rem', maxWidth: '340px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.topic || item.original_prompt}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      "{item.original_prompt}"
                    </div>
                  </td>

                  <td style={{ padding: '0.9rem 1rem' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                      {item.intent}
                    </span>
                  </td>

                  <td style={{ padding: '0.9rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {item.selected_strategy}
                  </td>

                  <td style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>
                    <span className="badge badge-cyan" style={{ fontSize: '0.72rem' }}>
                      V{item.version_count}
                    </span>
                  </td>

                  <td style={{ padding: '0.9rem 1rem', textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 800, color: item.best_score >= 88 ? 'var(--accent-emerald)' : 'var(--primary)' }}>
                    {item.best_score}/100
                  </td>

                  <td style={{ padding: '0.9rem 1.25rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadIntoGenerator(item.original_prompt);
                        }}
                        className="btn btn-secondary btn-sm"
                        title="Reuse in Generator"
                      >
                        <Terminal size={13} /> Reuse
                      </button>
                      <button
                        onClick={(e) => handleDeletePrompt(item.id, e)}
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--accent-rose)' }}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  {loading ? 'Loading prompt history...' : 'No prompt records matching filters.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detailed Inspection Drawer / Modal */}
      {activeDetail && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '900px' }}>
            <div className="card-header" style={{ padding: '1.25rem 1.75rem' }}>
              <div className="card-title">
                <Award size={20} color="var(--primary)" />
                <span>Prompt Detail: {activeDetail.topic}</span>
              </div>
              <button
                onClick={() => setActiveDetail(null)}
                className="btn btn-secondary btn-icon"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Context Summary */}
              <div className="glass-panel" style={{ padding: '1rem 1.25rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem' }}>
                  <div><strong>Intent:</strong> <span style={{ color: 'var(--primary)' }}>{activeDetail.intent} ({activeDetail.intent_confidence}%)</span></div>
                  <div><strong>Domain:</strong> <span>{activeDetail.technical_domain}</span></div>
                  <div><strong>Audience:</strong> <span>{activeDetail.target_audience}</span></div>
                  <div><strong>Complexity:</strong> <span>{activeDetail.complexity_level}</span></div>
                  <div><strong>Strategy:</strong> <span style={{ color: 'var(--accent-cyan)' }}>{activeDetail.selected_strategy}</span></div>
                </div>
              </div>

              {/* Version History Tabs */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.8rem' }}>
                  Optimization Versions ({activeDetail.versions.length})
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {activeDetail.versions.map((ver) => (
                    <div key={ver.version_number} className="glass-panel" style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                        <span className="badge badge-primary">Version {ver.version_number}</span>
                        {ver.evaluation && (
                          <span style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-emerald)' }}>
                            Score: {ver.evaluation.overall_score}/100
                          </span>
                        )}
                      </div>

                      <div className="grid-2" style={{ gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                            Engineered Prompt
                          </div>
                          <div
                            style={{
                              background: '#050811',
                              padding: '0.75rem',
                              borderRadius: 'var(--radius-sm)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.8rem',
                              color: '#93c5fd',
                              maxHeight: '180px',
                              overflowY: 'auto',
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {ver.engineered_prompt}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                            AI Response
                          </div>
                          <div
                            style={{
                              background: 'var(--bg-tertiary)',
                              padding: '0.75rem',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.82rem',
                              maxHeight: '180px',
                              overflowY: 'auto',
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {ver.response_text}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem' }}>
                <button
                  onClick={() => {
                    onLoadIntoGenerator(activeDetail.original_prompt);
                    setActiveDetail(null);
                  }}
                  className="btn btn-primary"
                >
                  <Terminal size={15} /> Load in Workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
