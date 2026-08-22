from datetime import date as date_type
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_username
from app.database import get_db
from app.models.dish import Dish
from app.models.menu import Menu, MenuDish, MenuType
from app.schemas.menu import (
    MenuCopyRequest,
    MenuCreate,
    MenuResponse,
    MenuSummaryResponse,
    MenuUpdate,
)

router = APIRouter(prefix="/api/menus", tags=["menus"])


def _menu_query(db: Session):
    return db.query(Menu).options(joinedload(Menu.dishes).joinedload(MenuDish.dish).joinedload(Dish.allergens))


def _apply_dishes(db: Session, menu: Menu, dish_ids) -> None:
    seen = set()
    for item in dish_ids:
        if item.dish_id in seen:
            raise HTTPException(status_code=400, detail="A menu cannot contain the same dish twice.")
        seen.add(item.dish_id)

    if seen:
        found = db.query(Dish.id).filter(Dish.id.in_(seen)).all()
        found_ids = {row[0] for row in found}
        missing = seen - found_ids
        if missing:
            raise HTTPException(status_code=400, detail=f"Dish id(s) not found: {sorted(missing)}")

    # Clear and flush first: reassigning directly can violate the (menu_id, dish_id)
    # unique constraint when the new list overlaps the old one, because SQLAlchemy
    # does not guarantee deletes flush before inserts within the same collection swap.
    menu.dishes = []
    db.flush()
    menu.dishes = [
        MenuDish(dish_id=item.dish_id, display_order=item.display_order) for item in dish_ids
    ]


@router.get("", response_model=List[MenuSummaryResponse])
def list_menus(
    limit: int = Query(default=50, le=200),
    menu_type: Optional[MenuType] = None,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    query = (
        db.query(Menu.id, Menu.date, Menu.title, Menu.menu_type, func.count(MenuDish.id).label("dish_count"))
        .outerjoin(MenuDish, MenuDish.menu_id == Menu.id)
    )
    if menu_type is not None:
        query = query.filter(Menu.menu_type == menu_type)
    rows = query.group_by(Menu.id).order_by(Menu.date.desc()).limit(limit).all()
    return [
        MenuSummaryResponse(
            id=row.id, date=row.date, title=row.title, menu_type=row.menu_type, dish_count=row.dish_count
        )
        for row in rows
    ]


@router.get("/date/{menu_date}", response_model=MenuResponse)
def get_menu_by_date(
    menu_date: date_type,
    menu_type: MenuType = MenuType.FOOD,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    menu = _menu_query(db).filter(Menu.date == menu_date, Menu.menu_type == menu_type).first()
    if menu is None:
        raise HTTPException(status_code=404, detail="No menu found for this date.")
    return menu


@router.get("/{menu_id}", response_model=MenuResponse)
def get_menu(menu_id: int, db: Session = Depends(get_db), username: str = Depends(get_current_username)):
    menu = _menu_query(db).filter(Menu.id == menu_id).first()
    if menu is None:
        raise HTTPException(status_code=404, detail="Menu not found.")
    return menu


@router.post("", response_model=MenuResponse, status_code=201)
def create_menu(
    payload: MenuCreate,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    existing = (
        db.query(Menu)
        .filter(Menu.date == payload.date, Menu.menu_type == payload.menu_type)
        .first()
    )
    if existing is not None:
        raise HTTPException(status_code=409, detail="A menu already exists for this date.")

    menu = Menu(date=payload.date, title=payload.title, menu_type=payload.menu_type)
    _apply_dishes(db, menu, payload.dish_ids)
    db.add(menu)
    db.commit()
    db.refresh(menu)
    return _menu_query(db).filter(Menu.id == menu.id).first()


@router.put("/{menu_id}", response_model=MenuResponse)
def update_menu(
    menu_id: int,
    payload: MenuUpdate,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    menu = db.query(Menu).filter(Menu.id == menu_id).first()
    if menu is None:
        raise HTTPException(status_code=404, detail="Menu not found.")

    if payload.date != menu.date or payload.menu_type != menu.menu_type:
        conflict = (
            db.query(Menu)
            .filter(Menu.date == payload.date, Menu.menu_type == payload.menu_type, Menu.id != menu_id)
            .first()
        )
        if conflict is not None:
            raise HTTPException(status_code=409, detail="A menu already exists for this date.")

    menu.date = payload.date
    menu.title = payload.title
    menu.menu_type = payload.menu_type
    _apply_dishes(db, menu, payload.dish_ids)
    db.commit()
    db.refresh(menu)
    return _menu_query(db).filter(Menu.id == menu.id).first()


@router.delete("/{menu_id}", status_code=204)
def delete_menu(menu_id: int, db: Session = Depends(get_db), username: str = Depends(get_current_username)):
    menu = db.query(Menu).filter(Menu.id == menu_id).first()
    if menu is None:
        raise HTTPException(status_code=404, detail="Menu not found.")
    db.delete(menu)
    db.commit()
    return None


@router.post("/{menu_id}/copy", response_model=MenuResponse, status_code=201)
def copy_menu(
    menu_id: int,
    payload: MenuCopyRequest,
    db: Session = Depends(get_db),
    username: str = Depends(get_current_username),
):
    source = _menu_query(db).filter(Menu.id == menu_id).first()
    if source is None:
        raise HTTPException(status_code=404, detail="Source menu not found.")

    target = (
        db.query(Menu)
        .filter(Menu.date == payload.target_date, Menu.menu_type == source.menu_type)
        .first()
    )
    if target is not None and not payload.overwrite:
        raise HTTPException(
            status_code=409,
            detail="A menu already exists for the destination date. Confirm to overwrite it.",
        )

    if target is None:
        target = Menu(date=payload.target_date, title=source.title, menu_type=source.menu_type)
        db.add(target)
    else:
        target.title = source.title
        target.dishes = []
        db.flush()

    target.dishes = [
        MenuDish(dish_id=link.dish_id, display_order=link.display_order) for link in source.dishes
    ]
    db.commit()
    db.refresh(target)
    return _menu_query(db).filter(Menu.id == target.id).first()
