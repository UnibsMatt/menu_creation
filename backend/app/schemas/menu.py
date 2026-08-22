from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel

from app.models.menu import MenuType
from app.schemas.dish import DishResponse


class MenuDishInput(BaseModel):
    dish_id: int
    display_order: int = 0


class MenuBase(BaseModel):
    date: date
    title: str = "Daily Menu"
    menu_type: MenuType = MenuType.FOOD


class MenuCreate(MenuBase):
    dish_ids: List[MenuDishInput] = []


class MenuUpdate(MenuBase):
    dish_ids: List[MenuDishInput] = []


class MenuDishResponse(BaseModel):
    dish_id: int
    display_order: int
    dish: DishResponse

    model_config = {"from_attributes": True}


class MenuResponse(BaseModel):
    id: int
    date: date
    title: str
    menu_type: MenuType
    created_at: datetime
    updated_at: datetime
    dishes: List[MenuDishResponse] = []

    model_config = {"from_attributes": True}


class MenuSummaryResponse(BaseModel):
    id: int
    date: date
    title: str
    menu_type: MenuType
    dish_count: int

    model_config = {"from_attributes": True}


class MenuCopyRequest(BaseModel):
    target_date: date
    overwrite: bool = False
