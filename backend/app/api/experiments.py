from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List
from datetime import datetime, timezone
from app.core.database import get_db
from app.models.models import Experiment, ExperimentResult
from app.schemas.schemas import ExperimentRunRequest, ExperimentReportResponse
from app.services.experiment_runner import ExperimentRunner

router = APIRouter(prefix="/experiments", tags=["Experiment Lab"])

@router.post("/run", response_model=ExperimentReportResponse)
async def run_experiment(req: ExperimentRunRequest, db: AsyncSession = Depends(get_db)):
    """
    Runs an automated multi-strategy benchmark for a given topic across selected strategies,
    evaluates all responses with uniform criteria, and persists results.
    """
    if not req.topic.strip():
        raise HTTPException(status_code=400, detail="Experiment topic cannot be empty.")
    if not req.strategies or len(req.strategies) < 2:
        raise HTTPException(status_code=400, detail="Please select at least 2 prompting strategies to compare.")

    report = await ExperimentRunner.run_benchmark(
        req.topic,
        req.strategies,
        req.custom_constraints
    )

    # Persist experiment and results
    exp = Experiment(
        topic=req.topic,
        description=report.executive_summary,
        created_at=datetime.now(timezone.utc)
    )
    db.add(exp)
    await db.flush()

    for bm in report.benchmarks:
        res = ExperimentResult(
            experiment_id=exp.id,
            strategy_name=bm.strategy_name,
            engineered_prompt=bm.engineered_prompt,
            response_text=bm.response_text,
            overall_score=bm.overall_score,
            relevance=bm.relevance,
            clarity=bm.clarity,
            completeness=bm.completeness,
            instruction_following=bm.instruction_following,
            accuracy=bm.accuracy,
            consistency=bm.consistency,
            latency_ms=bm.latency_ms,
            created_at=datetime.now(timezone.utc)
        )
        db.add(res)

    await db.commit()
    report.experiment_id = exp.id

    return report

@router.get("", response_model=List[dict])
async def list_experiments(db: AsyncSession = Depends(get_db)):
    """
    Lists past experiment benchmarks with aggregate winner and score.
    """
    q = await db.execute(select(Experiment).order_by(desc(Experiment.created_at)).limit(20))
    experiments = q.scalars().all()

    result = []
    for exp in experiments:
        res_q = await db.execute(
            select(ExperimentResult).where(ExperimentResult.experiment_id == exp.id).order_by(desc(ExperimentResult.overall_score))
        )
        results = res_q.scalars().all()
        best_strat = results[0].strategy_name if results else "None"
        best_score = results[0].overall_score if results else 0
        avg_score = round(sum(r.overall_score for r in results) / max(1, len(results)), 1) if results else 0

        result.append({
            "id": exp.id,
            "topic": exp.topic,
            "description": exp.description,
            "strategies_tested": len(results),
            "best_strategy": best_strat,
            "highest_score": best_score,
            "average_score": avg_score,
            "created_at": exp.created_at.isoformat() if exp.created_at else None
        })

    return result
