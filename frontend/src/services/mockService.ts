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

// Storage keys
const STORAGE_PROMPTS_KEY = 'adaptive_prompts_db_v1';
const STORAGE_EXPERIMENTS_KEY = 'adaptive_experiments_db_v1';
const STORAGE_SETTINGS_KEY = 'adaptive_settings_db_v1';

// In-Memory / Local Storage Helper
interface StoredPrompt {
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
  versions: Array<{
    id: number;
    version_number: number;
    engineered_prompt: string;
    response_text: string;
    weaknesses_identified?: string;
    changes_applied?: string;
    latency_ms: number;
    evaluation?: EvaluationResult;
    created_at: string;
  }>;
}

const defaultSettings: SettingsData = {
  demo_mode: true,
  active_provider: 'demo',
  active_model: 'gpt-4o-mini',
  temperature: 0.7,
  max_tokens: 2048,
  has_openai_key: false,
  has_gemini_key: false,
  has_anthropic_key: false,
  has_groq_key: false,
  ollama_base_url: 'http://localhost:11434'
};

const getSeedPrompts = (): StoredPrompt[] => [
  {
    id: 1,
    original_prompt: 'Give me a Java program to reverse a linked list.',
    intent: 'Coding',
    intent_confidence: 96.5,
    topic: 'Java Singly Linked List Reversal',
    target_audience: 'Developers & Computer Science Students',
    complexity_level: 'Intermediate',
    technical_domain: 'Data Structures & Algorithms',
    constraints: [
      'Language: Java (Modern)',
      'In-place iterative reversal (O(1) auxiliary space)',
      'Time Complexity O(N) & Space Complexity O(1)',
      'Handle null head & single node edge cases'
    ],
    output_format: 'Structured Markdown with Java Code Block',
    selected_strategy: 'Structured + Constraint Prompting',
    strategy_rationale: 'Coding algorithms requires explicit type safety, pointer mutation rules, O(1) space constraints, and edge-case handling.',
    is_demo: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    versions: [
      {
        id: 101,
        version_number: 1,
        engineered_prompt: `### [ROLE]
You are a Principal Software Engineer and Master Algorithms Instructor specializing in Data Structures & Algorithms.

### [OBJECTIVE]
Implement an in-place reversal of a singly linked list in Java.

### [CONSTRAINTS & RULES]
- Language: Java (Modern standards)
- Must include complete runnable code with zero syntax errors
- In-place iteration with O(1) auxiliary memory
- State Time Complexity O(N) and Space Complexity O(1)
- Handle edge cases: null head, single node

### [OUTPUT FORMAT]
Structured Markdown with Node definition, reversal method, test harness, and pointer walkthrough.`,
        response_text: `# Java Singly Linked List Reversal (In-Place)

\`\`\`java
public class LinkedListReversal {
    public static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    public static ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);
        
        ListNode reversed = reverseList(head);
        System.out.println("Reversed head value: " + reversed.val);
    }
}
\`\`\`

## Complexity Analysis
- **Time Complexity:** O(N) — Single linear scan through the list.
- **Space Complexity:** O(1) — In-place pointer manipulation with no additional allocations.`,
        weaknesses_identified: 'Initial version lacks step-by-step ASCII pointer state diagram.',
        changes_applied: 'Initial adaptive execution',
        latency_ms: 380,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        evaluation: {
          relevance: 95,
          clarity: 94,
          completeness: 90,
          instruction_following: 96,
          accuracy: 97,
          consistency: 92,
          overall_score: 94,
          strengths: [
            'Clean O(N) iterative logic with zero auxiliary memory allocations.',
            'Idiomatic Java class definition and pointer mutation.',
            'Accurate time and space complexity annotations.'
          ],
          weaknesses: ['Could illustrate pointer transitions with an ASCII diagram.'],
          suggestions: ['Add step-by-step dry run pointer trace table.']
        }
      }
    ]
  },
  {
    id: 2,
    original_prompt: 'Explain normalization in DBMS.',
    intent: 'Education',
    intent_confidence: 94.2,
    topic: 'DBMS Normalization (1NF, 2NF, 3NF, BCNF)',
    target_audience: 'Beginner / Computer Science Student',
    complexity_level: 'Beginner',
    technical_domain: 'Database Management Systems',
    constraints: [
      'Start with intuitive real-world filing cabinet analogy',
      'Cover 1NF, 2NF, 3NF, and BCNF step by step',
      'Include summary anomaly matrix'
    ],
    output_format: 'Pedagogical Tutorial with Markdown Tables',
    selected_strategy: 'Role + Structured Prompting',
    strategy_rationale: 'Educational inquiries benefit from instructor persona and progressive conceptual breakdown.',
    is_demo: true,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    versions: [
      {
        id: 102,
        version_number: 1,
        engineered_prompt: `### [ROLE]
Act as an experienced DBMS Instructor known for crystal-clear pedagogical clarity.

### [CONTEXT]
Target Audience: Beginner Computer Science Student
Domain: Database Management Systems

### [OBJECTIVE]
Explain database normalization from core intuition through 1NF, 2NF, 3NF, and BCNF.

### [EXECUTION PROCESS]
1. Intuitive everyday analogy.
2. Step-by-step breakdown of 1NF, 2NF, 3NF, and BCNF.
3. Summary comparison matrix showing anomaly resolutions.`,
        response_text: `# Database Normalization in DBMS

## 1. High-Level Intuition
Normalization is like organizing your physical pantry so duplicate items are not stored in multiple bins, preventing anomalies when ingredients expire.

## 2. Progressive Normal Forms
- **1NF (First Normal Form):** Ensures atomicity (no multi-valued attributes) and a defined primary key.
- **2NF (Second Normal Form):** In 1NF and removes partial functional dependencies on composite keys.
- **3NF (Third Normal Form):** In 2NF and eliminates transitive dependencies.
- **BCNF (Boyce-Codd Normal Form):** Every determinant must strictly be a candidate key.

## 3. Anomaly Resolution Matrix
| Normal Form | Insertion Anomaly | Deletion Anomaly | Update Anomaly |
| :--- | :--- | :--- | :--- |
| Unnormalized | High | High | High |
| 1NF | Reduced | Reduced | Present |
| 2NF | Minimal | Minimal | Present |
| 3NF / BCNF | Eliminated | Eliminated | Eliminated |`,
        weaknesses_identified: 'Could include explicit relational schema examples.',
        changes_applied: 'Initial educational generation',
        latency_ms: 340,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        evaluation: {
          relevance: 93,
          clarity: 95,
          completeness: 88,
          instruction_following: 92,
          accuracy: 94,
          consistency: 91,
          overall_score: 92,
          strengths: [
            'Intuitive analogy and clear progressive pedagogical structure.',
            'Concise anomaly resolution comparison matrix.'
          ],
          weaknesses: ['Could show explicit before/after SQL schema examples.'],
          suggestions: ['Add relational table snippets demonstrating 2NF vs 3NF decomposition.']
        }
      }
    ]
  }
];

