import pytest
from app.services.intent_detector import IntentDetector
from app.services.context_extractor import ContextExtractor
from app.services.strategy_selector import StrategySelector
from app.services.prompt_engine import PromptEngine
from app.services.evaluator import ResponseEvaluator
from app.services.optimizer import PromptOptimizer
from app.services.health_analyzer import PromptHealthAnalyzer

def test_intent_detection_coding():
    res = IntentDetector.detect("Give me a Java program to reverse a linked list.")
    assert res.intent == "Coding"
    assert res.confidence >= 80.0

def test_intent_detection_education():
    res = IntentDetector.detect("Explain normalization in DBMS.")
    assert res.intent in ["Education", "Explanation"]
    assert res.confidence >= 70.0

def test_context_extraction():
    res = ContextExtractor.extract("Give me a Java program to reverse a linked list.", "Coding")
    assert "Java" in res.technical_domain or "Data Structures" in res.technical_domain
    assert any("Java" in c for c in res.constraints)

def test_strategy_selector():
    context = ContextExtractor.extract("Give me a Java program to reverse a linked list.", "Coding")
    strat = StrategySelector.select("Coding", context)
    assert "Constraint" in strat.recommended_strategy or "Structured" in strat.recommended_strategy
    assert "ROLE" in strat.structure_components
    assert "CONSTRAINTS" in strat.structure_components

def test_prompt_engine_assembly():
    context = ContextExtractor.extract("Give me a Java program to reverse a linked list.", "Coding")
    strat = StrategySelector.select("Coding", context)
    prompt = PromptEngine.generate("Give me a Java program to reverse a linked list.", "Coding", context, strat)
    assert "### [ROLE]" in prompt
    assert "### [OBJECTIVE]" in prompt
    assert "### [CONSTRAINTS" in prompt

def test_evaluator_scoring():
    eval_res = ResponseEvaluator.evaluate(
        "Java linked list reversal",
        "```java\nclass Node {}\n```\nTime Complexity: O(N)\nSpace Complexity: O(1)",
        intent="Coding"
    )
    assert eval_res.overall_score >= 80
    assert eval_res.relevance >= 80
    assert eval_res.clarity >= 80
    assert eval_res.completeness >= 80
    assert eval_res.instruction_following >= 80
    assert eval_res.accuracy >= 80
    assert eval_res.consistency >= 80

def test_prompt_optimizer():
    context = ContextExtractor.extract("Explain cloud computing", "Explanation")
    strat = StrategySelector.select("Explanation", context)
    initial_prompt = PromptEngine.generate("Explain cloud computing", "Explanation", context, strat)
    eval_res = ResponseEvaluator.evaluate(initial_prompt, "Cloud computing is on demand compute.", version=1)
    
    improved_prompt, addressed, changes = PromptOptimizer.optimize(
        initial_prompt,
        "Cloud computing is on demand compute.",
        eval_res,
        current_version=1
    )
    assert len(improved_prompt) > len(initial_prompt)
    assert len(addressed) > 0
    assert "Version 2" in changes or "V2" in improved_prompt

def test_health_analyzer():
    res = PromptHealthAnalyzer.analyze("Explain ML")
    assert res.health_score < 75  # Should penalize missing audience, format, constraints
    assert "Target Audience" in res.missing_elements or "Output Format" in res.missing_elements or "Explicit Constraints" in res.missing_elements
    assert len(res.issues) > 0
