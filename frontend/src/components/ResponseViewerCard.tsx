import React, { useState } from 'react';
import { Bot, Copy, Check, Clock, FileText, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface ResponseViewerCardProps {
  responseText: string;
  latencyMs: number;
  isDemo: boolean;
  versionNumber: number;
}

export const ResponseViewerCard: React.FC<ResponseViewerCardProps> = ({
  responseText,
  latencyMs,
  isDemo,
  versionNumber
}) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(responseText);
    setCopied(true);
    showToast('AI response copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = responseText.trim().split(/\s+/).length;

  return (
    <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
      <div className="card-header">
        <div className="card-title">
          <Bot size={18} color="var(--accent-emerald)" />
          <span>Stage 3: LLM Response (Version {versionNumber})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {isDemo && (
            <span className="badge badge-amber" style={{ fontSize: '0.72rem' }}>
              Demo Response
            </span>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <Clock size={13} /> {latencyMs}ms
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <FileText size={13} /> {wordCount} words
          </div>
          <button
            onClick={handleCopy}
            className="btn btn-secondary btn-sm"
          >
            {copied ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="card-body" style={{ maxHeight: '550px', overflowY: 'auto' }}>
        <div className="markdown-body" style={{ whiteSpace: 'pre-wrap' }}>
          {responseText}
        </div>
      </div>
    </div>
  );
};
