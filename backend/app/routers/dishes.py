from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_username
from app.database import get_db
from app.models.allergen import Allergen
from app.models.dish import Dish, DishCategory
from app.models.menu import MenuDish
from app.schemas.dish import DishCreate, DishResponse, DishUpdate

router = APIRouter(prefix="/api/dishes", tags=["dishes"])


def _apply_allergens(db: Session, dish: Dish, allergen_ids: List[int]) -> None:
    if allergen_ids:
        allergens = db.query(Allergen).filter(Allergen.id.in_(allergen_ids)).all()
        if len(allergens) != len(set(allergen_ids)):
            raise HTTPException(status_code=400, detail="One or more allergens do not exist.")
        dish.allergens = allergens
    else:
        dish.allergens = []


@router.get("", response_model=List[DishResponse])
def list_dishes(
    category: Optional[DishCategory] = None,
    active: Optional[bool] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    query = db.query(Dish).options(joinedload(Dish.allergens))
    if category is not None:
        query = query.filter(Dish.category == category)
    if active is not None:
        query = query.filter(Dish.active == active)
    if search:
        query = query.filter(Dish.name.ilike(f"%{search}%"))
    return query.order_by(Dish.category, Dish.name).all()


@router.get("/{dish_id}", response_model=DishResponse)
def get_dish(dish_id: int, db: Session = Depends(get_db), username: str = Depends(get_current_username)):
    dish = db.query(Dish).options(joinedload(Dish.allergens)).filter(Dish.id == dish_id).first()
    if dish is None:
        raise HTTPException(status_code=404, detail="Dish not found.")
    return dish


@router.post("", response_model=DishResponse, status_code=201)
def create_dish(
    payload: DishCreate,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    data = payload.model_dump(exclude={"allergen_ids"})
    dish = Dish(**data)
    _apply_allergens(db, dish, payload.allergen_ids)
    db.add(dish)
    db.commit()
    db.refresh(dish)
    return dish


@router.put("/{dish_id}", response_model=DishResponse)
def update_dish(
    dish_id: int,
    payload: DishUpdate,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    dish = db.query(Dish).filter(Dish.id == dish_id).first()
    if dish is None:
        raise HTTPException(status_code=404, detail="Dish not found.")
    data = payload.model_dump(exclude={"allergen_ids"})
    for field, value in data.items():
        setattr(dish, field, value)
    _apply_allergens(db, dish, payload.allergen_ids)
    db.commit()
    db.refresh(dish)
    return dish


@router.delete("/{dish_id}", status_code=204)
def delete_dish(dish_id: int, db: Session = Depends(get_db), username: str = Depends(get_current_username)):
    dish = db.query(Dish).filter(Dish.id == dish_id).first()
    if dish is None:
        raise HTTPException(status_code=404, detail="Dish not found.")
    in_use = db.query(MenuDish).filter(MenuDish.dish_id == dish_id).first() is not None
    if in_use:
        raise HTTPException(
            status_code=409,
            detail="This dish is used in one or more menus. Remove it from those menus before deleting it.",
        )
    db.delete(dish)
    db.commit()
    return None
