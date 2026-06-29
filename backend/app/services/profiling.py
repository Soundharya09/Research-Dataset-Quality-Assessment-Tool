import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from app.models.dataset import Dataset
from app.models.profiling import ProfilingResult, QualityScore
from app.models.issue import Issue, Recommendation
import logging

logger = logging.getLogger(__name__)

def load_dataset(file_path: str, file_type: str) -> pd.DataFrame:
    try:
        if file_type == 'csv':
            return pd.read_csv(file_path)
        elif file_type == 'json':
            return pd.read_json(file_path)
        elif file_type in ['xlsx', 'xls']:
            return pd.read_excel(file_path)
        elif file_type == 'parquet':
            return pd.read_parquet(file_path)
        elif file_type in ['hdf5', 'h5']:
            return pd.read_hdf(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")
    except Exception as e:
        logger.error(f"Error loading dataset: {str(e)}")
        raise e

def run_full_profiling_pipeline(db: Session, dataset: Dataset):
    """
    Executes Modules 2-12 for the dataset.
    """
    df = load_dataset(dataset.file_path, dataset.file_type)
    
    # Update dataset dims
    dataset.num_rows = len(df)
    dataset.num_columns = len(df.columns)
    db.commit()

    # Module 2 & 3: Schema Inspector & Statistical Profiler
    schema_info = {}
    statistical_metrics = {}
    
    for col in df.columns:
        col_data = df[col]
        missing_count = int(col_data.isna().sum())
        missing_pct = (missing_count / len(df)) * 100 if len(df) > 0 else 0
        unique_count = int(col_data.nunique())
        
        dtype_str = str(col_data.dtype)
        schema_info[col] = {
            "type": dtype_str,
            "missing_count": missing_count,
            "missing_percentage": missing_pct,
            "unique_count": unique_count
        }
        
        if pd.api.types.is_numeric_dtype(col_data):
            statistical_metrics[col] = {
                "mean": float(col_data.mean()) if pd.notna(col_data.mean()) else None,
                "median": float(col_data.median()) if pd.notna(col_data.median()) else None,
                "std": float(col_data.std()) if pd.notna(col_data.std()) else None,
                "min": float(col_data.min()) if pd.notna(col_data.min()) else None,
                "max": float(col_data.max()) if pd.notna(col_data.max()) else None,
                "skew": float(col_data.skew()) if pd.notna(col_data.skew()) else None
            }
            
    # Save ProfilingResult
    prof_result = ProfilingResult(
        dataset_id=dataset.id,
        schema_info=schema_info,
        statistical_metrics=statistical_metrics
    )
    db.add(prof_result)
    db.commit()
    
    # Generate Issues & Quality Score based on findings
    total_cells = dataset.num_rows * dataset.num_columns
    total_missing = sum([info['missing_count'] for info in schema_info.values()])
    
    completeness = max(0, 100 - (total_missing / total_cells * 100)) if total_cells > 0 else 100
    
    # Simple duplicate check
    exact_duplicates = int(df.duplicated().sum())
    uniqueness = max(0, 100 - (exact_duplicates / dataset.num_rows * 100)) if dataset.num_rows > 0 else 100
    
    if exact_duplicates > 0:
        issue = Issue(
            dataset_id=dataset.id,
            severity="Medium",
            category="Duplicate",
            description=f"Found {exact_duplicates} exact duplicate rows."
        )
        db.add(issue)
        rec = Recommendation(
            dataset_id=dataset.id,
            severity="Medium",
            action="Remove duplicate records to improve uniqueness."
        )
        db.add(rec)
        
    for col, info in schema_info.items():
        if info['missing_percentage'] > 5:
            severity = "High" if info['missing_percentage'] > 20 else "Medium"
            db.add(Issue(
                dataset_id=dataset.id,
                severity=severity,
                category="Missing Value",
                column_name=col,
                description=f"Column {col} has {info['missing_percentage']:.2f}% missing values."
            ))
            db.add(Recommendation(
                dataset_id=dataset.id,
                severity=severity,
                action=f"Impute or drop missing values in column '{col}'."
            ))
            
    db.commit()
    
    from app.services.advanced_profiling import run_advanced_profiling
    run_advanced_profiling(df, db, dataset.id)
    
    # Save Quality Score (Mocked scores for remaining dimensions for now)
    score = QualityScore(
        dataset_id=dataset.id,
        overall_score=(completeness + uniqueness + 90 + 90 + 90) / 5,
        completeness_score=completeness,
        validity_score=90.0,
        consistency_score=90.0,
        accuracy_score=90.0,
        uniqueness_score=uniqueness,
        timeliness_score=100.0
    )
    db.add(score)
    db.commit()
