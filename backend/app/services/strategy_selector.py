from typing import List, Optional
from app.schemas.schemas import StrategySelectionResult, ContextExtractionResult

STRATEGY_DEFINITIONS = {
    "Structured + Constraint Prompting": {
        "description": "Decomposes the objective into explicit structured sections (ROLE, OBJECTIVE, CONSTRAINTS, PROCESS, FORMAT) with strict deterministic boundaries.",
        "best_for": ["Coding", "Data Analysis", "System Implementation", "Algorithm Design"],
        "components": ["ROLE", "CONTEXT", "OBJECTIVE", "INPUT", "CONSTRAINTS", "PROCESS", "OUTPUT FORMAT", "QUALITY CRITERIA"]
    },
    "Role + Structured Prompting": {
        "description": "Establishes a distinguished persona (e.g. Master Instructor, Principal Architect) combined with progressive pedagogical structure.",
        "best_for": ["Education", "Explanation", "Mentorship", "Conceptual Breakdowns"],
        "components": ["ROLE", "CONTEXT", "OBJECTIVE", "PROCESS", "OUTPUT FORMAT", "QUALITY CRITERIA"]
    },
    "Comparative Prompting": {
        "description": "Forces dual or multi-entity contrasting evaluation across normalized dimensions, trade-off analysis, and decision frameworks.",
        "best_for": ["Comparison", "Decision Making", "Architectural Trade-offs"],
        "components": ["ROLE", "OBJECTIVE", "EVALUATION CRITERIA", "COMPARISON MATRIX FORMAT", "DECISION HEURISTICS"]
    },
    "Few-Shot Prompting": {
        "description": "Provides verified input-output exemplars to prime the model's pattern recognition for consistent tone, syntax, and schema.",
        "best_for": ["Data Transformation", "Classification", "Complex Schema Extraction", "Repetitive Parsing"],
        "components": ["OBJECTIVE", "FEW-SHOT EXAMPLES", "INPUT DATA", "CONSTRAINTS", "OUTPUT FORMAT"]
    },
    "Critic/Refinement Prompting": {
        "description": "Commands the model to generate an initial solution, critically self-review against quality criteria, and emit a refined final iteration.",
        "best_for": ["Research", "Creative Writing", "High-Stakes Architecture", "Code Review"],
        "components": ["ROLE", "OBJECTIVE", "DRAFTING INSTRUCTIONS", "SELF-CRITIQUE RUBRIC", "REFINED OUTPUT FORMAT"]
    },
    "Constraint-Based Prompting": {
        "description": "Applies rigorous boundary rules, negative constraints (what NOT to do), and strict compliance checks.",
        "best_for": ["Security Protocols", "Strict API Integrations", "Compliance Standards"],
        "components": ["OBJECTIVE", "HARD CONSTRAINTS", "NEGATIVE CONSTRAINTS", "VERIFICATION CHECKLIST"]
    },
    "Role Prompting": {
        "description": "Adopts an expert domain perspective to inject deep contextual intuition, terminology, and tone.",
        "best_for": ["Creative Writing", "Brainstorming", "Advisory Consultations"],
        "components": ["ROLE", "EXPERTISE LEVEL", "TONE & STYLE", "OBJECTIVE", "OUTPUT FORMAT"]
    },
    "Structured Prompting": {
        "description": "Organizes the prompt into labeled hierarchical sections with clear headings and bullet points.",
        "best_for": ["General Multi-Step Tasks", "Standard Workflows", "Planning"],
        "components": ["CONTEXT", "OBJECTIVE", "STEP-BY-STEP PROCESS", "OUTPUT FORMAT"]
    },
    "Zero-Shot Prompting": {
        "description": "Direct baseline prompt without persona, few-shot examples, or advanced structural scaffolding.",
        "best_for": ["Simple Baseline Inquiries", "Raw Testing"],
        "components": ["OBJECTIVE", "INPUT"]
    }
}

