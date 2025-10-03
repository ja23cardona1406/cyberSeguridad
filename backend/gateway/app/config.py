import os

class Settings:
    POSTGRES_USER = os.getenv("POSTGRES_USER", "secscan")
    POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "secscan")
    POSTGRES_DB = os.getenv("POSTGRES_DB", "secscan")
    POSTGRES_HOST = os.getenv("POSTGRES_HOST", "postgres")
    POSTGRES_PORT = int(os.getenv("POSTGRES_PORT", "5432"))
    DATABASE_URL = f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"

    CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://redis:6379/0")
    CELERY_RESULT_BACKEND = os.getenv("CELERY_RESULT_BACKEND", "redis://redis:6379/1")

    JWT_SECRET = os.getenv("JWT_SECRET", "devsecret")
    JWT_ALG = os.getenv("JWT_ALG", "HS256")

    ML_SERVICE_URL = os.getenv("ML_SERVICE_URL", "http://ml_service:9000")
    REPORTING_URL = os.getenv("REPORTING_URL", "http://reporting:9100")

settings = Settings()
