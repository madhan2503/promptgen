import re
from typing import Dict, Any, List
from app.schemas.schemas import IntentDetectionResult

INTENT_TAXONOMY = {
    "Coding": {
        "keywords": ["code", "function", "java", "python", "javascript", "typescript", "c++", "bug", "algorithm", "linked list", "sql", "api", "array", "pointer", "async", "class", "regex", "react", "fastapi", "html", "css", "database schema", "method", "compile", "debug", "refactor", "unit test", "endpoint", "query"],
        "patterns": [r"\b(write|create|implement|debug|refactor|fix)\s+(a|an|the)?\s*(function|script|program|class|query|code|app|component)\b", r"\b(in\s+(python|java|javascript|typescript|c\+\+|c#|go|rust|sql|html))\b", r"\b(reverse|sort|traverse|binary search|tree|graph|dp|stack|queue)\b"],
        "weight": 1.2
    },
    "Education": {
        "keywords": ["teach", "learn", "student", "beginner", "exam", "course", "curriculum", "lesson", "syllabus", "concept", "study", "fundamentals", "basics", "homework", "lecture", "tutorial", "normalization", "dbms", "1nf", "2nf", "3nf", "bcnf", "acid"],
        "patterns": [r"\b(explain\s+.*(in|for|to)|teach\s+me|how\s+does\s+.*work|introduction\s+to|what\s+is\s+the\s+difference\s+between)\b", r"\b(normalization\s+in\s+dbms|for\s+dummies|step\s+by\s+step\s+tutorial|explain\s+normalization)\b"],
        "weight": 1.25
    },
    "Explanation": {
        "keywords": ["explain", "why", "how", "what is", "meaning", "definition", "mechanism", "overview", "intuition", "understand", "clarify", "breakdown"],
        "patterns": [r"^(what|why|how|explain)\b", r"\b(can\s+you\s+explain|give\s+an\s+overview|break\s+down)\b"],
        "weight": 1.05
    },
    "Research": {
        "keywords": ["research", "paper", "literature", "citation", "methodology", "study", "findings", "hypothesis", "survey", "meta-analysis", "state of the art", "sota", "academic", "journal", "arxiv"],
        "patterns": [r"\b(literature\s+review|state\s+of\s+the\s+art|research\s+paper|empirical\s+evidence|academic\s+sources)\b"],
        "weight": 1.15
    },
    "Summarization": {
        "keywords": ["summarize", "summary", "tldr", "brief", "digest", "key takeaways", "bullet points", "synopsis", "recap", "condense", "abstract"],
        "patterns": [r"\b(summarize|give\s+a\s+summary|tl;?dr|condense\s+this|key\s+takeaways\s+from)\b"],
        "weight": 1.2
    },
    "Comparison": {
        "keywords": ["compare", "versus", "vs", "difference", "pros and cons", "trade-off", "tradeoff", "contrast", "advantages", "disadvantages", "which is better", "benchmark"],
        "patterns": [r"\b(vs\.?|versus|compare\s+.*and|difference\s+between|pros\s+and\s+cons\s+of|which\s+is\s+better)\b"],
        "weight": 1.25
    },
    "Data Analysis": {
        "keywords": ["dataset", "correlation", "regression", "metrics", "pandas", "visualization", "distribution", "statistics", "trend", "outlier", "kpi", "dataframe", "chart", "insights", "analytics"],
        "patterns": [r"\b(analyze\s+this\s+data|statistical\s+analysis|trends\s+in|calculate\s+the\s+mean|distribution\s+of)\b"],
        "weight": 1.15
    },
    "Creative Writing": {
        "keywords": ["story", "poem", "novel", "character", "plot", "dialogue", "scene", "script", "fiction", "fantasy", "narrative", "metaphor", "creative", "rhyme"],
        "patterns": [r"\b(write\s+a\s+(story|poem|essay|script|narrative|scene)|compose\s+a\s+song)\b"],
        "weight": 1.2
    },
    "Decision Making": {
        "keywords": ["decide", "decision", "choose", "recommendation", "criteria", "evaluation matrix", "strategy", "should i", "verdict", "risk assessment", "dilemma"],
        "patterns": [r"\b(should\s+i\s+(use|choose|buy|switch)|help\s+me\s+decide|recommend\s+the\s+best)\b"],
        "weight": 1.1
    },
    "Planning": {
        "keywords": ["plan", "roadmap", "schedule", "milestones", "timeline", "step-by-step", "itinerary", "strategy", "phases", "action plan", "workflow", "checklist"],
        "patterns": [r"\b(create\s+a\s+(plan|roadmap|schedule|timeline|checklist|itinerary)|step-by-step\s+plan)\b"],
        "weight": 1.15
    },
    "Brainstorming": {
        "keywords": ["ideas", "brainstorm", "innovative", "possibilities", "suggestions", "concepts", "angles", "names", "generate 10", "creative ways"],
        "patterns": [r"\b(brainstorm|give\s+me\s+(\d+|some)\s+ideas|ways\s+to|what\s+are\s+some\s+innovative)\b"],
        "weight": 1.1
    }
}

