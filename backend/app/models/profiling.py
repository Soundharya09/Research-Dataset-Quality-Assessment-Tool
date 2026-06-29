from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.session import Base

class ProfilingResult(Base):
    __tablename__ = "profiling_results"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    
    # Stores JSON structure of schema inspector, stats, etc.
    schema_info = Column(JSON)
    statistical_metrics = Column(JSON)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
class QualityScore(Base):
    __tablename__ = "quality_scores"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    
    overall_score = Column(Float)
    completeness_score = Column(Float)
    validity_score = Column(Float)
    consistency_score = Column(Float)
    accuracy_score = Column(Float)
    uniqueness_score = Column(Float)
    timeliness_score = Column(Float)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
