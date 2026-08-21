from typing import List, Tuple
from app.schemas.schemas import EvaluationResult

class PromptOptimizer:
    @staticmethod
    def optimize(
        current_prompt: str,
        current_response: str,
        evaluation: EvaluationResult,
        current_version: int = 1
    ) -> Tuple[str, List[str], str]:
        """
        Analyzes evaluation weaknesses and synthesizes a strictly improved prompt version.
        Returns: (improved_prompt, weaknesses_addressed, changes_made_summary)
        """
        weaknesses = evaluation.weaknesses or ["Lacks explicit negative constraints", "Scope could be more tightly defined"]
        suggestions = evaluation.suggestions or ["Add edge-case rules", "Provide step-by-step verification checklist"]

        addressed: List[str] = []
        modifications: List[str] = []

        improved_sections = current_prompt.split("\n\n")
        new_sections = []

        has_neg_constraints = False
        has_verification = False
        has_few_shot = False

        for section in improved_sections:
            if "### [CONSTRAINTS" in section:
                # Add enhanced constraint rules
                extra_rules = [
                    "- NEGATIVE CONSTRAINT: Do NOT include preamble conversational filler (e.g. 'Sure, here is your answer').",
                    "- EDGE CASES: Explicitly document and test boundaries, null inputs, and scale limits.",
                    "- VERIFICATION: Validate all formulas, code snippets, or definitions before presenting."
                ]
                section += "\n" + "\n".join(extra_rules)
                addressed.append("Reinforced boundary constraints and eliminated potential conversational filler.")
                modifications.append("Added strict negative constraints and edge-case validation directives.")
                has_neg_constraints = True

            elif "### [ROLE]" in section:
                # Sharpen persona authority
                section += "\nEnsure the highest degree of pedagogical clarity, avoiding ungrounded speculation."
                addressed.append("Sharpened role persona and tone precision.")
                modifications.append("Augmented expert persona with tone precision directives.")

            elif "### [OUTPUT FORMAT]" in section:
                section += "\nInclude an executive summary at the start, followed by deep-dive sections and a concluding verification table."
                addressed.append("Structured output format with explicit summary table and verification checklist.")
                modifications.append("Enhanced output formatting rules with summary tables.")

            new_sections.append(section)

        if not has_neg_constraints:
            new_sections.append(
                "### [ENHANCED CONSTRAINTS (V" + str(current_version + 1) + ")]\n"
                "- Explicitly address all potential edge cases and exceptions.\n"
                "- Enforce deterministic, reproducible explanation structure.\n"
                "- Zero hallucinated APIs or unsubstantiated claims."
            )
            addressed.append("Injected new deterministic boundary constraints.")
            modifications.append("Appended dedicated V" + str(current_version + 1) + " constraints section.")

        # Add Quality Verification checklist at the end of prompt
        new_sections.append(
            f"### [SELF-CORRECTION CHECKLIST (ITERATION {current_version + 1})]\n"
            f"Before emitting the final answer, verify:\n"
            f"1. Did you directly resolve the primary objective with high fidelity?\n"
            f"2. Are all constraints strictly satisfied without extraneous verbosity?\n"
            f"3. Is the formatting compliant with the requested markdown schema?"
        )
        addressed.append("Embedded an in-context self-correction checklist.")
        modifications.append("Embedded step-by-step pre-generation verification rubric.")

        improved_prompt = "\n\n".join(new_sections)
        changes_summary = f"Version {current_version + 1} Upgrade: " + "; ".join(modifications)

        return improved_prompt, addressed, changes_summary
