from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class IssueResponse(BaseModel):
    id: int
    dataset_id: int
    severity: str
    category: str
    column_name: Optional[str] = None
    row_index: Optional[int] = None
    description: str
    created_at: datetime

    class Config:
        from_attributes = True

class RecommendationResponse(BaseModel):
    id: int
    dataset_id: int
    severity: str
    action: str
    created_at: datetime

    class Config:
        from_attributes = True
