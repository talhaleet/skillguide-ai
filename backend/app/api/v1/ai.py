from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.ai import AIExplainRequest, AIExplainResponse
from app.services.ai_service import AIExplanationService

router = APIRouter(prefix="/ai", tags=["AI Explanations"])


@router.post("/explain", response_model=AIExplainResponse)
def explain_context(
    payload: AIExplainRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AIExplainResponse:
    return AIExplanationService(db).explain(current_user, payload)
