# Research Dataset Quality Assessment Tool

An enterprise-grade Data Engineering and Data Quality Assessment Platform that automatically evaluates research datasets, generates quality scores, detects issues/drift, and provides actionable recommendations.

## Features

- **Multi-format Ingestion**: Support for CSV, JSON, XLSX, Parquet, and HDF5.
- **Data Profiling**: Deep statistical analysis, missing value detection, and schema inference.
- **Advanced Machine Learning**: 
  - Isolation Forest for Outlier Detection
  - RapidFuzz for Near-Duplicate Detection
  - Pandera for Data Validation
  - Evidently AI for Drift Detection
- **Quality Scoring Engine**: Multi-dimensional scoring (0-100) based on completeness, validity, consistency, accuracy, uniqueness, and timeliness.
- **Issue Tracker & Recommendation Engine**: Automatically generates actionable insights.
- **Report Generator**: Export findings to PDF.
- **Modern Dashboard**: Built with React, Vite, Tailwind CSS, Recharts, and TanStack Table featuring a beautiful Glassmorphism UI.

## Tech Stack

- **Backend**: FastAPI, Celery, Redis, PostgreSQL, SQLAlchemy.
- **Data Science**: Pandas, Scikit-Learn, RapidFuzz, ReportLab.
- **Frontend**: React 18, Vite, React Router, Tailwind CSS, Recharts, React Query.
- **Infrastructure**: Docker & Docker Compose.

## Installation & Running

### Prerequisites
- Docker
- Docker Compose

### Start the Application

1. Clone the repository and navigate to the project root.
2. Run Docker Compose:
   ```bash
   docker-compose up --build
   ```
3. Access the applications:
   - **Frontend Dashboard**: [http://localhost:5173](http://localhost:5173)
   - **Backend API Docs**: [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json)

## API Endpoints

- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login/access-token` - Get JWT
- `POST /api/v1/datasets/upload` - Upload a dataset
- `GET /api/v1/datasets/` - List user datasets
- `GET /api/v1/datasets/{id}/profile` - Get profiling stats
- `GET /api/v1/datasets/{id}/quality` - Get quality scores
- `GET /api/v1/datasets/{id}/issues` - Get detected issues
- `GET /api/v1/datasets/{id}/recommendations` - Get recommendations
- `GET /api/v1/report/{id}/download/pdf` - Download PDF report
