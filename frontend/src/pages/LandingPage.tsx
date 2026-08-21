import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Cpu,
  Target,
  Layers,
  Award,
  TrendingUp,
  GitCompare,
  FlaskConical,
  ActivitySquare,
  CheckCircle2,
  BrainCircuit,
  Zap
} from 'lucide-react';

interface LandingPageProps {
  setActiveTab: (tab: string) => void;
  onSelectSamplePrompt: (promptText: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  setActiveTab,
  onSelectSamplePrompt
}) => {
  const samplePrompts = [
    {
      title: 'Coding Data Structure',
      text: 'Give me a Java program to reverse a linked list.',
      intent: 'Coding',
      strategy: 'Structured + Constraint'
    },
    {
      title: 'Database Education',
      text: 'Explain normalization in DBMS.',
      intent: 'Education',
      strategy: 'Role + Structured'
    },
    {
      title: 'Cloud Architecture',
      text: 'Explain cloud computing service models (IaaS, PaaS, SaaS).',
      intent: 'Explanation',
      strategy: 'Structured Prompting'
    },
    {
      title: 'System Trade-offs',
      text: 'Compare REST APIs vs GraphQL for high-throughput mobile apps.',
      intent: 'Comparison',
      strategy: 'Comparative Prompting'
    }
  ];

  const pipelineStages = [
    { num: '01', title: 'Intent Detection', desc: '12+ semantic categories with confidence scoring.', icon: Target },
    { num: '02', title: 'Context Extraction', desc: 'Extracts domain, audience, complexity & constraints.', icon: Layers },
    { num: '03', title: 'Strategy Selection', desc: 'Assigns optimal scaffold (Role, Few-Shot, Structured).', icon: BrainCircuit },
    { num: '04', title: 'Prompt Generation', desc: 'Builds modular blueprint (ROLE, OBJECTIVE, RULES).', icon: Cpu },
    { num: '05', title: 'LLM Execution', desc: 'Connects to real LLM providers or rich Demo Mode.', icon: Zap },
    { num: '06', title: 'Response Evaluation', desc: 'Evaluates output across 6 core metrics (0–100).', icon: Award },
    { num: '07', title: 'Prompt Optimization', desc: 'Iterative weakness-driven refinement loop (V1 → V3).', icon: TrendingUp },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', paddingBottom: '3rem' }}>
      {/* Hero Section */}
      <div
        style={{
          textAlign: 'center',
          padding: '4rem 1.5rem 3rem 1.5rem',
          borderRadius: 'var(--radius-xl)',
          background: 'radial-gradient(circle at 50% 20%, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.05) 50%, transparent 80%)',
          border: '1px solid var(--border-color)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', background: 'var(--primary-light)', border: '1px solid rgba(99, 102, 241, 0.3)', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '1.5rem' }}>
          <Sparkles size={15} /> Systematic Prompt Engineering Platform
        </div>

        <h1
          style={{
            fontSize: '2.8rem',
            fontWeight: 800,
            lineHeight: 1.2,
            marginBottom: '1.25rem',
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, #ffffff 30%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          Adaptive Prompt Generator
        </h1>

        <p
          style={{
            fontSize: '1.15rem',
            color: 'var(--text-secondary)',
            maxWidth: '780px',
            margin: '0 auto 2rem auto',
            lineHeight: 1.65
          }}
        >
          <strong>Prompt engineering is not just writing a better sentence.</strong> It is a systematic process of analyzing intent, selecting a strategy, constructing instructions, evaluating outputs, and iteratively improving the prompt.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('generator')}
            className="btn btn-primary btn-lg"
          >
            <Zap size={18} /> Launch Prompt Generator <ArrowRight size={18} />
          </button>
          <button
            onClick={() => setActiveTab('experiments')}
            className="btn btn-secondary btn-lg"
          >
            <FlaskConical size={18} /> Open Experiment Lab
          </button>
        </div>
      </div>

      {/* Quick Launch Pre-Built Scenarios */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Explore Demonstration Scenarios
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Click any scenario to immediately load and test the adaptive engineering pipeline.
            </p>
          </div>
        </div>

        <div className="grid-4">
          {samplePrompts.map((s, idx) => (
            <div
              key={idx}
              className="glass-card"
              onClick={() => onSelectSamplePrompt(s.text)}
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                transition: 'all var(--transition-normal)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>{s.intent}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.strategy}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  {s.title}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.4 }}>
                  "{s.text}"
                </p>
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 600, fontSize: '0.82rem' }}>
                <span>Run in Generator</span> <ArrowRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7-Stage End-to-End Pipeline Visualization */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span className="badge badge-cyan" style={{ marginBottom: '0.5rem' }}>Engine Architecture</span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            The Adaptive Prompt Engineering Pipeline
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '600px', margin: '0.4rem auto 0 auto' }}>
            Every request travels through an automated 7-stage pipeline ensuring deterministic accuracy and quality.
          </p>
        </div>

        <div className="grid-3" style={{ gap: '1.2rem' }}>
          {pipelineStages.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.num}
                className="glass-panel"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'flex-start',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-lg)'
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 800, textTransform: 'uppercase' }}>
                    Stage {stage.num}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', margin: '0.2rem 0' }}>
                    {stage.title}
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Matrix / Capabilities */}
      <div className="grid-3" style={{ gap: '1.5rem' }}>
        <div
          className="glass-card"
          onClick={() => setActiveTab('health')}
          style={{ padding: '1.5rem', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', color: 'var(--accent-emerald)' }}>
            <ActivitySquare size={22} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Prompt Health Check
            </h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
            Diagnose raw prompts for missing audience, missing constraints, ambiguous scopes, and conflicting rules with a 0–100 health score.
          </p>
          <div style={{ color: 'var(--accent-emerald)', fontWeight: 600, fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Try Health Diagnostic <ArrowRight size={14} />
          </div>
        </div>

        <div
          className="glass-card"
          onClick={() => setActiveTab('compare')}
          style={{ padding: '1.5rem', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', color: 'var(--primary)' }}>
            <GitCompare size={22} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Prompt Comparison Arena
            </h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
            Battle Prompt A against Prompt B side-by-side with 6-metric response evaluations, delta radar charts, and winner analysis.
          </p>
          <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Enter Comparison Arena <ArrowRight size={14} />
          </div>
        </div>

        <div
          className="glass-card"
          onClick={() => setActiveTab('experiments')}
          style={{ padding: '1.5rem', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', color: 'var(--accent-cyan)' }}>
            <FlaskConical size={22} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Experimentation Lab
            </h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
            Execute any topic across multiple strategies in parallel, evaluate outputs with uniform rubrics, and download CSV benchmark reports.
          </p>
          <div style={{ color: 'var(--accent-cyan)', fontWeight: 600, fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Run Research Experiment <ArrowRight size={14} />
          </div>
        </div>
      </div>
    </div>
  );
};
