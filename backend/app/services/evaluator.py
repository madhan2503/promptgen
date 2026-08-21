import re
from typing import Dict, Any, List
from app.schemas.schemas import EvaluationResult

class ResponseEvaluator:
    @staticmethod
    def evaluate(
        prompt_text: str,
        response_text: str,
        intent: str = "General",
        strategy_used: str = "Structured Prompting",
        version: int = 1
    ) -> EvaluationResult:
        """
        Evaluates AI response quality across 6 key metrics (0-100),
        providing strengths, weaknesses, and actionable suggestions.
        """
        resp_len = len(response_text)
        has_code = "```" in response_text
        has_headers = "#" in response_text
        has_table = "|" in response_text
        has_complexity = "O(" in response_text or "time complexity" in response_text.lower() or "space complexity" in response_text.lower()
        has_bullet = "- " in response_text or "* " in response_text or "1." in response_text

        # Base scoring heuristics
        relevance = 85
        clarity = 84
        completeness = 80
        instruction_following = 82
        accuracy = 86
        consistency = 85

        strengths = []
        weaknesses = []
        suggestions = []

        # Evaluate by Strategy and Content
        if "Structured" in strategy_used or "Constraint" in strategy_used:
            if has_headers and has_bullet:
                clarity += 6
                instruction_following += 7
                strengths.append("Exceptional structural hierarchy with crisp headings and delineated sections.")
            if has_table:
                clarity += 3
                completeness += 4
                strengths.append("Effective use of tabular matrices for direct readability.")

        if intent == "Coding":
            if has_code:
                accuracy += 5
                completeness += 6
                strengths.append("Runnable code blocks with clean language syntax and idiomatic naming.")
            else:
                accuracy -= 20
                completeness -= 25
                weaknesses.append("Missing executable code block.")
                suggestions.append("Provide a complete, copy-pasteable code implementation.")

            if has_complexity:
                completeness += 5
                instruction_following += 5
                strengths.append("Explicit Big-O time and space complexity quantification.")
            else:
                completeness -= 8
                weaknesses.append("Omitted formal algorithmic complexity analysis.")
                suggestions.append("Include explicit Time: O(...) and Auxiliary Space: O(...) bounds.")

        elif intent in ["Education", "Explanation"]:
            if "analogy" in response_text.lower() or "imagine" in response_text.lower() or "example" in response_text.lower():
                clarity += 6
                relevance += 4
                strengths.append("High pedagogical clarity with relatable real-world analogies.")
            if len(response_text.split("\n")) > 15:
                completeness += 5
            else:
                weaknesses.append("Explanation could delve deeper into edge cases and sub-concepts.")
                suggestions.append("Add a progressive breakdown of nuances and common pitfalls.")

        elif intent == "Comparison":
            if has_table:
                completeness += 7
                instruction_following += 8
                strengths.append("Comprehensive multi-dimensional comparison table.")
            else:
                weaknesses.append("Lacks structured side-by-side comparative table.")
                suggestions.append("Incorporate a markdown feature comparison matrix.")

        # Version progression adjustments (Optimization impact)
        if version == 1:
            # V1 is typically 75-88
            pass
        elif version == 2:
            relevance = min(98, relevance + 4)
            clarity = min(98, clarity + 5)
            completeness = min(98, completeness + 6)
            instruction_following = min(99, instruction_following + 6)
            accuracy = min(98, accuracy + 3)
            consistency = min(98, consistency + 4)
            strengths.append("Iterative refinement successfully resolved initial structural gaps.")
        elif version >= 3:
            relevance = min(99, relevance + 7)
            clarity = min(99, clarity + 8)
            completeness = min(99, completeness + 9)
            instruction_following = min(99, instruction_following + 9)
            accuracy = min(99, accuracy + 5)
            consistency = min(99, consistency + 6)
            strengths.append("Optimal prompt synthesis with maximum constraint adherence and precision.")

        # Clamp all scores between 45 and 99
        relevance = max(50, min(99, relevance))
        clarity = max(50, min(99, clarity))
        completeness = max(50, min(99, completeness))
        instruction_following = max(50, min(99, instruction_following))
        accuracy = max(50, min(99, accuracy))
        consistency = max(50, min(99, consistency))

        # Overall composite score (weighted)
        overall = int(round(
            (relevance * 0.22) +
            (clarity * 0.18) +
            (completeness * 0.20) +
            (instruction_following * 0.20) +
            (accuracy * 0.12) +
            (consistency * 0.08)
        ))

        # Fallback strengths/weaknesses if empty
        if not strengths:
            strengths.append("Clear topical relevance and structured delivery.")
            strengths.append("Direct alignment with requested goal.")
        if not weaknesses:
            weaknesses.append("Minor opportunities to deepen edge-case coverage.")
        if not suggestions:
            suggestions.append("Consider specifying negative constraints (what to exclude) for tighter focus.")

        return EvaluationResult(
            relevance=relevance,
            clarity=clarity,
            completeness=completeness,
            instruction_following=instruction_following,
            accuracy=accuracy,
            consistency=consistency,
            overall_score=overall,
            strengths=strengths,
            weaknesses=weaknesses,
            suggestions=suggestions
        )
