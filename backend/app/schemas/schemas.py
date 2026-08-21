from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class ContextExtractionResult(BaseModel):
    topic: str = ""
    goal: str = ""
    audience: str = "General"
    desired_output: str = "Clear explanation"
    technical_domain: str = "General"
    complexity_level: str = "Intermediate"
    constraints: List[str] = Field(default_factory=list)
    required_format: str = "Markdown"

class IntentDetectionResult(BaseModel):
    intent: str
    confidence: float
    secondary_intents: List[Dict[str, Any]] = Field(default_factory=list)
    rationale: str = ""

class StrategySelectionResult(BaseModel):
    recommended_strategy: str
    secondary_strategies: List[str] = Field(default_factory=list)
    strategy_rationale: str = ""
    structure_components: List[str] = Field(default_factory=list)

class EvaluationResult(BaseModel):
    relevance: int = Field(..., ge=0, le=100)
    clarity: int = Field(..., ge=0, le=100)
    completeness: int = Field(..., ge=0, le=100)
    instruction_following: int = Field(..., ge=0, le=100)
    accuracy: int = Field(..., ge=0, le=100)
    consistency: int = Field(..., ge=0, le=100)
    overall_score: int = Field(..., ge=0, le=100)
    strengths: List[str] = Field(default_factory=list)
    weaknesses: List[str] = Field(default_factory=list)
    suggestions: List[str] = Field(default_factory=list)

class PromptVersionResponse(BaseModel):
    id: Optional[int] = None
    version_number: int = 1
    engineered_prompt: str
    response_text: str = ""
    weaknesses_identified: Optional[str] = ""
    changes_applied: Optional[str] = ""
    latency_ms: int = 0
    evaluation: Optional[EvaluationResult] = None
    created_at: Optional[datetime] = None

class PromptAnalyzeRequest(BaseModel):
    input_text: str
    override_intent: Optional[str] = None
    override_audience: Optional[str] = None
    override_complexity: Optional[str] = None
    override_domain: Optional[str] = None
    override_strategy: Optional[str] = None
    override_format: Optional[str] = None

class PromptGenerationResponse(BaseModel):
    id: Optional[int] = None
    original_prompt: str
    intent: str
    intent_confidence: float
    context: ContextExtractionResult
    selected_strategy: str
    strategy_rationale: str
    engineered_prompt: str
    structure_components: List[str] = Field(default_factory=list)
    is_demo: bool = True

class PromptExecuteRequest(BaseModel):
    prompt_id: Optional[int] = None
    original_prompt: str
    engineered_prompt: str
    intent: str = "Education"
    selected_strategy: str = "Structured Prompting"
    context: Optional[ContextExtractionResult] = None
    version_number: int = 1
    custom_instructions: Optional[str] = None

class PromptExecuteResponse(BaseModel):
    prompt_id: Optional[int] = None
    version_id: Optional[int] = None
    version_number: int = 1
    engineered_prompt: str
    response_text: str
    latency_ms: int
    evaluation: EvaluationResult
    is_demo: bool = True

class PromptOptimizeRequest(BaseModel):
    prompt_id: Optional[int] = None
    original_prompt: str
    current_prompt: str
    current_response: str
    current_version: int = 1
    evaluation: EvaluationResult
    focus_weaknesses: Optional[List[str]] = None

class PromptOptimizeResponse(BaseModel):
    prompt_id: Optional[int] = None
    new_version_number: int = 2
    improved_prompt: str
    weaknesses_addressed: List[str]
    changes_made: str
    response_text: str
    latency_ms: int
    evaluation: EvaluationResult
    score_delta: int
    is_demo: bool = True

# Health Check Schemas
class HealthCheckIssue(BaseModel):
    category: str
    severity: str  # "high", "medium", "low"
    message: str
    recommendation: str

class HealthCheckRequest(BaseModel):
    prompt_text: str

