import re
from typing import Dict, Any, List, Optional
from app.schemas.schemas import ContextExtractionResult

class ContextExtractor:
    @staticmethod
    def extract(
        input_text: str,
        detected_intent: str,
        override_audience: Optional[str] = None,
        override_complexity: Optional[str] = None,
        override_domain: Optional[str] = None,
        override_format: Optional[str] = None
    ) -> ContextExtractionResult:
        text = input_text.strip()
        text_lower = text.lower()

        # 1. Technical Domain Detection
        domain = "General"
        if any(w in text_lower for w in ["java", "linked list", "binary tree", "algorithm", "data structure", "c++", "pointer", "array", "recursion"]):
            domain = "Data Structures & Algorithms"
        elif any(w in text_lower for w in ["dbms", "sql", "database", "normalization", "1nf", "2nf", "3nf", "bcnf", "acid", "relational", "nosql"]):
            domain = "Database Management Systems"
        elif any(w in text_lower for w in ["cloud", "aws", "azure", "gcp", "docker", "kubernetes", "devops", "serverless", "microservices", "ci/cd"]):
            domain = "Cloud Architecture & DevOps"
        elif any(w in text_lower for w in ["machine learning", "deep learning", "neural network", "transformer", "llm", "ai", "nlp", "computer vision", "pytorch", "tensorflow"]):
            domain = "Artificial Intelligence & ML"
        elif any(w in text_lower for w in ["react", "frontend", "css", "javascript", "typescript", "fastapi", "rest api", "backend", "web app", "node"]):
            domain = "Web & Full-Stack Development"
        elif any(w in text_lower for w in ["security", "encryption", "jwt", "oauth", "vulnerability", "xss", "csrf", "penetration testing"]):
            domain = "Cybersecurity"
        elif detected_intent == "Coding":
            domain = "Software Engineering"
        elif detected_intent == "Education":
            domain = "Computer Science Education"

        if override_domain and override_domain != "Auto Detect":
            domain = override_domain

        # 2. Complexity Level
        complexity = "Intermediate"
        if any(w in text_lower for w in ["beginner", "simple", "basics", "fundamental", "introduction", "dummy", "start", "eli5", "easy"]):
            complexity = "Beginner"
        elif any(w in text_lower for w in ["advanced", "deep dive", "under the hood", "internals", "production grade", "scale", "concurrency", "distributed"]):
            complexity = "Advanced"
        elif any(w in text_lower for w in ["expert", "architectural", "sota", "benchmark", "low level", "kernel", "assembly"]):
            complexity = "Expert"

        if override_complexity and override_complexity != "Auto Detect":
            complexity = override_complexity

        # 3. Audience
        audience = "Developers & Technical Learners"
        if complexity == "Beginner":
            audience = "Beginner / Computer Science Student"
        elif complexity == "Advanced":
            audience = "Senior Software Engineers / Technical Leads"
        elif complexity == "Expert":
            audience = "System Architects / Researchers"
        elif detected_intent in ["Creative Writing", "Brainstorming"]:
            audience = "General Creative Readers"
        elif detected_intent == "Decision Making":
            audience = "Technical Decision Makers & Product Managers"

        if override_audience and override_audience != "Auto Detect":
            audience = override_audience

        # 4. Topic Extraction
        topic = text
        # Clean prefix command phrases like "give me a java program to reverse a linked list"
        clean_topic = re.sub(r'^(give me|write|create|explain|implement|can you|help me with|provide|show me)\s+(a|an|the)?\s*', '', text, flags=re.IGNORECASE).strip()
        if len(clean_topic) > 3:
            topic = clean_topic.capitalize()
        if len(topic) > 80:
            topic = topic[:77] + "..."

        # 5. Goal Extraction
        goal = f"Provide a high-quality, comprehensive solution for '{topic}' tailored for {complexity} level."
        if detected_intent == "Coding":
            goal = f"Deliver fully functioning, robust, clean code for '{topic}' with complexity analysis and runnable examples."
        elif detected_intent in ["Education", "Explanation"]:
            goal = f"Deliver an intuitive, structured, and pedagogical explanation of '{topic}' with clear analogies and examples."
        elif detected_intent == "Comparison":
            goal = f"Perform an objective, feature-by-feature comparative breakdown of '{topic}' with trade-offs and recommendations."

        # 6. Constraints Synthesis
        constraints = []
        if "java" in text_lower:
            constraints.append("Language: Java (Modern standards)")
        elif "python" in text_lower:
            constraints.append("Language: Python (PEP 8 compliant)")
        elif "javascript" in text_lower or "typescript" in text_lower:
            constraints.append("Language: TypeScript/JavaScript")

        if detected_intent == "Coding":
            constraints.append("Must include complete runnable code with zero syntax errors")
            constraints.append("Include Time Complexity O(...) and Space Complexity O(...) analysis")
            constraints.append("Handle edge cases (e.g. empty input, single node, null values)")
            constraints.append("Provide clear step-by-step comments")
        elif detected_intent in ["Education", "Explanation"]:
            constraints.append("Begin with a high-level intuition before technical definitions")
            constraints.append("Include concrete real-world analogy or visual representation")
            constraints.append("Conclude with practical summary and common pitfalls")
        elif detected_intent == "Comparison":
            constraints.append("Use markdown comparative matrix/table")
            constraints.append("Analyze performance, developer ergonomics, and operational cost")
            constraints.append("Provide actionable decision rule for when to choose each")

        # 7. Required Format
        req_format = "Structured Markdown with Code Blocks and Section Headers"
        if detected_intent == "Comparison":
            req_format = "Comparative Matrix Table + Detailed Deep-Dive Sections"
        elif detected_intent == "Summarization":
            req_format = "Executive Summary Bullet Points + Key Takeaways"
        elif detected_intent == "Planning":
            req_format = "Phased Timeline Roadmap + Actionable Checklist"

        if override_format and override_format != "Auto Detect":
            req_format = override_format

        # 8. Desired Output
        desired_output = f"Professional, production-grade output formatted in {req_format}"

        return ContextExtractionResult(
            topic=topic,
            goal=goal,
            audience=audience,
            desired_output=desired_output,
            technical_domain=domain,
            complexity_level=complexity,
            constraints=constraints,
            required_format=req_format
        )
