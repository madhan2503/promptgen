from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class Prompt(Base):
    __tablename__ = "prompts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    original_prompt = Column(Text, nullable=False)
    intent = Column(String(100), nullable=False)
    intent_confidence = Column(Float, default=0.0)
    topic = Column(String(255), default="")
    target_audience = Column(String(100), default="General")
    complexity_level = Column(String(50), default="Intermediate")
    technical_domain = Column(String(100), default="General")
    constraints_json = Column(Text, default="[]")
    output_format = Column(String(100), default="Standard")
    selected_strategy = Column(String(100), nullable=False)
    strategy_rationale = Column(Text, default="")
    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    # Relationships
    versions = relationship("PromptVersion", back_populates="prompt", cascade="all, delete-orphan", order_by="PromptVersion.version_number")


class PromptVersion(Base):
    __tablename__ = "prompt_versions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    prompt_id = Column(Integer, ForeignKey("prompts.id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, default=1)
    engineered_prompt = Column(Text, nullable=False)
    response_text = Column(Text, default="")
    weaknesses_identified = Column(Text, default="")
    changes_applied = Column(Text, default="")
    latency_ms = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    prompt = relationship("Prompt", back_populates="versions")
    evaluation = relationship("Evaluation", back_populates="prompt_version", uselist=False, cascade="all, delete-orphan")


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    prompt_version_id = Column(Integer, ForeignKey("prompt_versions.id", ondelete="CASCADE"), nullable=False, unique=True)
    relevance = Column(Integer, default=0)
    clarity = Column(Integer, default=0)
    completeness = Column(Integer, default=0)
    instruction_following = Column(Integer, default=0)
    accuracy = Column(Integer, default=0)
    consistency = Column(Integer, default=0)
    overall_score = Column(Integer, default=0)
    strengths_json = Column(Text, default="[]")
    weaknesses_json = Column(Text, default="[]")
    suggestions_json = Column(Text, default="[]")
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    prompt_version = relationship("PromptVersion", back_populates="evaluation")


class Experiment(Base):
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic = Column(String(255), nullable=False)
    description = Column(Text, default="")
    created_at = Column(DateTime, default=utc_now)

    results = relationship("ExperimentResult", back_populates="experiment", cascade="all, delete-orphan")


class ExperimentResult(Base):
    __tablename__ = "experiment_results"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    experiment_id = Column(Integer, ForeignKey("experiments.id", ondelete="CASCADE"), nullable=False)
    strategy_name = Column(String(100), nullable=False)
    engineered_prompt = Column(Text, nullable=False)
    response_text = Column(Text, default="")
    overall_score = Column(Integer, default=0)
    relevance = Column(Integer, default=0)
    clarity = Column(Integer, default=0)
    completeness = Column(Integer, default=0)
    instruction_following = Column(Integer, default=0)
    accuracy = Column(Integer, default=0)
    consistency = Column(Integer, default=0)
    latency_ms = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

    experiment = relationship("Experiment", back_populates="results")


class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String(100), primary_key=True)
    value = Column(Text, nullable=False)
    description = Column(String(255), default="")
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)
