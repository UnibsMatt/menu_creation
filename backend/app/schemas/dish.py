from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field

from app.models.dish import DishCategory
from app.schemas.allergen import AllergenResponse


class DishBase(BaseModel):
    name: str
    description: Optional[str] = None
    name_en: Optional[str] = None
    description_en: Optional[str] = None
    name_de: Optional[str] = None
    description_de: Optional[str] = None
    category: DishCategory
    price: float = Field(ge=0)
    cost: float = Field(ge=0, default=0)
    active: bool = True
    allergen_ids: List[int] = []


class DishCreate(DishBase):
    pass


class DishUpdate(DishBase):
    pass


class DishResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    name_en: Optional[str] = None
    description_en: Optional[str] = None
    name_de: Optional[str] = None
    description_de: Optional[str] = None
    category: DishCategory
    price: float
    cost: float
    active: bool
    created_at: datetime
    updated_at: datetime
    allergens: List[AllergenResponse] = []

    model_config = {"from_attributes": True}
