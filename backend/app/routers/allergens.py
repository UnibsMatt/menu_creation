from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_username
from app.database import get_db
from app.models.allergen import Allergen
from app.schemas.allergen import AllergenResponse

router = APIRouter(prefix="/api/allergens", tags=["allergens"])


@router.get("", response_model=List[AllergenResponse])
def list_allergens(db: Session = Depends(get_db), username: str = Depends(get_current_username)):
    return db.query(Allergen).order_by(Allergen.name).all()
