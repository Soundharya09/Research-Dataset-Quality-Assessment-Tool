from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.session import Base

class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=False) # csv, json, xlsx, parquet, hdf5
    size_bytes = Column(Integer)
    num_rows = Column(Integer)
    num_columns = Column(Integer)
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User")
    
    status = Column(String, default="uploaded") # uploaded, profiling, scoring, completed, failed
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
