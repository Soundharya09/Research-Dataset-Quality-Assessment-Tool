import os
import shutil
import uuid
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from app.api import deps
from app.models.user import User
from app.models.dataset import Dataset
from app.schemas.dataset import DatasetResponse
from app.core.config import settings

router = APIRouter()

@router.post("/upload", response_model=DatasetResponse)
async def upload_dataset(
    name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    # Validate file extension
    ext = file.filename.split(".")[-1].lower()
    if ext not in ["csv", "json", "xlsx", "parquet", "hdf5", "h5"]:
        raise HTTPException(status_code=400, detail=f"Unsupported file format: {ext}")
        
    if ext == "h5":
        ext = "hdf5"

    # Save to disk
    file_id = str(uuid.uuid4())
    safe_filename = f"{file_id}.{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, safe_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    size_bytes = os.path.getsize(file_path)

    # Save metadata to DB
    dataset = Dataset(
        name=name,
        filename=file.filename,
        file_path=file_path,
        file_type=ext,
        size_bytes=size_bytes,
        status="uploaded",
        owner_id=current_user.id
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)
    
    # Dispatch Celery task for processing
    from app.worker.tasks import process_dataset
    process_dataset.delay(dataset.id)

    return dataset

@router.get("/", response_model=List[DatasetResponse])
def read_datasets(
    skip: int = 0, limit: int = 100, 
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    datasets = db.query(Dataset).filter(Dataset.owner_id == current_user.id).offset(skip).limit(limit).all()
    return datasets

@router.delete("/{dataset_id}", status_code=204)
def delete_dataset(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    # Attempt to delete the physical file if it exists
    if dataset.file_path and os.path.exists(dataset.file_path):
        try:
            os.remove(dataset.file_path)
        except Exception:
            pass
            
    # Delete dependent records to satisfy foreign key constraints
    from app.models.profiling import ProfilingResult, QualityScore
    from app.models.issue import Issue, Recommendation
    
    db.query(Recommendation).filter(Recommendation.dataset_id == dataset_id).delete()
    db.query(Issue).filter(Issue.dataset_id == dataset_id).delete()
    db.query(QualityScore).filter(QualityScore.dataset_id == dataset_id).delete()
    db.query(ProfilingResult).filter(ProfilingResult.dataset_id == dataset_id).delete()
            
    db.delete(dataset)
    db.commit()
    return None

from app.models.profiling import ProfilingResult, QualityScore
from app.models.issue import Issue, Recommendation
from app.schemas.profiling import ProfilingResultResponse, QualityScoreResponse
from app.schemas.issue import IssueResponse, RecommendationResponse

@router.get("/{dataset_id}/profile", response_model=ProfilingResultResponse)
def get_dataset_profile(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    profile = db.query(ProfilingResult).filter(ProfilingResult.dataset_id == dataset_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not yet generated")
    return profile

@router.get("/{dataset_id}/quality", response_model=QualityScoreResponse)
def get_dataset_quality(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    score = db.query(QualityScore).filter(QualityScore.dataset_id == dataset_id).first()
    if not score:
        raise HTTPException(status_code=404, detail="Quality score not yet generated")
    return score

@router.get("/{dataset_id}/issues", response_model=List[IssueResponse])
def get_dataset_issues(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return db.query(Issue).filter(Issue.dataset_id == dataset_id).all()

@router.get("/{dataset_id}/recommendations", response_model=List[RecommendationResponse])
def get_dataset_recommendations(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return db.query(Recommendation).filter(Recommendation.dataset_id == dataset_id).all()