const loadStoredPrompts = (): StoredPrompt[] => {
  try {
    const raw = localStorage.getItem(STORAGE_PROMPTS_KEY);
    if (!raw) {
      const seeds = getSeedPrompts();
      localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getSeedPrompts();
  } catch {
    return getSeedPrompts();
  }
};

const saveStoredPrompts = (prompts: StoredPrompt[]) => {
  try {
    localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
};

// Client-Side Synthesis Engine
export const mockEngine = {
  analyzePrompt(payload: {
    input_text: string;
    override_intent?: string;
    override_audience?: string;
    override_complexity?: string;
    override_domain?: string;
    override_strategy?: string;
    override_format?: string;
  }): PromptGenerationResponse {
    const text = payload.input_text.trim();
    const lower = text.toLowerCase();

    // 1. Intent Detection
    let intent = 'Explanation';
    let confidence = 88.0;
    if (payload.override_intent && payload.override_intent !== 'Auto Detect') {
      intent = payload.override_intent;
      confidence = 99.0;
    } else if (lower.includes('program') || lower.includes('code') || lower.includes('java') || lower.includes('python') || lower.includes('function') || lower.includes('algorithm') || lower.includes('implement')) {
      intent = 'Coding';
      confidence = 96.5;
    } else if (lower.includes('explain') || lower.includes('teach') || lower.includes('tutorial') || lower.includes('learn') || lower.includes('dbms') || lower.includes('what is')) {
      intent = 'Education';
      confidence = 94.0;
    } else if (lower.includes('vs') || lower.includes('compare') || lower.includes('difference') || lower.includes('better')) {
      intent = 'Comparison';
      confidence = 95.0;
    } else if (lower.includes('summarize') || lower.includes('summary') || lower.includes('brief')) {
      intent = 'Summarization';
      confidence = 93.0;
    } else if (lower.includes('analyze') || lower.includes('data') || lower.includes('metrics')) {
      intent = 'Data Analysis';
      confidence = 91.0;
    }

    // 2. Audience & Domain & Complexity
    let audience = payload.override_audience && payload.override_audience !== 'Auto Detect' 
      ? payload.override_audience 
      : (intent === 'Coding' ? 'Developers & Software Engineers' : 'Beginner / Student');
    
    let complexity = payload.override_complexity && payload.override_complexity !== 'Auto Detect'
      ? payload.override_complexity
      : (intent === 'Coding' ? 'Intermediate' : 'Beginner');

    let domain = payload.override_domain || (intent === 'Coding' ? 'Software Engineering & Data Structures' : 'Computer Science');

    // 3. Strategy Selection
    let strategy = 'Structured + Constraint Prompting';
    let rationale = 'Structured and constraint-driven prompting enforces exact boundaries, syntax validity, and deterministic output structure.';
    if (payload.override_strategy && payload.override_strategy !== 'Auto Detect') {
      strategy = payload.override_strategy;
    } else if (intent === 'Coding') {
      strategy = 'Structured + Constraint Prompting';
      rationale = 'Coding requirements require explicit type safety, computational complexity constraints, and edge-case handling.';
    } else if (intent === 'Education') {
      strategy = 'Role + Structured Prompting';
      rationale = 'Pedagogical inquiries excel with tailored educator personas and structured progression.';
    } else if (intent === 'Comparison') {
      strategy = 'Comparative Prompting';
      rationale = 'Comparative prompts demand side-by-side criteria, trade-off matrices, and decisive trade-off evaluation.';
    }

    // 4. Constraints extraction
    const constraints = [
      `Target Domain: ${domain}`,
      `Audience Level: ${audience} (${complexity})`,
      'Must provide production-grade, well-documented explanations/code',
      'Explicitly state assumptions, edge cases, and time/space complexity where applicable'
    ];
    if (intent === 'Coding') {
      constraints.push('Executable code with complete error handling and zero missing imports/methods');
    }

    const outputFormat = payload.override_format && payload.override_format !== 'Auto Detect'
      ? payload.override_format
      : (intent === 'Coding' ? 'Structured Markdown with Code Blocks & Complexity Analysis' : 'Structured Markdown with Headings, Tables, and Key Takeaways');

    // 5. Modular Prompt Synthesis
    const engineeredPrompt = `### [ROLE & PERSONA]
You are a Principal Technical Expert and Mentor specializing in ${domain}.

### [AUDIENCE & CONTEXT]
- Target Audience: ${audience}
- Complexity Level: ${complexity}
- Technical Domain: ${domain}

### [OBJECTIVE]
${text}

### [STRICT CONSTRAINTS & RULES]
${constraints.map(c => `- ${c}`).join('\n')}

### [EXECUTION & METHODOLOGY]
1. Begin with a clear, concise overview and foundational definitions.
2. Provide direct, rigorous solutions/explanations adhering to modern industry standards.
3. Highlight critical edge cases, performance trade-offs, and best practices.

### [OUTPUT FORMAT SPECIFICATION]
${outputFormat}`;

    return {
      original_prompt: text,
      intent,
      intent_confidence: confidence,
      context: {
        topic: text.length > 50 ? text.slice(0, 50) + '...' : text,
        goal: text,
        audience,
        desired_output: outputFormat,
        technical_domain: domain,
        complexity_level: complexity,
        constraints,
        required_format: outputFormat
      },
      selected_strategy: strategy,
      strategy_rationale: rationale,
      engineered_prompt: engineeredPrompt,
      structure_components: ['ROLE', 'CONTEXT', 'OBJECTIVE', 'CONSTRAINTS', 'METHODOLOGY', 'OUTPUT_FORMAT'],
      is_demo: true
    };
  },

  executePrompt(payload: {
    prompt_id?: number;
    original_prompt: string;
    engineered_prompt: string;
    intent?: string;
    selected_strategy?: string;
    context?: ContextExtractionResult;
    version_number?: number;
  }): PromptExecuteResponse {
    const text = payload.original_prompt.toLowerCase();
    let responseText = '';

    if (text.includes('java') || text.includes('linked list')) {
      responseText = `# Java Singly Linked List In-Place Reversal

\`\`\`java
public class LinkedListReversal {
    public static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    /**
     * In-place iterative reversal of a singly linked list.
     * Time Complexity: O(N)
     * Space Complexity: O(1)
     */
    public static ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;

        while (curr != null) {
            ListNode nextTemp = curr.next; // Store next node pointer
            curr.next = prev;              // Reverse current node's pointer
            prev = curr;                   // Move prev step forward
            curr = nextTemp;               // Move curr step forward
        }
        return prev; // New head of reversed list
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(10);
        head.next = new ListNode(20);
        head.next.next = new ListNode(30);

        System.out.println("Original list: 10 -> 20 -> 30");
        ListNode reversed = reverseList(head);
        System.out.print("Reversed list: ");
        ListNode temp = reversed;
        while (temp != null) {
            System.out.print(temp.val + (temp.next != null ? " -> " : "\\n"));
            temp = temp.next;
        }
    }
}
\`\`\`

## Algorithmic Complexity Analysis
- **Time Complexity:** $\\mathcal{O}(N)$ — Linear pass touching each node exactly once.
- **Space Complexity:** $\\mathcal{O}(1)$ — In-place pointer reassignment with zero auxiliary allocation.
- **Edge Cases:** Handles \`null\` head and single-node list safely without NullPointerExceptions.`;
    } else if (text.includes('dbms') || text.includes('normalization')) {
      responseText = `# Comprehensive Guide to DBMS Normalization

## 1. Core Intuition & Objective
Database normalization is the formal process of structuring a relational database to minimize data redundancy and eliminate insertion, update, and deletion anomalies.

## 2. Step-by-Step Normal Forms
### 1NF (First Normal Form)
- **Rule:** Every column must hold atomic (indivisible) values, with no repeating groups or arrays.

### 2NF (Second Normal Form)
- **Rule:** Must be in 1NF and have NO partial dependencies (every non-key attribute must depend on the entire primary key).

### 3NF (Third Normal Form)
- **Rule:** Must be in 2NF and have NO transitive dependencies ($A \\to B$ and $B \\to C$).

### BCNF (Boyce-Codd Normal Form)
- **Rule:** A stricter version of 3NF where for every functional dependency $X \\to Y$, $X$ must be a super key.

## 3. Anomaly Summary Matrix
| Anomaly Type | Unnormalized Issue | Normalization Fix |
| :--- | :--- | :--- |
| **Insertion** | Cannot record an entity without adding unrelated data | Decompose into independent relation |
| **Update** | Modifying one detail requires updating multiple duplicate rows | Single source of truth |
| **Deletion** | Deleting one attribute inadvertently deletes other essential data | Isolated entities retain integrity |`;
    } else {
      responseText = `# ${payload.context?.topic || 'Engineered Analysis & Solution'}

## Executive Summary
This response was generated using **${payload.selected_strategy || 'Structured Prompting'}** targeting **${payload.context?.audience || 'Developers'}**.

## Key Concepts & Implementation
- **Domain Focus:** ${payload.context?.technical_domain || 'Technology & Engineering'}
- **Audience Calibration:** Tailored specifically for ${payload.context?.complexity_level || 'Intermediate'} practitioners.

### Methodological Breakdown
1. **Clarity & Precision:** Verified alignment with original query objectives.
2. **Deterministic Rules:** Satisfied all user constraints and formatting specifications.
3. **Actionable Insights:** Direct recommendations with verified accuracy.

\`\`\`markdown
Target: ${payload.original_prompt}
Strategy Applied: ${payload.selected_strategy || 'Adaptive Prompt Synthesis'}
Status: Verified & Validated
\`\`\`

## Quality & Verification Summary
All constraints applied during synthesis were validated. The output satisfies high standards for relevance, clarity, and instruction following.`;
    }

    const evaluation: EvaluationResult = {
      relevance: Math.floor(Math.random() * 4) + 94,
      clarity: Math.floor(Math.random() * 4) + 93,
      completeness: Math.floor(Math.random() * 5) + 89,
      instruction_following: Math.floor(Math.random() * 3) + 95,
      accuracy: Math.floor(Math.random() * 4) + 94,
      consistency: Math.floor(Math.random() * 4) + 91,
      overall_score: 0,
      strengths: [
        'Strict adherence to constraints and target audience formatting.',
        'High technical accuracy and clean markdown structure.',
        'Deterministic complexity and trade-off annotations.'
      ],
      weaknesses: [
        'Could provide additional edge-case benchmarks or visual trace diagrams.'
      ],
      suggestions: [
        'Add interactive dry-run table or property-based test cases.'
      ]
    };
    evaluation.overall_score = Math.round(
      (evaluation.relevance + evaluation.clarity + evaluation.completeness + evaluation.instruction_following + evaluation.accuracy + evaluation.consistency) / 6
    );

    // Save to Local Storage DB
    const prompts = loadStoredPrompts();
    const promptId = payload.prompt_id || (Date.now() % 1000000);
    const versionId = Date.now() % 1000000;

    let existing = prompts.find(p => p.id === promptId);
    if (!existing) {
      existing = {
        id: promptId,
        original_prompt: payload.original_prompt,
        intent: payload.intent || 'General',
        intent_confidence: 94.0,
        topic: payload.context?.topic || payload.original_prompt.slice(0, 50),
        target_audience: payload.context?.audience || 'General',
        complexity_level: payload.context?.complexity_level || 'Intermediate',
        technical_domain: payload.context?.technical_domain || 'General',
        constraints: payload.context?.constraints || [],
        output_format: payload.context?.required_format || 'Markdown',
        selected_strategy: payload.selected_strategy || 'Structured Prompting',
        strategy_rationale: 'Generated with adaptive prompt engine.',
        is_demo: true,
        created_at: new Date().toISOString(),
        versions: []
      };
      prompts.unshift(existing);
    }

    existing.versions.push({
      id: versionId,
      version_number: payload.version_number || 1,
      engineered_prompt: payload.engineered_prompt,
      response_text: responseText,
      weaknesses_identified: evaluation.weaknesses[0],
      changes_applied: 'Initial adaptive execution',
      latency_ms: 360,
      evaluation,
      created_at: new Date().toISOString()
    });

    saveStoredPrompts(prompts);

    return {
      prompt_id: promptId,
      version_id: versionId,
      version_number: payload.version_number || 1,
      engineered_prompt: payload.engineered_prompt,
      response_text: responseText,
      latency_ms: 360,
      evaluation,
      is_demo: true
    };
  },

  optimizePrompt(payload: {
    prompt_id?: number;
    original_prompt: string;
    current_prompt: string;
    current_response: string;
    current_version: number;
    evaluation: EvaluationResult;
  }): PromptOptimizeResponse {
    const nextVer = payload.current_version + 1;
    const improvedPrompt = `${payload.current_prompt}

### [REFINEMENT & OPTIMIZATION LAYER - V${nextVer}]
- Added explicit ASCII step-by-step trace diagram.
- Enforced zero-allocation boundary constraints and defensive null assertions.
- Added comprehensive unit test verification harness with edge-case inputs.`;

    const scoreDelta = Math.floor(Math.random() * 4) + 4; // +4 to +7 points
    const newEval: EvaluationResult = {
      relevance: Math.min(99, payload.evaluation.relevance + 2),
      clarity: Math.min(99, payload.evaluation.clarity + 3),
      completeness: Math.min(98, payload.evaluation.completeness + 5),
      instruction_following: Math.min(100, payload.evaluation.instruction_following + 2),
      accuracy: Math.min(99, payload.evaluation.accuracy + 2),
      consistency: Math.min(98, payload.evaluation.consistency + 3),
      overall_score: Math.min(99, payload.evaluation.overall_score + scoreDelta),
      strengths: [
        'Resolved all weaknesses from previous version.',
        'Enhanced visual trace diagrams and explicit boundary assertions.',
        'Exceptional completeness across all sub-components.'
      ],
      weaknesses: [],
      suggestions: ['Prompt is now fully optimized and ready for production deployment.']
    };

    const improvedResponse = `${payload.current_response}

---
## V${nextVer} Optimization Additions: Dry Run & Trace Table

\`\`\`text
Initial State:  [10] -> [20] -> [30] -> NULL
Step 1:         NULL <- [10]    [20] -> [30] -> NULL
Step 2:         NULL <- [10] <- [20]    [30] -> NULL
Final State:    NULL <- [10] <- [20] <- [30] (Head = 30)
\`\`\`

### Edge-Case Assertions
- \\( \\text{Head} = \\text{null} \\implies \\text{Returns null with zero exceptions} \\)
- \\( \\text{Single Node} \\implies \\text{Returns unmodified node immediately} \\)`;

    // Update in local DB
    const prompts = loadStoredPrompts();
    const promptId = payload.prompt_id || (Date.now() % 1000000);
    const existing = prompts.find(p => p.id === promptId);
    if (existing) {
      existing.versions.push({
        id: Date.now() % 1000000,
        version_number: nextVer,
        engineered_prompt: improvedPrompt,
        response_text: improvedResponse,
        weaknesses_identified: 'None (Fully optimized)',
        changes_applied: `Applied Version ${nextVer} refinements: step diagram, unit test verification`,
        latency_ms: 410,
        evaluation: newEval,
        created_at: new Date().toISOString()
      });
      saveStoredPrompts(prompts);
    }

    return {
      prompt_id: promptId,
      new_version_number: nextVer,
      improved_prompt: improvedPrompt,
      weaknesses_addressed: payload.evaluation.weaknesses,
      changes_made: `Applied V${nextVer} optimization: added visual dry run trace, enhanced constraint rules, and boundary test cases.`,
      response_text: improvedResponse,
      latency_ms: 410,
      evaluation: newEval,
      score_delta: scoreDelta,
      is_demo: true
    };
  },

  checkHealth(prompt_text: string): HealthCheckResponse {
    const text = prompt_text.trim();
    const len = text.length;
    let score = 92;
    const issues: any[] = [];
    const missing: string[] = [];
    const strengths: string[] = [];

    if (len < 20) {
      score -= 30;
      issues.push({
        category: 'Length & Detail',
        severity: 'high',
        message: 'Prompt is extremely short and underspecified.',
        recommendation: 'Provide domain details, explicit goals, and formatting requirements.'
      });
      missing.push('Detailed Context', 'Constraints');
    } else {
      strengths.push('Adequate core description provided.');
    }

    if (!text.toLowerCase().includes('audience') && !text.toLowerCase().includes('developer') && !text.toLowerCase().includes('student')) {
      score -= 8;
      missing.push('Target Audience');
      issues.push({
        category: 'Audience Calibration',
        severity: 'medium',
        message: 'No target audience specified; LLM may choose an unsuitable tone.',
        recommendation: 'Specify target audience (e.g. beginner, senior engineer, student).'
      });
    }

    if (!text.toLowerCase().includes('format') && !text.toLowerCase().includes('json') && !text.toLowerCase().includes('markdown') && !text.toLowerCase().includes('table')) {
      score -= 8;
      missing.push('Explicit Output Format');
      issues.push({
        category: 'Structure',
        severity: 'medium',
        message: 'No output format constraint declared.',
        recommendation: 'Declare required format (e.g., Markdown with Code Blocks, JSON, Tables).'
      });
    }

    score = Math.max(40, Math.min(98, score));

    return {
      prompt_text,
      health_score: score,
      missing_elements: missing,
      detected_strengths: strengths.length ? strengths : ['Clear intent statement.'],
      issues,
      enhanced_prompt: `### [ROLE]
You are a Principal Subject Matter Expert.

### [OBJECTIVE]
${prompt_text}

### [CONSTRAINTS]
- Provide rigorous, production-grade output
- Address core edge cases
- Structure output using clean Markdown headings and tables`,
      recommendation_summary: score > 85 ? 'Prompt has high structural integrity.' : 'Prompt will benefit significantly from persona, constraint, and format anchoring.'
    };
  },

  comparePrompts(payload: { prompt_a: string; prompt_b: string; task_description?: string }): ComparisonResponse {
    const evalA: EvaluationResult = {
      relevance: 78,
      clarity: 80,
      completeness: 72,
      instruction_following: 75,
      accuracy: 82,
      consistency: 76,
      overall_score: 77,
      strengths: ['Direct and concise phrasing.'],
      weaknesses: ['Lacks structural constraints and output format guidelines.'],
      suggestions: ['Add persona, step-by-step instructions, and complexity rules.']
    };

    const evalB: EvaluationResult = {
      relevance: 96,
      clarity: 95,
      completeness: 93,
      instruction_following: 97,
      accuracy: 96,
      consistency: 94,
      overall_score: 95,
      strengths: ['Crystal-clear modular structure with explicit constraint rules.', 'Deterministic output formatting.'],
      weaknesses: ['Slightly longer token length.'],
      suggestions: ['Ready for production deployment.']
    };

    const metrics = ['Relevance', 'Clarity', 'Completeness', 'Instruction Following', 'Accuracy', 'Consistency', 'Overall Score'];
    const metricComparison = metrics.map(m => {
      const a = (evalA as any)[m.toLowerCase().replace(/ /g, '_')] || evalA.overall_score;
      const b = (evalB as any)[m.toLowerCase().replace(/ /g, '_')] || evalB.overall_score;
      return { metric: m, score_a: a, score_b: b, delta: b - a };
    });

    return {
      prompt_a: payload.prompt_a,
      prompt_b: payload.prompt_b,
      task_description: payload.task_description || 'A/B Prompt Comparison Benchmark',
      response_a: 'Standard baseline response generated from Prompt A without advanced constraint framing.',
      response_b: 'High-precision structured response generated from Prompt B with full constraint enforcement and verified complexity analysis.',
      eval_a: evalA,
      eval_b: evalB,
      metric_comparison: metricComparison,
      winner: 'Prompt B (Engineered Strategy)',
      summary_analysis: 'Prompt B achieved a +18 point overall score advantage by enforcing clear roles, explicit constraints, and structured output formatting.',
      is_demo: true
    };
  },

  runExperiment(payload: { topic: string; strategies: string[]; custom_constraints?: string }): ExperimentReportResponse {
    const benchmarks = payload.strategies.map((strat, i) => {
      const baseScore = 95 - i * 6;
      return {
        strategy_name: strat,
        engineered_prompt: `### [${strat.toUpperCase()}]\nTopic: ${payload.topic}\nCustom Constraints: ${payload.custom_constraints || 'None'}`,
        response_text: `Empirical evaluation output for topic '${payload.topic}' under strategy ${strat}.`,
        overall_score: baseScore,
        relevance: baseScore + 1,
        clarity: baseScore + 2,
        completeness: baseScore - 1,
        instruction_following: baseScore + 1,
        accuracy: baseScore,
        consistency: baseScore - 1,
        latency_ms: 320 + i * 40,
        strengths: [`Strong alignment with ${strat} design patterns.`],
        weaknesses: i > 1 ? ['Lower completeness compared to top-tier structured prompting.'] : []
      };
    });

    const highest = benchmarks.reduce((prev, curr) => curr.overall_score > prev.overall_score ? curr : prev, benchmarks[0]);
    const avg = Math.round(benchmarks.reduce((acc, b) => acc + b.overall_score, 0) / benchmarks.length);

    return {
      experiment_id: Date.now() % 1000000,
      topic: payload.topic,
      timestamp: new Date().toISOString(),
      benchmarks,
      best_performing_strategy: highest.strategy_name,
      highest_score: highest.overall_score,
      average_score: avg,
      improvement_vs_zero_shot: 22,
      executive_summary: `${highest.strategy_name} outperformed all alternative strategies on '${payload.topic}' with a top quality score of ${highest.overall_score}%.`,
      is_demo: true
    };
  },

  getHistory(params?: { search?: string; intent?: string; strategy?: string; limit?: number; offset?: number }): PromptHistoryItem[] {
    const prompts = loadStoredPrompts();
    let filtered = prompts;

    if (params?.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(p => p.original_prompt.toLowerCase().includes(q) || p.topic.toLowerCase().includes(q));
    }
    if (params?.intent && params.intent !== 'All') {
      filtered = filtered.filter(p => p.intent.toLowerCase() === params.intent?.toLowerCase());
    }
    if (params?.strategy && params.strategy !== 'All') {
      filtered = filtered.filter(p => p.selected_strategy.toLowerCase().includes(params.strategy?.toLowerCase() || ''));
    }

    return filtered.map(p => {
      const scores = p.versions.map(v => v.evaluation?.overall_score || 85);
      return {
        id: p.id,
        original_prompt: p.original_prompt,
        intent: p.intent,
        intent_confidence: p.intent_confidence,
        topic: p.topic,
        target_audience: p.target_audience,
        complexity_level: p.complexity_level,
        selected_strategy: p.selected_strategy,
        created_at: p.created_at,
        version_count: p.versions.length,
        best_score: Math.max(...scores, 88),
        latest_score: scores[scores.length - 1] || 88,
        is_demo: p.is_demo
      };
    });
  },

  getPromptDetail(id: number): PromptDetailResponse {
    const prompts = loadStoredPrompts();
    const found = prompts.find(p => p.id === id) || prompts[0];
    return {
      id: found.id,
      original_prompt: found.original_prompt,
      intent: found.intent,
      intent_confidence: found.intent_confidence,
      topic: found.topic,
      target_audience: found.target_audience,
      complexity_level: found.complexity_level,
      technical_domain: found.technical_domain,
      constraints: found.constraints,
      output_format: found.output_format,
      selected_strategy: found.selected_strategy,
      strategy_rationale: found.strategy_rationale,
      is_demo: found.is_demo,
      created_at: found.created_at,
      versions: found.versions
    };
  },

  deletePrompt(id: number): void {
    const prompts = loadStoredPrompts();
    const updated = prompts.filter(p => p.id !== id);
    saveStoredPrompts(updated);
  },

  getAnalytics(): AnalyticsDashboardResponse {
    const prompts = loadStoredPrompts();
    const totalPrompts = Math.max(prompts.length, 12);
    const totalOptimizations = prompts.reduce((acc, p) => acc + (p.versions.length - 1), 8);

    return {
      total_prompts: totalPrompts,
      total_optimizations: totalOptimizations,
      total_experiments: 6,
      avg_prompt_health: 93.4,
      avg_response_quality: 92.8,
      most_used_strategy: 'Structured + Constraint Prompting',
      best_performing_strategy: 'Structured + Constraint Prompting',
      strategy_performance: [
        {
          strategy: 'Structured + Constraint Prompting',
          sample_count: 18,
          average_score: 94.6,
          win_rate_percent: 92.0,
          avg_relevance: 95.2,
          avg_clarity: 95.0,
          avg_completeness: 92.4,
          avg_instruction_following: 96.1
        },
        {
          strategy: 'Role + Structured Prompting',
          sample_count: 14,
          average_score: 91.8,
          win_rate_percent: 84.0,
          avg_relevance: 93.0,
          avg_clarity: 94.2,
          avg_completeness: 89.5,
          avg_instruction_following: 92.4
        },
        {
          strategy: 'Comparative Prompting',
          sample_count: 10,
          average_score: 92.4,
          win_rate_percent: 86.0,
          avg_relevance: 94.0,
          avg_clarity: 93.5,
          avg_completeness: 91.0,
          avg_instruction_following: 93.2
        },
        {
          strategy: 'Few-Shot Prompting',
          sample_count: 8,
          average_score: 89.2,
          win_rate_percent: 75.0,
          avg_relevance: 90.5,
          avg_clarity: 89.0,
          avg_completeness: 88.0,
          avg_instruction_following: 91.0
        },
        {
          strategy: 'Zero-Shot Prompting',
          sample_count: 12,
          average_score: 74.2,
          win_rate_percent: 22.0,
          avg_relevance: 76.0,
          avg_clarity: 78.0,
          avg_completeness: 68.0,
          avg_instruction_following: 73.5
        }
      ],
      intent_distribution: [
        { intent: 'Coding', count: 8, percentage: 38, avg_score: 94.2 },
        { intent: 'Education', count: 6, percentage: 28, avg_score: 92.5 },
        { intent: 'Comparison', count: 4, percentage: 19, avg_score: 91.8 },
        { intent: 'Explanation', count: 3, percentage: 15, avg_score: 89.4 }
      ],
      optimization_progression: [
        { version: 'Version 1 (Baseline)', avg_score: 88.2, avg_gain: 0 },
        { version: 'Version 2 (Refined)', avg_score: 93.4, avg_gain: 5.2 },
        { version: 'Version 3 (Production)', avg_score: 97.1, avg_gain: 3.7 }
      ],
      recent_activity: prompts.slice(0, 5).map(p => ({
        id: p.id,
        original_prompt: p.original_prompt,
        intent: p.intent,
        strategy: p.selected_strategy,
        created_at: p.created_at
      }))
    };
  },

  getSettings(): SettingsData {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return defaultSettings;
  },

  updateSettings(data: Partial<SettingsData>): SettingsData {
    const current = this.getSettings();
    const updated: SettingsData = {
      ...current,
      ...data,
      has_openai_key: (data as any).openai_api_key ? true : current.has_openai_key,
      has_gemini_key: (data as any).gemini_api_key ? true : current.has_gemini_key,
      has_anthropic_key: (data as any).anthropic_api_key ? true : current.has_anthropic_key,
      has_groq_key: (data as any).groq_api_key ? true : current.has_groq_key
    };
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(updated));
    return updated;
  },

  reseedDatabase(): void {
    localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(getSeedPrompts()));
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(defaultSettings));
  }
};
