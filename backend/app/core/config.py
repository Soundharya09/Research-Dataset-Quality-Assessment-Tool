from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Research Dataset Quality Assessment Tool"
    API_V1_STR: str = "/api/v1"
    
    SECRET_KEY: str = "supersecretkey-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8  # 8 days
    
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5432/research_dq"
    REDIS_URL: str = "redis://localhost:6379/0"
    
    UPLOAD_DIR: str = "data/uploads"
    REPORT_DIR: str = "data/reports"

    class Config:
        case_sensitive = True

settings = Settings()
