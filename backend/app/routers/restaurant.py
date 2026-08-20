from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_username
from app.database import get_db
from app.models.restaurant import Restaurant
from app.schemas.restaurant import RestaurantResponse, RestaurantUpdate

router = APIRouter(prefix="/api/restaurant", tags=["restaurant"])


def _get_or_create(db: Session) -> Restaurant:
    restaurant = db.query(Restaurant).first()
    if restaurant is None:
        restaurant = Restaurant(name="My Restaurant")
        db.add(restaurant)
        db.commit()
        db.refresh(restaurant)
    return restaurant


@router.get("", response_model=RestaurantResponse)
def get_restaurant(db: Session = Depends(get_db), username: str = Depends(get_current_username)):
    return _get_or_create(db)


@router.put("", response_model=RestaurantResponse)
def update_restaurant(
    payload: RestaurantUpdate,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    restaurant = _get_or_create(db)
    for field, value in payload.model_dump().items():
        setattr(restaurant, field, value)
    db.commit()
    db.refresh(restaurant)
    return restaurant