class StrategySelector:
    @staticmethod
    def select(
        intent: str,
        context: ContextExtractionResult,
        override_strategy: Optional[str] = None
    ) -> StrategySelectionResult:
        if override_strategy and override_strategy != "Auto Detect" and override_strategy in STRATEGY_DEFINITIONS:
            config = STRATEGY_DEFINITIONS[override_strategy]
            return StrategySelectionResult(
                recommended_strategy=override_strategy,
                secondary_strategies=[s for s in STRATEGY_DEFINITIONS if s != override_strategy][:3],
                strategy_rationale=f"Manually selected '{override_strategy}'. {config['description']}",
                structure_components=config["components"]
            )

        # Automatic Selection Logic based on Intent and Domain
        recommended = "Role + Structured Prompting"
        rationale = ""
        secondary = []

        if intent == "Coding":
            recommended = "Structured + Constraint Prompting"
            rationale = "Coding tasks require deterministic boundaries, strict syntax adherence, time/space complexity guarantees, and edge case handling. Combining Structured and Constraint prompting maximizes code accuracy and avoids hallucinated APIs."
            secondary = ["Few-Shot Prompting", "Critic/Refinement Prompting", "Structured Prompting"]

        elif intent == "Education" or intent == "Explanation":
            recommended = "Role + Structured Prompting"
            rationale = f"For educational inquiries targeting a {context.complexity_level.lower()} audience, adopting an expert instructor persona combined with a phased, concept-to-example structure yields the highest clarity and pedagogical retention."
            secondary = ["Few-Shot Prompting", "Structured Prompting", "Critic/Refinement Prompting"]

        elif intent == "Comparison" or intent == "Decision Making":
            recommended = "Comparative Prompting"
            rationale = "Evaluating alternatives demands standardized criteria, balanced trade-off matrices, and explicit decision trees to prevent single-sided bias."
            secondary = ["Structured + Constraint Prompting", "Role Prompting", "Few-Shot Prompting"]

        elif intent == "Research":
            recommended = "Critic/Refinement Prompting"
            rationale = "Rigorous academic research and literature analysis require deep multi-perspective scrutiny and self-critique to eliminate unsubstantiated claims."
            secondary = ["Structured + Constraint Prompting", "Role + Structured Prompting", "Comparative Prompting"]

        elif intent == "Summarization":
            recommended = "Structured + Constraint Prompting"
            rationale = "High-fidelity summaries need strict length constraints, structural bullet hierarchy, and prohibition against extraneous extrapolation."
            secondary = ["Few-Shot Prompting", "Structured Prompting", "Zero-Shot Prompting"]

        elif intent == "Creative Writing":
            recommended = "Role Prompting"
            rationale = "Creative endeavors flourish with deeply immersive persona adoption, specific tone directives, and vivid stylistic framing."
            secondary = ["Critic/Refinement Prompting", "Structured Prompting", "Few-Shot Prompting"]

        elif intent == "Data Analysis":
            recommended = "Structured + Constraint Prompting"
            rationale = "Quantitative data analysis requires precise computation workflows, code snippets, statistical validation, and clean tabular outputs."
            secondary = ["Few-Shot Prompting", "Role + Structured Prompting", "Comparative Prompting"]

        elif intent == "Planning":
            recommended = "Structured Prompting"
            rationale = "Action plans and timelines require chronological milestone decomposition and execution checklists."
            secondary = ["Role + Structured Prompting", "Structured + Constraint Prompting", "Constraint-Based Prompting"]

        elif intent == "Brainstorming":
            recommended = "Role Prompting"
            rationale = "Brainstorming benefits from lateral thinking personae and unconstrained divergent exploration angles."
            secondary = ["Structured Prompting", "Comparative Prompting", "Zero-Shot Prompting"]

        else:
            recommended = "Structured Prompting"
            rationale = "General tasks benefit from clear objective scoping, structured context, and formatted output instructions."
            secondary = ["Role + Structured Prompting", "Zero-Shot Prompting", "Few-Shot Prompting"]

        components = STRATEGY_DEFINITIONS.get(recommended, {}).get("components", ["OBJECTIVE", "PROCESS", "OUTPUT FORMAT"])

        return StrategySelectionResult(
            recommended_strategy=recommended,
            secondary_strategies=secondary,
            strategy_rationale=rationale,
            structure_components=components
        )
