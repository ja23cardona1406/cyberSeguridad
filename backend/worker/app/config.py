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

settings = Settings()
