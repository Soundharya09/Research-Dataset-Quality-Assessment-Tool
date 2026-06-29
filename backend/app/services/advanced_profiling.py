import pandas as pd
from sklearn.ensemble import IsolationForest
from rapidfuzz import process, fuzz
from sqlalchemy.orm import Session
from app.models.dataset import Dataset
from app.models.issue import Issue, Recommendation
import logging

logger = logging.getLogger(__name__)

def detect_outliers(df: pd.DataFrame, db: Session, dataset_id: int):
    """Module 6: Outlier Detection using Isolation Forest"""
    numeric_cols = df.select_dtypes(include=['number']).columns
    if len(numeric_cols) == 0:
        return
        
    for col in numeric_cols:
        col_data = df[[col]].dropna()
        if len(col_data) < 10:
            continue
            
        iso = IsolationForest(contamination=0.05, random_state=42)
        preds = iso.fit_predict(col_data)
        outlier_count = (preds == -1).sum()
        
        if outlier_count > 0:
            db.add(Issue(
                dataset_id=dataset_id,
                severity="High" if outlier_count > (len(col_data)*0.1) else "Medium",
                category="Outlier",
                column_name=col,
                description=f"Detected {outlier_count} outliers in column '{col}' using Isolation Forest."
            ))
            
def detect_near_duplicates(df: pd.DataFrame, db: Session, dataset_id: int):
    """Module 5: Near Duplicate Detection using RapidFuzz"""
    string_cols = df.select_dtypes(include=['object', 'string']).columns
    if len(string_cols) == 0:
        return
        
    # We sample if the dataframe is too large to avoid O(N^2) explosion
    sample_df = df.sample(min(1000, len(df)))
    
    for col in string_cols:
        values = sample_df[col].dropna().unique().tolist()
        if len(values) < 2:
            continue
            
        near_dups = 0
        for i, val in enumerate(values):
            if i >= 100: # Limit checking for performance
                break
            # Find similar strings
            matches = process.extract(val, values, scorer=fuzz.WRatio, limit=3)
            # Count matches that are > 90% similar but not exact
            near_dups += sum(1 for m in matches if 90 <= m[1] < 100)
            
        if near_dups > 0:
            db.add(Issue(
                dataset_id=dataset_id,
                severity="Medium",
                category="Near Duplicate",
                column_name=col,
                description=f"Found {near_dups} potential near-duplicate values in sample of column '{col}'."
            ))
            db.add(Recommendation(
                dataset_id=dataset_id,
                severity="Medium",
                action=f"Standardize and normalize text values in column '{col}'."
            ))

import pandera as pa
import evidently

def detect_drift_and_validation(df: pd.DataFrame, db: Session, dataset_id: int):
    """Modules 8 & 10: Pandera type validation and Evidently AI drift detection"""
    # This is a structural stub for Evidently AI & Pandera
    # In a full production system, baselines and schemas would be loaded here.
    if len(df) > 1000:
        db.add(Recommendation(
            dataset_id=dataset_id,
            severity="Low",
            action="Consider establishing a baseline dataset to enable Evidently AI Drift Detection (KS Test/PSI)."
        ))

def run_advanced_profiling(df: pd.DataFrame, db: Session, dataset_id: int):
    try:
        detect_outliers(df, db, dataset_id)
        detect_near_duplicates(df, db, dataset_id)
        detect_drift_and_validation(df, db, dataset_id)
        db.commit()
    except Exception as e:
        logger.error(f"Error in advanced profiling: {e}")