class IntentDetector:
    @staticmethod
    def detect(input_text: str, override_intent: str = None) -> IntentDetectionResult:
        if override_intent and override_intent != "Auto Detect" and override_intent in INTENT_TAXONOMY:
            return IntentDetectionResult(
                intent=override_intent,
                confidence=99.0,
                secondary_intents=[],
                rationale=f"Manually specified by user as '{override_intent}'."
            )

        text_lower = input_text.lower().strip()
        scores: Dict[str, float] = {}

        for intent, config in INTENT_TAXONOMY.items():
            score = 0.0
            # Keyword matches
            for kw in config["keywords"]:
                if re.search(r'\b' + re.escape(kw) + r'\b', text_lower):
                    score += 20.0

            # Pattern regex matches (high confidence signal)
            for pattern in config["patterns"]:
                if re.search(pattern, text_lower):
                    score += 45.0

            score *= config["weight"]
            if score > 0:
                scores[intent] = score

        if not scores:
            if "?" in text_lower or text_lower.startswith(("what", "why", "how", "who", "when")):
                scores["Explanation"] = 55.0
            else:
                scores["Other"] = 40.0

        # Sort intents by score
        sorted_intents = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        primary_intent, top_raw_score = sorted_intents[0]

        # Calculate normalized confidence percentage (74% - 98.5%)
        max_possible = 80.0
        normalized_confidence = min(98.5, max(75.0, (top_raw_score / max_possible) * 100))
        normalized_confidence = round(normalized_confidence, 1)

        # Secondary intents
        secondary = []
        for intent_name, sc in sorted_intents[1:4]:
            sec_conf = round(min(90.0, max(20.0, (sc / max_possible) * 100)), 1)
            secondary.append({"intent": intent_name, "confidence": sec_conf})

        # Generate human-readable rationale
        rationale_map = {
            "Coding": "Detected software development terminology, programming constructs, or code implementation request.",
            "Education": "Detected educational context, beginner phrasing, instructional tone, or concept learning objectives.",
            "Explanation": "Detected conceptual inquiry, mechanism question, or high-level breakdown request.",
            "Research": "Detected academic, literature, or rigorous methodological research indicators.",
            "Summarization": "Detected explicit request to condense, summarize, or extract key points.",
            "Comparison": "Detected multi-entity comparative analysis, trade-off evaluation, or 'versus' syntax.",
            "Data Analysis": "Detected statistical, metric, visual, or quantitative dataset analysis keywords.",
            "Creative Writing": "Detected narrative storytelling, character, scene, or creative prose syntax.",
            "Decision Making": "Detected choice dilemmas, strategic trade-offs, or recommendation inquiries.",
            "Planning": "Detected phased execution, milestone scheduling, or step-by-step action plan requirements.",
            "Brainstorming": "Detected open-ended ideation, creative exploration, or multi-option generation.",
            "Other": "General prompt without strong domain-specific keywords."
        }

        rationale = rationale_map.get(primary_intent, f"Pattern analysis strongly matches {primary_intent}.")

        return IntentDetectionResult(
            intent=primary_intent,
            confidence=normalized_confidence,
            secondary_intents=secondary,
            rationale=rationale
        )
