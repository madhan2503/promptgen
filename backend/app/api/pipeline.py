from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import json
from datetime import datetime, timezone
from app.core.database import get_db
from app.models.models import Prompt, PromptVersion, Evaluation
from app.schemas.schemas import (
    PromptAnalyzeRequest,
    PromptGenerationResponse,
    PromptExecuteRequest,
    PromptExecuteResponse,
    PromptOptimizeRequest,
    PromptOptimizeResponse,
    EvaluationResult,
    ContextExtractionResult
)
from app.services.intent_detector import IntentDetector
from app.services.context_extractor import ContextExtractor
from app.services.strategy_selector import StrategySelector
from app.services.prompt_engine import PromptEngine
from app.services.llm_service import LLMService
from app.services.evaluator import ResponseEvaluator
from app.services.optimizer import PromptOptimizer

router = APIRouter(prefix="/pipeline", tags=["Pipeline"])

@router.post("/analyze", response_model=PromptGenerationResponse)
async def analyze_and_generate_prompt(req: PromptAnalyzeRequest):
    """
    Step 1-4: Intent Detection -> Context Extraction -> Strategy Selection -> Prompt Generation.
    Returns the engineered prompt for user inspection and inline editing before execution.
    """
    if not req.input_text.strip():
        raise HTTPException(status_code=400, detail="Input prompt text cannot be empty.")

    # 1. Intent Detection
    intent_res = IntentDetector.detect(req.input_text, req.override_intent)

    # 2. Context Extraction
    context_res = ContextExtractor.extract(
        req.input_text,
        intent_res.intent,
        override_audience=req.override_audience,
        override_complexity=req.override_complexity,
        override_domain=req.override_domain,
        override_format=req.override_format
    )

    # 3. Strategy Selection
    strat_res = StrategySelector.select(
        intent_res.intent,
        context_res,
        override_strategy=req.override_strategy
    )

    # 4. Modular Prompt Assembly
    engineered_prompt = PromptEngine.generate(
        req.input_text,
        intent_res.intent,
        context_res,
        strat_res
    )

    return PromptGenerationResponse(
        original_prompt=req.input_text,
        intent=intent_res.intent,
        intent_confidence=intent_res.confidence,
        context=context_res,
        selected_strategy=strat_res.recommended_strategy,
        strategy_rationale=strat_res.strategy_rationale,
        engineered_prompt=engineered_prompt,
        structure_components=strat_res.structure_components,
        is_demo=True
    )

@router.post("/execute", response_model=PromptExecuteResponse)
async def execute_prompt(req: PromptExecuteRequest, db: AsyncSession = Depends(get_db)):
    """
    Step 5-7: Execute engineered prompt -> LLM Completion -> 6-Metric Evaluation -> Persist to DB.
    """
    if not req.engineered_prompt.strip():
        raise HTTPException(status_code=400, detail="Engineered prompt cannot be empty.")

    # 1. Execute LLM Service
    response_text, latency, is_demo = await LLMService.generate_response(
        req.engineered_prompt,
        system_role=f"Strategy: {req.selected_strategy}"
    )

    # 2. 6-Dimensional Response Evaluation
    eval_result = ResponseEvaluator.evaluate(
        req.engineered_prompt,
        response_text,
        intent=req.intent,
        strategy_used=req.selected_strategy,
        version=req.version_number
    )

    # 3. Persist Prompt and Version to Database
    prompt_record = None
    if req.prompt_id:
        p_q = await db.execute(select(Prompt).where(Prompt.id == req.prompt_id))
        prompt_record = p_q.scalar_one_or_none()

    if not prompt_record:
        prompt_record = Prompt(
            original_prompt=req.original_prompt,
            intent=req.intent,
            intent_confidence=92.0,
            topic=req.context.topic if req.context else req.original_prompt[:60],
            target_audience=req.context.audience if req.context else "General",
            complexity_level=req.context.complexity_level if req.context else "Intermediate",
            technical_domain=req.context.technical_domain if req.context else "General",
            constraints_json=json.dumps(req.context.constraints if req.context else []),
            output_format=req.context.required_format if req.context else "Markdown",
            selected_strategy=req.selected_strategy,
            strategy_rationale="Automatically selected by adaptive strategy engine.",
            is_demo=is_demo,
            created_at=datetime.now(timezone.utc)
        )
        db.add(prompt_record)
        await db.flush()

    # Save Version 1
    version_record = PromptVersion(
        prompt_id=prompt_record.id,
        version_number=req.version_number,
        engineered_prompt=req.engineered_prompt,
        response_text=response_text,
        weaknesses_identified="; ".join(eval_result.weaknesses[:2]),
        changes_applied="Initial prompt execution",
        latency_ms=latency,
        created_at=datetime.now(timezone.utc)
    )
    db.add(version_record)
    await db.flush()

    # Save Evaluation
    eval_record = Evaluation(
        prompt_version_id=version_record.id,
        relevance=eval_result.relevance,
        clarity=eval_result.clarity,
        completeness=eval_result.completeness,
        instruction_following=eval_result.instruction_following,
        accuracy=eval_result.accuracy,
        consistency=eval_result.consistency,
        overall_score=eval_result.overall_score,
        strengths_json=json.dumps(eval_result.strengths),
        weaknesses_json=json.dumps(eval_result.weaknesses),
        suggestions_json=json.dumps(eval_result.suggestions),
        created_at=datetime.now(timezone.utc)
    )
    db.add(eval_record)
    await db.commit()

    return PromptExecuteResponse(
        prompt_id=prompt_record.id,
        version_id=version_record.id,
        version_number=req.version_number,
        engineered_prompt=req.engineered_prompt,
        response_text=response_text,
        latency_ms=latency,
        evaluation=eval_result,
        is_demo=is_demo
    )

