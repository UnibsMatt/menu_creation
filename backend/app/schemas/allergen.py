from pydantic import BaseModel


class AllergenResponse(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}
