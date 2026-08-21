import re
from typing import List
from app.schemas.schemas import HealthCheckResponse, HealthCheckIssue

class PromptHealthAnalyzer:
    @staticmethod
    def analyze(prompt_text: str) -> HealthCheckResponse:
        text = prompt_text.strip()
        text_lower = text.lower()
        word_count = len(text.split())

        score = 100
        missing_elements: List[str] = []
        strengths: List[str] = []
        issues: List[HealthCheckIssue] = []

        # 1. Check Audience
        has_audience = any(w in text_lower for w in ["audience", "beginner", "expert", "senior", "student", "developer", "executive", "kid", "professional", "layman", "for someone who"])
        if not has_audience:
            score -= 12
            missing_elements.append("Target Audience")
            issues.append(HealthCheckIssue(
                category="Missing Audience",
                severity="medium",
                message="The prompt does not specify the target audience or technical depth level.",
                recommendation="Specify whether the response is intended for a beginner, intermediate, or expert audience."
            ))
        else:
            strengths.append("Clearly designated target audience and comprehension level.")

        # 2. Check Output Format
        has_format = any(w in text_lower for w in ["format", "json", "markdown", "table", "bullet points", "step by step", "code block", "csv", "list", "headers"])
        if not has_format:
            score -= 12
            missing_elements.append("Output Format")
            issues.append(HealthCheckIssue(
                category="Missing Output Format",
                severity="medium",
                message="No explicit output structure or format was defined (e.g. Markdown, JSON, Table).",
                recommendation="Specify required format (e.g., 'Format response as Markdown with code blocks and bullet points')."
            ))
        else:
            strengths.append("Defines clear structural and format expectations.")

        # 3. Check Constraints & Edge Cases
        has_constraints = any(w in text_lower for w in ["constraint", "rule", "do not", "without", "limit", "only", "must", "avoid", "time complexity", "o(", "requirement"])
        if not has_constraints:
            score -= 14
            missing_elements.append("Explicit Constraints")
            issues.append(HealthCheckIssue(
                category="Missing Constraints",
                severity="high",
                message="Prompt lacks boundary constraints or negative rules (what to avoid).",
                recommendation="Define boundaries, restrictions, and negative constraints to prevent unwanted filler or scope drift."
            ))
        else:
            strengths.append("Incorporates boundaries and constraint parameters.")

        # 4. Check Context & Background
        has_context = word_count >= 15 or any(w in text_lower for w in ["context", "background", "because", "in order to", "working on", "scenario", "use case"])
        if not has_context:
            score -= 10
            missing_elements.append("Domain Context")
            issues.append(HealthCheckIssue(
                category="Insufficient Context",
                severity="medium",
                message="The prompt is brief and lacks domain context or operational background.",
                recommendation="Provide 1-2 sentences of background context explaining why this task is needed."
            ))
        else:
            strengths.append("Provides contextual grounding for the AI model.")

        # 5. Check Persona / Role
        has_role = any(w in text_lower for w in ["act as", "you are", "role", "expert", "as a", "professor", "architect", "engineer"])
        if not has_role:
            score -= 8
            missing_elements.append("Role / Persona")
            issues.append(HealthCheckIssue(
                category="No Persona Defined",
                severity="low",
                message="No specialized persona or domain authority was established.",
                recommendation="Start with a role directive like 'Act as a Senior Software Architect specializing in...'."
            ))
        else:
            strengths.append("Leverages expert persona to steer tone and vocabulary.")

        # 6. Check Ambiguous Objective or Short Length
        if word_count < 6:
            score -= 18
            issues.append(HealthCheckIssue(
                category="Ambiguous Objective",
                severity="high",
                message="The prompt is extremely short (< 6 words) and leaves intent open to interpretation.",
                recommendation="Expand the objective with specific deliverables and desired depth."
            ))

        # 7. Check for Excessive Length / Clutter
        if word_count > 300:
            score -= 10
            issues.append(HealthCheckIssue(
                category="Excessive Instructions",
                severity="medium",
                message="Prompt contains heavy instruction volume which may dilute attention on primary constraints.",
                recommendation="Refactor into hierarchical markdown sections (ROLE, OBJECTIVE, CONSTRAINTS)."
            ))

        # 8. Check for Conflicting Instructions
        if "brief" in text_lower and "in depth" in text_lower:
            score -= 15
            issues.append(HealthCheckIssue(
                category="Conflicting Instructions",
                severity="high",
                message="Detected conflicting directives ('brief' vs 'in depth').",
                recommendation="Reconcile competing constraints to prevent inconsistent output length."
            ))

        # Clamp score between 30 and 98
        score = max(35, min(98, score))

        # Build Enhanced Prompt Blueprint
        enhanced_prompt = (
            f"### [ROLE]\nAct as an expert specialist in this domain.\n\n"
            f"### [OBJECTIVE]\n{text}\n\n"
            f"### [TARGET AUDIENCE]\nIntermediate technical audience seeking actionable, rigorous clarity.\n\n"
            f"### [CONSTRAINTS]\n- Provide accurate, verified explanations with no conversational filler.\n- Include concrete examples and edge case analysis.\n- Follow clean Markdown formatting with headers and code blocks.\n\n"
            f"### [OUTPUT FORMAT]\nStructured Markdown with an Executive Summary, Detailed Breakdown, and Concluding Cheat Sheet."
        )

        recommendation_summary = (
            f"Your prompt scored {score}/100. "
            + (f"Adding {', '.join(missing_elements[:3])} will significantly enhance response quality and precision." if missing_elements else "Well-structured prompt with robust parameters.")
        )

        return HealthCheckResponse(
            prompt_text=prompt_text,
            health_score=score,
            missing_elements=missing_elements,
            detected_strengths=strengths,
            issues=issues,
            enhanced_prompt=enhanced_prompt,
            recommendation_summary=recommendation_summary
        )
