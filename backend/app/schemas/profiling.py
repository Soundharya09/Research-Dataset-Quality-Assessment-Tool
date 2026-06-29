from pydantic import BaseModel
from typing import Dict, Any, List
from datetime import datetime

class ProfilingResultResponse(BaseModel):
    id: int
    dataset_id: int
    schema_info: Dict[str, Any]
    statistical_metrics: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

class QualityScoreResponse(BaseModel):
    id: int
    dataset_id: int
    overall_score: float
    completeness_score: float
    validity_score: float
    consistency_score: float
    accuracy_score: float
    uniqueness_score: float
    timeliness_score: float
    created_at: datetime

    class Config:
        from_attributes = True