@router.post("/optimize", response_model=PromptOptimizeResponse)
async def optimize_prompt_loop(req: PromptOptimizeRequest, db: AsyncSession = Depends(get_db)):
    """
    Step 8-9: Optimization Loop.
    Diagnoses evaluation weaknesses -> Synthesizes Prompt V2/V3 -> Executes -> Evaluates -> Saves.
    """
    if req.current_version >= 3:
        raise HTTPException(status_code=400, detail="Maximum 3 optimization iterations reached.")

    next_version = req.current_version + 1

    # 1. Optimize Prompt
    improved_prompt, weaknesses_addressed, changes_made = PromptOptimizer.optimize(
        req.current_prompt,
        req.current_response,
        req.evaluation,
        current_version=req.current_version
    )

    # 2. Execute Improved Prompt
    response_text, latency, is_demo = await LLMService.generate_response(
        improved_prompt,
        system_role=f"Iterative Prompt Optimization Cycle {next_version}"
    )

    # 3. Evaluate new response
    eval_result = ResponseEvaluator.evaluate(
        improved_prompt,
        response_text,
        version=next_version
    )

    score_delta = eval_result.overall_score - req.evaluation.overall_score

    # 4. Save new version to database if prompt_id exists
    if req.prompt_id:
        v_record = PromptVersion(
            prompt_id=req.prompt_id,
            version_number=next_version,
            engineered_prompt=improved_prompt,
            response_text=response_text,
            weaknesses_identified="; ".join(eval_result.weaknesses[:2]),
            changes_applied=changes_made,
            latency_ms=latency,
            created_at=datetime.now(timezone.utc)
        )
        db.add(v_record)
        await db.flush()

        e_record = Evaluation(
            prompt_version_id=v_record.id,
            relevance=eval_result.relevance,
            clarity=eval_result.clarity,
            completeness=eval_result.completeness,
            instruction_following=eval_result.instruction_following,
            accuracy=eval_result.accuracy,
            consistency=eval_result.consistency,
            overall_score=eval_result.overall_score,
            strengths_json=json.dumps(eval_result.strengths),
            weaknesses_json=json.dumps(eval_result.weaknesses),
            suggestions_json=json.dumps(eval_result.suggestions),
            created_at=datetime.now(timezone.utc)
        )
        db.add(e_record)
        await db.commit()

    return PromptOptimizeResponse(
        prompt_id=req.prompt_id,
        new_version_number=next_version,
        improved_prompt=improved_prompt,
        weaknesses_addressed=weaknesses_addressed,
        changes_made=changes_made,
        response_text=response_text,
        latency_ms=latency,
        evaluation=eval_result,
        score_delta=score_delta,
        is_demo=is_demo
    )
