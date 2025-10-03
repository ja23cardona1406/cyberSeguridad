from celery import Celery
from .config import settings

celery_app = Celery(
    "secscan",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND
)
celery_app.conf.task_acks_late = True
celery_app.conf.result_expires = 3600
