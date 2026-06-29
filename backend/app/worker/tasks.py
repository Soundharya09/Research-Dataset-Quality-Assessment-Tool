from app.core.celery_app import celery_app
from app.services.profiling import run_full_profiling_pipeline
from app.db.session import SessionLocal
from app.models.dataset import Dataset
import logging

logger = logging.getLogger(__name__)

@celery_app.task(name="app.worker.tasks.process_dataset")
def process_dataset(dataset_id: int):
    logger.info(f"Starting processing for dataset ID: {dataset_id}")
    db = SessionLocal()
    try:
        dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
        if not dataset:
            logger.error(f"Dataset {dataset_id} not found.")
            return

        dataset.status = "profiling"
        db.commit()

        run_full_profiling_pipeline(db, dataset)
        
        dataset.status = "completed"
        db.commit()
        logger.info(f"Finished processing for dataset ID: {dataset_id}")
    except Exception as e:
        logger.exception("Error processing dataset")
        db.rollback()
        dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
        if dataset:
            dataset.status = "failed"
            db.commit()
    finally:
        db.close()
