from typing import Optional

from pydantic import BaseModel


class RestaurantBase(BaseModel):
    name: str
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class RestaurantUpdate(RestaurantBase):
    pass


class RestaurantResponse(RestaurantBase):
    id: int

    model_config = {"from_attributes": True}
