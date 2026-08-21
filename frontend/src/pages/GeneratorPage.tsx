import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  RotateCw,
  Cpu,
  Layers,
  Award,
  Zap,
  CheckCircle2,
  Sliders,
  History,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import {
  PromptGenerationResponse,
  PromptExecuteResponse,
  PromptVersionResponse,
  EvaluationResult
} from '../types';
import { PipelineStepper } from '../components/PipelineStepper';
import { AnalysisCard } from '../components/AnalysisCard';
import { PromptEditorCard } from '../components/PromptEditorCard';
import { ResponseViewerCard } from '../components/ResponseViewerCard';
import { EvaluationCard } from '../components/EvaluationCard';
import { OptimizationModal } from '../components/OptimizationModal';
import { useToast } from '../context/ToastContext';

interface GeneratorPageProps {
  initialPromptText?: string;
}

export const GeneratorPage: React.FC<GeneratorPageProps> = ({
  initialPromptText = ''
}) => {
  // Input State
  const [inputText, setInputText] = useState(initialPromptText || 'Give me a Java program to reverse a linked list.');
  const [overrideIntent, setOverrideIntent] = useState('Auto Detect');
  const [overrideAudience, setOverrideAudience] = useState('Auto Detect');
  const [overrideComplexity, setOverrideComplexity] = useState('Auto Detect');
  const [overrideFormat, setOverrideFormat] = useState('Auto Detect');
  const [overrideStrategy, setOverrideStrategy] = useState('Auto Detect');

  // Pipeline Execution State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [currentStage, setCurrentStage] = useState(0); // 0: Idle, 1: Analyzed, 3: Executed, 4: Optimized

  // Data State
  const [analysis, setAnalysis] = useState<PromptGenerationResponse | null>(null);
  const [engineeredPrompt, setEngineeredPrompt] = useState('');
  const [executeData, setExecuteData] = useState<PromptExecuteResponse | null>(null);
  const [versionHistory, setVersionHistory] = useState<PromptVersionResponse[]>([]);
  const [showOptModal, setShowOptModal] = useState(false);

  const { showToast } = useToast();

  // 1. Analyze and Generate Adaptive Prompt
  const handleAnalyzeAndGenerate = async () => {
    if (!inputText.trim()) {
      showToast('Please enter a request prompt.', 'error');
      return;
    }

    try {
      setIsAnalyzing(true);
      setCurrentStage(1);
      const res = await api.analyzePrompt({
        input_text: inputText,
        override_intent: overrideIntent,
        override_audience: overrideAudience,
        override_complexity: overrideComplexity,
        override_strategy: overrideStrategy,
        override_format: overrideFormat
      });

      setAnalysis(res);
      setEngineeredPrompt(res.engineered_prompt);
      setCurrentStage(2);
      setExecuteData(null);
      setVersionHistory([]);
      showToast('Intent analyzed and adaptive prompt constructed!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Analysis failed', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Execute Prompt with LLM Service
  const handleExecutePrompt = async () => {
    if (!engineeredPrompt.trim()) {
      showToast('No engineered prompt to execute.', 'error');
      return;
    }

    try {
      setIsExecuting(true);
      setCurrentStage(3);

      const res = await api.executePrompt({
        prompt_id: analysis?.id,
        original_prompt: inputText,
        engineered_prompt: engineeredPrompt,
        intent: analysis?.intent || 'General',
        selected_strategy: analysis?.selected_strategy || 'Structured Prompting',
        context: analysis?.context,
        version_number: 1
      });

      setExecuteData(res);
      setCurrentStage(5);

      // Record Version 1 in local history
      const v1: PromptVersionResponse = {
        id: res.version_id,
        version_number: 1,
        engineered_prompt: res.engineered_prompt,
        response_text: res.response_text,
        latency_ms: res.latency_ms,
        evaluation: res.evaluation,
        changes_applied: 'Initial adaptive execution'
      };
      setVersionHistory([v1]);

      if (res.evaluation.overall_score >= 88) {
        confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 } });
      }
      showToast('Prompt executed and evaluated across 6 metrics!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Execution failed', 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  // 3. Trigger Prompt Optimization Loop (V1 -> V2 -> V3)
  const handleTriggerOptimize = async () => {
    if (!executeData || !analysis) return;

    try {
      setIsOptimizing(true);
      const currentVerNum = versionHistory.length;

      const optRes = await api.optimizePrompt({
        prompt_id: executeData.prompt_id,
        original_prompt: inputText,
        current_prompt: engineeredPrompt,
        current_response: executeData.response_text,
        current_version: currentVerNum,
        evaluation: executeData.evaluation
      });

      setEngineeredPrompt(optRes.improved_prompt);

      // Update execute response view
      setExecuteData({
        prompt_id: optRes.prompt_id,
        version_id: optRes.prompt_id,
        version_number: optRes.new_version_number,
        engineered_prompt: optRes.improved_prompt,
        response_text: optRes.response_text,
        latency_ms: optRes.latency_ms,
        evaluation: optRes.evaluation,
        is_demo: optRes.is_demo
      });

      // Add to Version History
      const nextVer: PromptVersionResponse = {
        version_number: optRes.new_version_number,
        engineered_prompt: optRes.improved_prompt,
        response_text: optRes.response_text,
        latency_ms: optRes.latency_ms,
        evaluation: optRes.evaluation,
        changes_applied: optRes.changes_made
      };
      setVersionHistory((prev) => [...prev, nextVer]);
      setCurrentStage(6);

      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      showToast(`Prompt upgraded to Version ${optRes.new_version_number} (+${optRes.score_delta} pts)!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Optimization failed', 'error');
    } finally {
      setIsOptimizing(false);
    }
  };

  const samplePrompts = [
    'Give me a Java program to reverse a linked list.',
    'Explain normalization in DBMS.',
    'Explain cloud computing architecture and service models.',
    'Compare REST vs GraphQL for high-performance microservices.'
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '3rem' }}>
      {/* Visual Pipeline Stepper */}
      <PipelineStepper currentStage={currentStage} />

      {/* Main Workspace Split Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(360px, 440px) 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Left Column: User Input & Control Panel */}
        <div className="glass-card" style={{ padding: '1.5rem', position: 'sticky', top: '1.5rem' }}>
          <div className="card-title" style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>
            <Cpu size={18} color="var(--primary)" />
            <span>Prompt Request & Parameters</span>
          </div>

          {/* Quick Scenario Pills */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              Quick Templates
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {samplePrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setInputText(p)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.74rem', padding: '0.3rem 0.55rem' }}
                >
                  {p.slice(0, 24)}...
                </button>
              ))}
            </div>
          </div>

          {/* Request Textarea */}
          <div className="form-group">
            <label className="form-label">
              User Request / Prompt Idea
            </label>
            <textarea
              className="form-textarea"
              placeholder="e.g. Give me a Java program to reverse a linked list..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ minHeight: '130px', fontSize: '0.95rem' }}
            />
          </div>

          {/* Configuration Overrides Accordion */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Intent</label>
                <select
                  className="form-select"
                  value={overrideIntent}
                  onChange={(e) => setOverrideIntent(e.target.value)}
                  style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                >
                  <option>Auto Detect</option>
                  <option>Coding</option>
                  <option>Education</option>
                  <option>Explanation</option>
                  <option>Comparison</option>
                  <option>Research</option>
                  <option>Summarization</option>
                  <option>Creative Writing</option>
                  <option>Data Analysis</option>
                  <option>Decision Making</option>
                  <option>Planning</option>
                  <option>Brainstorming</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Target Audience</label>
                <select
                  className="form-select"
                  value={overrideAudience}
                  onChange={(e) => setOverrideAudience(e.target.value)}
                  style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                >
                  <option>Auto Detect</option>
                  <option>Beginner / Student</option>
                  <option>Developers & Technical</option>
                  <option>Senior Engineers</option>
                  <option>Executives & Leadership</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Complexity Level</label>
                <select
                  className="form-select"
                  value={overrideComplexity}
                  onChange={(e) => setOverrideComplexity(e.target.value)}
                  style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                >
                  <option>Auto Detect</option>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>Expert</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Strategy Blueprint</label>
                <select
                  className="form-select"
                  value={overrideStrategy}
                  onChange={(e) => setOverrideStrategy(e.target.value)}
                  style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                >
                  <option>Auto Detect</option>
                  <option>Structured + Constraint Prompting</option>
                  <option>Role + Structured Prompting</option>
                  <option>Comparative Prompting</option>
                  <option>Few-Shot Prompting</option>
                  <option>Critic/Refinement Prompting</option>
                  <option>Zero-Shot Prompting</option>
                </select>
              </div>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            onClick={handleAnalyzeAndGenerate}
            className="btn btn-primary"
            disabled={isAnalyzing}
            style={{ width: '100%', padding: '0.85rem', fontSize: '1rem' }}
          >
            <Sparkles size={17} />
            {isAnalyzing ? 'Analyzing Intent & Synthesizing...' : 'Generate Adaptive Prompt'}
          </button>
        </div>

        {/* Right Column: Dynamic Pipeline Stages */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {!analysis && !isAnalyzing ? (
            <div
              className="glass-card"
              style={{
                padding: '4rem 2rem',
                textAlign: 'center',
                color: 'var(--text-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem'
              }}
            >
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Sparkles size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                Awaiting Request Input
              </h3>
              <p style={{ maxWidth: '440px', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Enter your query on the left or select a sample template to start the multi-stage intent detection and prompt synthesis pipeline.
              </p>
            </div>
          ) : null}

          {/* Stage 1: AI Intent & Context Analysis Card */}
          {analysis && (
            <AnalysisCard
              intent={analysis.intent}
              confidence={analysis.intent_confidence}
              context={analysis.context}
              strategy={analysis.selected_strategy}
              rationale={analysis.strategy_rationale}
              structureComponents={analysis.structure_components}
            />
          )}

          {/* Stage 2: Code-style Editable Optimized Prompt Card */}
          {analysis && (
            <PromptEditorCard
              originalPrompt={analysis.original_prompt}
              engineeredPrompt={engineeredPrompt}
              setEngineeredPrompt={setEngineeredPrompt}
              onExecute={handleExecutePrompt}
              onRegenerate={handleAnalyzeAndGenerate}
              isExecuting={isExecuting}
            />
          )}

          {/* Stage 3: LLM Response Viewer */}
          {executeData && (
            <ResponseViewerCard
              responseText={executeData.response_text}
              latencyMs={executeData.latency_ms}
              isDemo={executeData.is_demo}
              versionNumber={executeData.version_number}
            />
          )}

          {/* Stage 4: 6-Dimensional Response Evaluation Card */}
          {executeData && (
            <EvaluationCard
              evaluation={executeData.evaluation}
              versionNumber={executeData.version_number}
              onTriggerOptimize={handleTriggerOptimize}
              isOptimizing={isOptimizing}
            />
          )}

          {/* Optimization History Floating Bar */}
          {versionHistory.length > 1 && (
            <div
              className="glass-card"
              style={{
                padding: '1rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                background: 'rgba(6, 182, 212, 0.04)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <TrendingUp size={20} color="var(--accent-cyan)" />
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                    Optimization Chain: {versionHistory.length} Iterations Logged
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Initial Score: {versionHistory[0].evaluation?.overall_score} → Latest Score: {executeData?.evaluation.overall_score}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowOptModal(true)}
                className="btn btn-secondary btn-sm"
              >
                Inspect All Versions & Diffs
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Multi-Version Optimization Comparison Modal */}
      <OptimizationModal
        isOpen={showOptModal}
        onClose={() => setShowOptModal(false)}
        versions={versionHistory}
      />
    </div>
  );
};
