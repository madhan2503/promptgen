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
import { mockEngine } from './mockService';

const getApiBase = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_URL || (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    const trimmed = envUrl.trim();
    return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
  }
  return '/api';
};

const API_BASE = getApiBase();

/**
 * Robust JSON fetcher with automatic fallback to client-side engine if backend is offline or returns HTML
 */
async function safeFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  fallbackFn?: () => T | Promise<T>
): Promise<T> {
  try {
    const url = `${API_BASE}${endpoint}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      }
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return await res.json();
    }

    // If server returned HTML (SPA catch-all) or 404/500 and fallback exists:
    if (fallbackFn) {
      console.info(`[API Service] Using Local Adaptive Engine for ${endpoint} (status: ${res.status}, contentType: ${contentType})`);
      return await fallbackFn();
    }

    const err = await res.json().catch(() => ({ detail: `Request to ${endpoint} failed with status ${res.status}` }));
    throw new Error(err.detail || `Request to ${endpoint} failed`);
  } catch (err: any) {
    if (fallbackFn) {
      console.info(`[API Service] Network/Fetch error on ${endpoint}. Using Local Adaptive Engine:`, err.message);
      return await fallbackFn();
    }
    throw err;
  }
}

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
    return safeFetch<PromptGenerationResponse>(
      '/pipeline/analyze',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      () => mockEngine.analyzePrompt(payload)
    );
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
    return safeFetch<PromptExecuteResponse>(
      '/pipeline/execute',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      () => mockEngine.executePrompt(payload)
    );
  },

  async optimizePrompt(payload: {
    prompt_id?: number;
    original_prompt: string;
    current_prompt: string;
    current_response: string;
    current_version: number;
    evaluation: EvaluationResult;
  }): Promise<PromptOptimizeResponse> {
    return safeFetch<PromptOptimizeResponse>(
      '/pipeline/optimize',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      () => mockEngine.optimizePrompt(payload)
    );
  },

  // Health Check
  async checkHealth(prompt_text: string): Promise<HealthCheckResponse> {
    return safeFetch<HealthCheckResponse>(
      '/health-check',
      {
        method: 'POST',
        body: JSON.stringify({ prompt_text })
      },
      () => mockEngine.checkHealth(prompt_text)
    );
  },

  // Compare
  async comparePrompts(payload: {
    prompt_a: string;
    prompt_b: string;
    task_description?: string;
  }): Promise<ComparisonResponse> {
    return safeFetch<ComparisonResponse>(
      '/compare',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      () => mockEngine.comparePrompts(payload)
    );
  },

  // Experiments
  async runExperiment(payload: {
    topic: string;
    strategies: string[];
    custom_constraints?: string;
  }): Promise<ExperimentReportResponse> {
    return safeFetch<ExperimentReportResponse>(
      '/experiments/run',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      },
      () => mockEngine.runExperiment(payload)
    );
  },

  async listExperiments(): Promise<any[]> {
    return safeFetch<any[]>(
      '/experiments',
      { method: 'GET' },
      () => []
    );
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

    return safeFetch<PromptHistoryItem[]>(
      `/history?${query.toString()}`,
      { method: 'GET' },
      () => mockEngine.getHistory(params)
    );
  },

  async getPromptDetail(id: number): Promise<PromptDetailResponse> {
    return safeFetch<PromptDetailResponse>(
      `/history/${id}`,
      { method: 'GET' },
      () => mockEngine.getPromptDetail(id)
    );
  },

  async deletePrompt(id: number): Promise<void> {
    try {
      await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
    } catch {}
    mockEngine.deletePrompt(id);
  },

  // Analytics
  async getAnalytics(): Promise<AnalyticsDashboardResponse> {
    return safeFetch<AnalyticsDashboardResponse>(
      '/analytics/dashboard',
      { method: 'GET' },
      () => mockEngine.getAnalytics()
    );
  },

  // Settings
  async getSettings(): Promise<SettingsData> {
    return safeFetch<SettingsData>(
      '/settings',
      { method: 'GET' },
      () => mockEngine.getSettings()
    );
  },

  async updateSettings(data: Partial<SettingsData & { openai_api_key?: string; gemini_api_key?: string; anthropic_api_key?: string; groq_api_key?: string }>): Promise<SettingsData> {
    return safeFetch<SettingsData>(
      '/settings',
      {
        method: 'POST',
        body: JSON.stringify(data)
      },
      () => mockEngine.updateSettings(data)
    );
  },

  async reseedDatabase(): Promise<void> {
    try {
      await fetch(`${API_BASE}/settings/reseed`, { method: 'POST' });
    } catch {}
    mockEngine.reseedDatabase();
  }
};
