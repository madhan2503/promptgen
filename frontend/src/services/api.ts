import {
  PromptGenerationResponse,
  PromptExecuteResponse,
  PromptOptimizeResponse,
  HealthCheckResponse,
  ComparisonResponse,
  ExperimentReportResponse,
  PromptHistoryItem,
  PromptDetailResponse,
  AnalyticsDashboardResponse,
  SettingsData,
  EvaluationResult,
  ContextExtractionResult
} from '../types';

const getApiBase = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_URL || (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    const trimmed = envUrl.trim();
    return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
  }
  return '/api';
};

const API_BASE = getApiBase();

export const api = {
  // Pipeline
  async analyzePrompt(payload: {
    input_text: string;
    override_intent?: string;
    override_audience?: string;
    override_complexity?: string;
    override_domain?: string;
    override_strategy?: string;
    override_format?: string;
  }): Promise<PromptGenerationResponse> {
    const res = await fetch(`${API_BASE}/pipeline/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to analyze prompt' }));
      throw new Error(err.detail || 'Failed to analyze prompt');
    }
    return res.json();
  },

  async executePrompt(payload: {
    prompt_id?: number;
    original_prompt: string;
    engineered_prompt: string;
    intent?: string;
    selected_strategy?: string;
    context?: ContextExtractionResult;
    version_number?: number;
  }): Promise<PromptExecuteResponse> {
    const res = await fetch(`${API_BASE}/pipeline/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to execute prompt' }));
      throw new Error(err.detail || 'Failed to execute prompt');
    }
    return res.json();
  },

  async optimizePrompt(payload: {
    prompt_id?: number;
    original_prompt: string;
    current_prompt: string;
    current_response: string;
    current_version: number;
    evaluation: EvaluationResult;
  }): Promise<PromptOptimizeResponse> {
    const res = await fetch(`${API_BASE}/pipeline/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to optimize prompt' }));
      throw new Error(err.detail || 'Failed to optimize prompt');
    }
    return res.json();
  },

  // Health Check
  async checkHealth(prompt_text: string): Promise<HealthCheckResponse> {
    const res = await fetch(`${API_BASE}/health-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt_text })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to check health' }));
      throw new Error(err.detail || 'Failed to check health');
    }
    return res.json();
  },

  // Compare
  async comparePrompts(payload: {
    prompt_a: string;
    prompt_b: string;
    task_description?: string;
  }): Promise<ComparisonResponse> {
    const res = await fetch(`${API_BASE}/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to compare prompts' }));
      throw new Error(err.detail || 'Failed to compare prompts');
    }
    return res.json();
  },

  // Experiments
  async runExperiment(payload: {
    topic: string;
    strategies: string[];
    custom_constraints?: string;
  }): Promise<ExperimentReportResponse> {
    const res = await fetch(`${API_BASE}/experiments/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to run experiment' }));
      throw new Error(err.detail || 'Failed to run experiment');
    }
    return res.json();
  },

  async listExperiments(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/experiments`);
    if (!res.ok) throw new Error('Failed to fetch experiments');
    return res.json();
  },

  // History
  async getHistory(params?: {
    search?: string;
    intent?: string;
    strategy?: string;
    limit?: number;
    offset?: number;
  }): Promise<PromptHistoryItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.intent) query.append('intent', params.intent);
    if (params?.strategy) query.append('strategy', params.strategy);
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.offset) query.append('offset', params.offset.toString());

    const res = await fetch(`${API_BASE}/history?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },

  async getPromptDetail(id: number): Promise<PromptDetailResponse> {
    const res = await fetch(`${API_BASE}/history/${id}`);
    if (!res.ok) throw new Error('Failed to fetch prompt details');
    return res.json();
  },

  async deletePrompt(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete prompt');
  },

  // Analytics
  async getAnalytics(): Promise<AnalyticsDashboardResponse> {
    const res = await fetch(`${API_BASE}/analytics/dashboard`);
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  // Settings
  async getSettings(): Promise<SettingsData> {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(data: Partial<SettingsData & { openai_api_key?: string; gemini_api_key?: string; anthropic_api_key?: string; groq_api_key?: string }>): Promise<SettingsData> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return res.json();
  },

  async reseedDatabase(): Promise<void> {
    const res = await fetch(`${API_BASE}/settings/reseed`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reseed database');
  }
};
