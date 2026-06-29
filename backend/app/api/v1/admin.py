from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.api import deps
from app.models.user import User
from app.models.dataset import Dataset
from app.models.issue import Issue
from app.schemas.user import UserResponse
from pydantic import BaseModel

router = APIRouter()

class RoleUpdateRequest(BaseModel):
    role: str

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    skip: int = 0, 
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_admin: User = Depends(deps.get_current_admin_user)
):
    """
    Retrieve all users. Admin only.
    """
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@router.put("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    role_update: RoleUpdateRequest,
    db: Session = Depends(deps.get_db),
    current_admin: User = Depends(deps.get_current_admin_user)
):
    """
    Update a user's role. Admin only.
    """
    valid_roles = ["Researcher", "Data Analyst", "Data Engineer", "Administrator"]
    if role_update.role not in valid_roles:
        raise HTTPException(status_code=400, detail="Invalid role specified")
        
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.role = role_update.role
    db.commit()
    db.refresh(user)
    return user

@router.get("/stats", response_model=Dict[str, Any])
def get_system_stats(
    db: Session = Depends(deps.get_db),
    current_admin: User = Depends(deps.get_current_admin_user)
):
    """
    Get system-wide statistics. Admin only.
    """
    total_users = db.query(func.count(User.id)).scalar()
    total_datasets = db.query(func.count(Dataset.id)).scalar()
    total_issues = db.query(func.count(Issue.id)).scalar()
    
    # Active datasets (status != failed or error)
    active_datasets = db.query(func.count(Dataset.id)).filter(Dataset.status.in_(["uploaded", "processing", "completed"])).scalar()

    return {
        "total_users": total_users,
        "total_datasets": total_datasets,
        "total_issues": total_issues,
        "active_datasets": active_datasets,
        "system_health": "Healthy",
    }