class HealthCheckResponse(BaseModel):
    prompt_text: str
    health_score: int
    missing_elements: List[str]
    detected_strengths: List[str]
    issues: List[HealthCheckIssue]
    enhanced_prompt: str
    recommendation_summary: str

# Comparison Schemas
class ComparisonRequest(BaseModel):
    prompt_a: str
    prompt_b: str
    task_description: Optional[str] = ""

class ComparisonMetricDelta(BaseModel):
    metric: str
    score_a: int
    score_b: int
    delta: int

class ComparisonResponse(BaseModel):
    prompt_a: str
    prompt_b: str
    task_description: str
    response_a: str
    response_b: str
    eval_a: EvaluationResult
    eval_b: EvaluationResult
    metric_comparison: List[ComparisonMetricDelta]
    winner: str
    summary_analysis: str
    is_demo: bool = True

# Experiment Schemas
class ExperimentRunRequest(BaseModel):
    topic: str
    strategies: List[str]
    custom_constraints: Optional[str] = None

class StrategyBenchmarkItem(BaseModel):
    strategy_name: str
    engineered_prompt: str
    response_text: str
    overall_score: int
    relevance: int
    clarity: int
    completeness: int
    instruction_following: int
    accuracy: int
    consistency: int
    latency_ms: int
    strengths: List[str]
    weaknesses: List[str]

class ExperimentReportResponse(BaseModel):
    experiment_id: Optional[int] = None
    topic: str
    timestamp: datetime
    benchmarks: List[StrategyBenchmarkItem]
    best_performing_strategy: str
    highest_score: int
    average_score: float
    improvement_vs_zero_shot: float
    executive_summary: str
    is_demo: bool = True

# History & Detail Schemas
class PromptHistoryItem(BaseModel):
    id: int
    original_prompt: str
    intent: str
    intent_confidence: float
    topic: str
    target_audience: str
    complexity_level: str
    selected_strategy: str
    created_at: datetime
    version_count: int
    best_score: int
    latest_score: int
    is_demo: bool

class PromptDetailResponse(BaseModel):
    id: int
    original_prompt: str
    intent: str
    intent_confidence: float
    topic: str
    target_audience: str
    complexity_level: str
    technical_domain: str
    constraints: List[str]
    output_format: str
    selected_strategy: str
    strategy_rationale: str
    is_demo: bool
    created_at: datetime
    versions: List[PromptVersionResponse]

# Analytics Schemas
class StrategyPerformanceStat(BaseModel):
    strategy: str
    sample_count: int
    average_score: float
    win_rate_percent: float
    avg_relevance: float
    avg_clarity: float
    avg_completeness: float
    avg_instruction_following: float

class IntentStat(BaseModel):
    intent: str
    count: int
    percentage: float
    avg_score: float

class OptimizationGainStat(BaseModel):
    version: str
    avg_score: float
    avg_gain: float

class AnalyticsDashboardResponse(BaseModel):
    total_prompts: int
    total_optimizations: int
    total_experiments: int
    avg_prompt_health: float
    avg_response_quality: float
    most_used_strategy: str
    best_performing_strategy: str
    strategy_performance: List[StrategyPerformanceStat]
    intent_distribution: List[IntentStat]
    optimization_progression: List[OptimizationGainStat]
    recent_activity: List[Dict[str, Any]]

# Settings Schemas
class SettingsData(BaseModel):
    demo_mode: bool
    active_provider: str
    active_model: str
    temperature: float
    max_tokens: int
    has_openai_key: bool
    has_gemini_key: bool
    has_anthropic_key: bool
    has_groq_key: bool
    ollama_base_url: str

class SettingsUpdateRequest(BaseModel):
    demo_mode: Optional[bool] = None
    active_provider: Optional[str] = None
    active_model: Optional[str] = None
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None
    openai_api_key: Optional[str] = None
    gemini_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    groq_api_key: Optional[str] = None
    ollama_base_url: Optional[str] = None
