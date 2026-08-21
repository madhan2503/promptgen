import React, { useState } from 'react';
import { Terminal, Copy, Check, Edit3, Play, RotateCw, Eye } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface PromptEditorCardProps {
  originalPrompt: string;
  engineeredPrompt: string;
  setEngineeredPrompt: (prompt: string) => void;
  onExecute: () => void;
  onRegenerate: () => void;
  isExecuting: boolean;
}

export const PromptEditorCard: React.FC<PromptEditorCardProps> = ({
  originalPrompt,
  engineeredPrompt,
  setEngineeredPrompt,
  onExecute,
  onRegenerate,
  isExecuting
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(engineeredPrompt);
    setCopied(true);
    showToast('Engineered prompt copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
      <div className="card-header">
        <div className="card-title">
          <Terminal size={18} color="var(--accent-cyan)" />
          <span>Stage 2: Engineered Prompt (Editable)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="btn btn-secondary btn-sm"
          >
            {isEditing ? <Eye size={14} /> : <Edit3 size={14} />}
            {isEditing ? 'Preview Mode' : 'Edit Prompt'}
          </button>
          <button
            onClick={handleCopy}
            className="btn btn-secondary btn-sm"
          >
            {copied ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="card-body" style={{ padding: '1rem 1.5rem' }}>
        {/* Original Prompt Summary Pill */}
        <div
          style={{
            marginBottom: '0.85rem',
            padding: '0.6rem 0.9rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)'
          }}
        >
          <span style={{ fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.72rem', marginRight: '0.5rem' }}>
            User Request:
          </span>
          <span style={{ color: 'var(--text-primary)', fontStyle: 'italic' }}>
            "{originalPrompt}"
          </span>
        </div>

        {/* Code View / Textarea */}
        <div className="code-editor-card">
          <div className="code-header">
            <span>STRUCTURED_PROMPT_PAYLOAD.md</span>
            <span style={{ fontSize: '0.75rem' }}>
              {isEditing ? 'Editable Mode' : 'Read-Only Blueprint'}
            </span>
          </div>

          {isEditing ? (
            <textarea
              className="code-content"
              value={engineeredPrompt}
              onChange={(e) => setEngineeredPrompt(e.target.value)}
              style={{
                width: '100%',
                minHeight: '260px',
                background: '#040711',
                border: 'none',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                color: '#38bdf8'
              }}
            />
          ) : (
            <div className="code-content" style={{ color: '#e2e8f0' }}>
              {engineeredPrompt}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            onClick={onRegenerate}
            className="btn btn-secondary btn-sm"
            disabled={isExecuting}
          >
            <RotateCw size={14} /> Regenerate Blueprint
          </button>

          <button
            onClick={onExecute}
            className="btn btn-primary"
            disabled={isExecuting}
            style={{ padding: '0.65rem 1.5rem' }}
          >
            <Play size={16} fill="currentColor" />
            {isExecuting ? 'Executing LLM Pipeline...' : 'Execute Prompt with LLM'}
          </button>
        </div>
      </div>
    </div>
  );
};
