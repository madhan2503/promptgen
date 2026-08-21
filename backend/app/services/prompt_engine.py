from typing import Dict, Any, List
from app.schemas.schemas import ContextExtractionResult, StrategySelectionResult

class PromptEngine:
    @staticmethod
    def generate(
        original_prompt: str,
        intent: str,
        context: ContextExtractionResult,
        strategy: StrategySelectionResult
    ) -> str:
        strat_name = strategy.recommended_strategy
        components = strategy.structure_components

        sections: List[str] = []

        # 1. ROLE SECTION
        if "ROLE" in components:
            role_text = PromptEngine._build_role(intent, context)
            sections.append(f"### [ROLE]\n{role_text}")

        # 2. CONTEXT SECTION
        if "CONTEXT" in components:
            context_text = f"Target Audience: {context.audience} (Complexity: {context.complexity_level})\nTechnical Domain: {context.technical_domain}\nBackground: The user seeks a definitive, accurate, and structured solution regarding '{context.topic}'."
            sections.append(f"### [CONTEXT]\n{context_text}")

        # 3. OBJECTIVE SECTION
        if "OBJECTIVE" in components:
            obj_text = f"Primary Goal: {context.goal}\nTopic Scope: {context.topic}"
            sections.append(f"### [OBJECTIVE]\n{obj_text}")

        # 4. INPUT SECTION (if applicable)
        if "INPUT" in components or "INPUT DATA" in components:
            sections.append(f"### [INPUT REQUEST]\n\"{original_prompt}\"")

        # 5. FEW-SHOT EXAMPLES (for Few-Shot strategy)
        if "FEW-SHOT EXAMPLES" in components:
            examples = PromptEngine._build_few_shot_examples(intent, context)
            sections.append(f"### [FEW-SHOT EXEMPLARS]\n{examples}")

        # 6. CONSTRAINTS SECTION
        if "CONSTRAINTS" in components or "HARD CONSTRAINTS" in components:
            constraints_list = list(context.constraints)
            constraints_list.append("Ensure zero factual hallucinations; state assumptions explicitly.")
            constraints_list.append("Maintain clear formatting with code blocks and headers.")
            formatted_constraints = "\n".join([f"- {c}" for c in constraints_list])
            sections.append(f"### [CONSTRAINTS & RULES]\n{formatted_constraints}")

        # 7. PROCESS / EXECUTION STEPS
        if "PROCESS" in components or "STEP-BY-STEP PROCESS" in components:
            process_text = PromptEngine._build_process(intent, context, strat_name)
            sections.append(f"### [EXECUTION PROCESS]\n{process_text}")

        # 8. OUTPUT FORMAT
        if "OUTPUT FORMAT" in components or "REFINED OUTPUT FORMAT" in components:
            format_text = f"Format your response in clean {context.required_format}.\nInclude clear headings, code fences with syntax highlighting, bullet points for readability, and practical summaries."
            sections.append(f"### [OUTPUT FORMAT]\n{format_text}")

        # 9. QUALITY CRITERIA
        if "QUALITY CRITERIA" in components or "SELF-CRITIQUE RUBRIC" in components:
            crit = (
                "- Relevance: Address the exact user requirement with zero fluff.\n"
                "- Clarity: Plain language explanations suited to the target audience.\n"
                "- Completeness: Thorough coverage with working code/examples and complexity analysis.\n"
                "- Instruction Following: Strict compliance with all rules and constraints."
            )
            sections.append(f"### [QUALITY CRITERIA]\n{crit}")

        # Fallback if no sections built
        if not sections:
            return f"Act as an expert in {context.technical_domain}. Provide a comprehensive, structured response for: \"{original_prompt}\". Follow clean markdown formatting."

        return "\n\n".join(sections)

    @staticmethod
    def _build_role(intent: str, context: ContextExtractionResult) -> str:
        if intent == "Coding":
            return f"You are a Principal Software Engineer and Master Algorithms Instructor specializing in {context.technical_domain}. You write clean, production-grade, bug-free code with impeccable documentation and algorithmic precision."
        elif intent in ["Education", "Explanation"]:
            return f"You are an acclaimed Computer Science Professor and technical educator known for explaining complex {context.technical_domain} concepts to {context.audience.lower()} through intuitive analogies, step-by-step breakdowns, and practical illustrations."
        elif intent == "Comparison":
            return f"You are a Veteran Systems Architect and Technology Analyst. You evaluate technologies objectively with balanced trade-off matrices, real-world benchmarks, and actionable architectural guidance."
        elif intent == "Research":
            return f"You are a Senior Academic Researcher and Peer Reviewer. You analyze topics with rigorous methodological scrutiny, empirical evidence, and structured academic clarity."
        elif intent == "Summarization":
            return "You are an Executive Information Synthesizer. You distill complex documents into crystal-clear, high-density executive briefings without losing critical nuances."
        elif intent == "Creative Writing":
            return "You are an Award-Winning Author and Narrative Designer. You craft engaging, immersive, and vivid prose with evocative imagery and memorable characters."
        elif intent == "Data Analysis":
            return "You are a Lead Data Scientist and Quantitative Analyst. You extract actionable statistical insights, validate data distributions, and provide reproducible analytical code."
        else:
            return f"You are a recognized Domain Specialist in {context.technical_domain}. You provide thorough, accurate, and highly structured answers."

    @staticmethod
    def _build_process(intent: str, context: ContextExtractionResult, strategy_name: str) -> str:
        if intent == "Coding":
            return (
                "1. Brief Problem Overview: Define the problem, data structures used, and edge cases (empty input, single element, etc.).\n"
                "2. Complete Implementation: Provide fully working, clean, runnable code with inline comments.\n"
                "3. Step-by-Step Logic Walkthrough: Explain how pointers/state update at each iteration.\n"
                "4. Complexity Analysis: Explicitly state Time Complexity (Big-O) and Space Complexity (Big-O) with justifications.\n"
                "5. Example Dry Run: Show an example input array/list and the exact step-by-step transformed output."
            )
        elif intent in ["Education", "Explanation"]:
            return (
                "1. High-Level Intuition & Real-World Analogy: Introduce the core concept using a memorable everyday analogy.\n"
                "2. Core Definitions & Formal Concepts: Define key terms and theoretical foundations.\n"
                "3. Progressive Step-by-Step Walkthrough: Break down each sub-concept or normal form with concrete before-and-after examples.\n"
                "4. Common Pitfalls & Best Practices: Highlight mistakes learners commonly make.\n"
                "5. Quick Summary / Cheat Sheet: Provide key takeaways in a concise reference format."
            )
        elif intent == "Comparison":
            return (
                "1. Executive Overview: High-level introduction to the entities being compared.\n"
                "2. Feature Comparison Matrix: Markdown table comparing Architecture, Performance, Scalability, Learning Curve, and Ecosystem.\n"
                "3. Detailed Deep Dive: Contrast pros, cons, and unique advantages of each option.\n"
                "4. Decision Guide & Recommendation: When to choose Option A vs Option B based on constraints and team size."
            )
        elif "Critic" in strategy_name:
            return (
                "1. Initial Analysis & Drafting: Construct the comprehensive foundational response.\n"
                "2. Self-Critique against Quality Rubric: Identify potential gaps, edge-case oversights, or ambiguities.\n"
                "3. Refined Synthesis: Output the polished, optimal solution addressing all critique points."
            )
        else:
            return (
                "1. Understand the core scope and user intent.\n"
                "2. Provide a structured, multi-part explanation with clear headings.\n"
                "3. Include concrete examples and actionable insights.\n"
                "4. Summarize key takeaways."
            )

    @staticmethod
    def _build_few_shot_examples(intent: str, context: ContextExtractionResult) -> str:
        if intent == "Coding":
            return (
                "Example 1:\n"
                "Task: Implement Binary Search\n"
                "Input: arr = [1, 3, 5, 7, 9], target = 7\n"
                "Output: Index 3 (Time Complexity: O(log n), Space Complexity: O(1))\n"
                "\n"
                "Example 2:\n"
                "Task: Check Palindrome String\n"
                "Input: s = \"racecar\"\n"
                "Output: true (Time Complexity: O(n), Space Complexity: O(1))"
            )
        else:
            return (
                "Example 1 (Concept Breakdown):\n"
                "Topic: ACID Properties\n"
                "Breakdown: Atomicity (All or nothing), Consistency (Valid state), Isolation (Concurrent safety), Durability (Persisted forever).\n"
                "Summary Table + Banking Example."
            )
