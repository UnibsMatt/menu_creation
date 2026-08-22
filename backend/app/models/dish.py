import enum

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    Boolean,
    DateTime,
    Enum,
    Table,
    ForeignKey,
    func,
)
from sqlalchemy.orm import relationship

from app.database import Base


class DishCategory(str, enum.Enum):
    APPETIZER = "APPETIZER"
    MAIN_COURSE = "MAIN_COURSE"
    SIDE = "SIDE"
    DESSERT = "DESSERT"
    BAR = "BAR"


dish_allergens = Table(
    "dish_allergens",
    Base.metadata,
    Column("dish_id", Integer, ForeignKey("dishes.id", ondelete="CASCADE"), primary_key=True),
    Column("allergen_id", Integer, ForeignKey("allergens.id", ondelete="CASCADE"), primary_key=True),
)


class Dish(Base):
    __tablename__ = "dishes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=True)
    name_en = Column(String(200), nullable=True)
    description_en = Column(Text, nullable=True)
    name_de = Column(String(200), nullable=True)
    description_de = Column(Text, nullable=True)
    category = Column(Enum(DishCategory, name="dish_category"), nullable=False, index=True)
    price = Column(Numeric(10, 2, asdecimal=False), nullable=False, default=0)
    cost = Column(Numeric(10, 2, asdecimal=False), nullable=False, default=0)
    active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    allergens = relationship("Allergen", secondary=dish_allergens, backref="dishes")
    menu_links = relationship("MenuDish", back_populates="dish")
