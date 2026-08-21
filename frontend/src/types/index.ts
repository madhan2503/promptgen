export interface ContextExtractionResult {
  topic: string;
  goal: string;
  audience: string;
  desired_output: string;
  technical_domain: string;
  complexity_level: string;
  constraints: string[];
  required_format: string;
}

export interface IntentDetectionResult {
  intent: string;
  confidence: number;
  secondary_intents: Array<{ intent: string; confidence: number }>;
  rationale: string;
}

export interface StrategySelectionResult {
  recommended_strategy: string;
  secondary_strategies: string[];
  strategy_rationale: string;
  structure_components: string[];
}

export interface EvaluationResult {
  relevance: number;
  clarity: number;
  completeness: number;
  instruction_following: number;
  accuracy: number;
  consistency: number;
  overall_score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

export interface PromptVersionResponse {
  id?: number;
  version_number: number;
  engineered_prompt: string;
  response_text: string;
  weaknesses_identified?: string;
  changes_applied?: string;
  latency_ms: number;
  evaluation?: EvaluationResult;
  created_at?: string;
}

export interface PromptGenerationResponse {
  id?: number;
  original_prompt: string;
  intent: string;
  intent_confidence: number;
  context: ContextExtractionResult;
  selected_strategy: string;
  strategy_rationale: string;
  engineered_prompt: string;
  structure_components: string[];
  is_demo: boolean;
}

export interface PromptExecuteResponse {
  prompt_id?: number;
  version_id?: number;
  version_number: number;
  engineered_prompt: string;
  response_text: string;
  latency_ms: number;
  evaluation: EvaluationResult;
  is_demo: boolean;
}

export interface PromptOptimizeResponse {
  prompt_id?: number;
  new_version_number: number;
  improved_prompt: string;
  weaknesses_addressed: string[];
  changes_made: string;
  response_text: string;
  latency_ms: number;
  evaluation: EvaluationResult;
  score_delta: number;
  is_demo: boolean;
}

export interface HealthCheckIssue {
  category: string;
  severity: 'high' | 'medium' | 'low';
  message: string;
  recommendation: string;
}

export interface HealthCheckResponse {
  prompt_text: string;
  health_score: number;
  missing_elements: string[];
  detected_strengths: string[];
  issues: HealthCheckIssue[];
  enhanced_prompt: string;
  recommendation_summary: string;
}

export interface ComparisonMetricDelta {
  metric: string;
  score_a: number;
  score_b: number;
  delta: number;
}

export interface ComparisonResponse {
  prompt_a: string;
  prompt_b: string;
  task_description: string;
  response_a: string;
  response_b: string;
  eval_a: EvaluationResult;
  eval_b: EvaluationResult;
  metric_comparison: ComparisonMetricDelta[];
  winner: string;
  summary_analysis: string;
  is_demo: boolean;
}

export interface StrategyBenchmarkItem {
  strategy_name: string;
  engineered_prompt: string;
  response_text: string;
  overall_score: number;
  relevance: number;
  clarity: number;
  completeness: number;
  instruction_following: number;
  accuracy: number;
  consistency: number;
  latency_ms: number;
  strengths: string[];
  weaknesses: string[];
}

export interface ExperimentReportResponse {
  experiment_id?: number;
  topic: string;
  timestamp: string;
  benchmarks: StrategyBenchmarkItem[];
  best_performing_strategy: string;
  highest_score: number;
  average_score: number;
  improvement_vs_zero_shot: number;
  executive_summary: string;
  is_demo: boolean;
}

export interface PromptHistoryItem {
  id: number;
  original_prompt: string;
  intent: string;
  intent_confidence: number;
  topic: string;
  target_audience: string;
  complexity_level: string;
  selected_strategy: string;
  created_at: string;
  version_count: number;
  best_score: number;
  latest_score: number;
  is_demo: boolean;
}

export interface PromptDetailResponse {
  id: number;
  original_prompt: string;
  intent: string;
  intent_confidence: number;
  topic: string;
  target_audience: string;
  complexity_level: string;
  technical_domain: string;
  constraints: string[];
  output_format: string;
  selected_strategy: string;
  strategy_rationale: string;
  is_demo: boolean;
  created_at: string;
  versions: PromptVersionResponse[];
}

export interface StrategyPerformanceStat {
  strategy: string;
  sample_count: number;
  average_score: number;
  win_rate_percent: number;
  avg_relevance: number;
  avg_clarity: number;
  avg_completeness: number;
  avg_instruction_following: number;
}

export interface IntentStat {
  intent: string;
  count: number;
  percentage: number;
  avg_score: number;
}

export interface OptimizationGainStat {
  version: string;
  avg_score: number;
  avg_gain: number;
}

export interface AnalyticsDashboardResponse {
  total_prompts: number;
  total_optimizations: number;
  total_experiments: number;
  avg_prompt_health: number;
  avg_response_quality: number;
  most_used_strategy: string;
  best_performing_strategy: string;
  strategy_performance: StrategyPerformanceStat[];
  intent_distribution: IntentStat[];
  optimization_progression: OptimizationGainStat[];
  recent_activity: Array<{
    id: number;
    original_prompt: string;
    intent: string;
    strategy: string;
    created_at: string;
  }>;
}

export interface SettingsData {
  demo_mode: boolean;
  active_provider: string;
  active_model: string;
  temperature: number;
  max_tokens: number;
  has_openai_key: boolean;
  has_gemini_key: boolean;
  has_anthropic_key: boolean;
  has_groq_key: boolean;
  ollama_base_url: string;
}
