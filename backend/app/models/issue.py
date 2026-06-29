from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from app.db.session import Base

class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    
    severity = Column(String) # Critical, High, Medium, Low
    category = Column(String) # Missing Value, Outlier, Duplicate, Type Mismatch, Drift
    column_name = Column(String, nullable=True)
    row_index = Column(Integer, nullable=True)
    description = Column(Text)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    
    severity = Column(String)
    action = Column(Text)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    
    report_type = Column(String) # pdf, html, json, csv
    file_path = Column(String)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
