from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, or_, delete
from sqlalchemy.orm import selectinload
from typing import List, Optional
import json
from app.core.database import get_db
from app.models.models import Prompt, PromptVersion, Evaluation
from app.schemas.schemas import (
    PromptHistoryItem,
    PromptDetailResponse,
    PromptVersionResponse,
    EvaluationResult
)

router = APIRouter(prefix="/history", tags=["Prompt History"])

@router.get("", response_model=List[PromptHistoryItem])
async def list_prompt_history(
    search: Optional[str] = None,
    intent: Optional[str] = None,
    strategy: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db)
):
    """
    Search and filter past prompts with scores and version counts.
    """
    query = select(Prompt).options(
        selectinload(Prompt.versions).selectinload(PromptVersion.evaluation)
    ).order_by(desc(Prompt.created_at))

    if search:
        query = query.where(
            or_(
                Prompt.original_prompt.ilike(f"%{search}%"),
                Prompt.topic.ilike(f"%{search}%")
            )
        )
    if intent and intent != "All":
        query = query.where(Prompt.intent == intent)
    if strategy and strategy != "All":
        query = query.where(Prompt.selected_strategy == strategy)

    query = query.offset(offset).limit(limit)
    res = await db.execute(query)
    prompts = res.scalars().all()

    items: List[PromptHistoryItem] = []
    for p in prompts:
        versions = p.versions or []
        version_count = len(versions)

        scores = [
            v.evaluation.overall_score
            for v in versions
            if v.evaluation and v.evaluation.overall_score is not None
        ]

        best_score = max(scores) if scores else 0
        latest_score = scores[-1] if scores else 0

        items.append(PromptHistoryItem(
            id=p.id,
            original_prompt=p.original_prompt,
            intent=p.intent,
            intent_confidence=p.intent_confidence,
            topic=p.topic or p.original_prompt[:50],
            target_audience=p.target_audience or "General",
            complexity_level=p.complexity_level or "Intermediate",
            selected_strategy=p.selected_strategy,
            created_at=p.created_at,
            version_count=version_count,
            best_score=best_score,
            latest_score=latest_score,
            is_demo=p.is_demo
        ))

    return items

@router.get("/{prompt_id}", response_model=PromptDetailResponse)
async def get_prompt_detail(prompt_id: int, db: AsyncSession = Depends(get_db)):
    """
    Returns full prompt details including all versions, responses, evaluations, and constraints.
    """
    query = select(Prompt).options(
        selectinload(Prompt.versions).selectinload(PromptVersion.evaluation)
    ).where(Prompt.id == prompt_id)

    res = await db.execute(query)
    prompt = res.scalar_one_or_none()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt record not found.")

    try:
        constraints = json.loads(prompt.constraints_json) if prompt.constraints_json else []
    except Exception:
        constraints = []

    versions_data = []
    for v in prompt.versions:
        eval_data = None
        if v.evaluation:
            e = v.evaluation
            try:
                st = json.loads(e.strengths_json) if e.strengths_json else []
                wk = json.loads(e.weaknesses_json) if e.weaknesses_json else []
                sg = json.loads(e.suggestions_json) if e.suggestions_json else []
            except Exception:
                st, wk, sg = [], [], []

            eval_data = EvaluationResult(
                relevance=e.relevance,
                clarity=e.clarity,
                completeness=e.completeness,
                instruction_following=e.instruction_following,
                accuracy=e.accuracy,
                consistency=e.consistency,
                overall_score=e.overall_score,
                strengths=st,
                weaknesses=wk,
                suggestions=sg
            )

        versions_data.append(PromptVersionResponse(
            id=v.id,
            version_number=v.version_number,
            engineered_prompt=v.engineered_prompt,
            response_text=v.response_text or "",
            weaknesses_identified=v.weaknesses_identified,
            changes_applied=v.changes_applied,
            latency_ms=v.latency_ms or 0,
            evaluation=eval_data,
            created_at=v.created_at
        ))

    return PromptDetailResponse(
        id=prompt.id,
        original_prompt=prompt.original_prompt,
        intent=prompt.intent,
        intent_confidence=prompt.intent_confidence,
        topic=prompt.topic,
        target_audience=prompt.target_audience,
        complexity_level=prompt.complexity_level,
        technical_domain=prompt.technical_domain,
        constraints=constraints,
        output_format=prompt.output_format,
        selected_strategy=prompt.selected_strategy,
        strategy_rationale=prompt.strategy_rationale,
        is_demo=prompt.is_demo,
        created_at=prompt.created_at,
        versions=versions_data
    )

@router.delete("/{prompt_id}")
async def delete_prompt(prompt_id: int, db: AsyncSession = Depends(get_db)):
    """
    Deletes a prompt and all its associated versions and evaluations.
    """
    query = select(Prompt).where(Prompt.id == prompt_id)
    res = await db.execute(query)
    prompt = res.scalar_one_or_none()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt record not found.")

    await db.delete(prompt)
    await db.commit()
    return {"status": "success", "message": f"Prompt {prompt_id} deleted successfully."}
