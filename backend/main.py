"""Root entrypoint so platforms deploying from `backend/` can run `uvicorn main:app`."""
from app.main import app

__all__ = ["app"]
