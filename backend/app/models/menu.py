from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship

from app.database import Base


class Menu(Base):
    __tablename__ = "menus"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, unique=True, index=True)
    title = Column(String(200), nullable=False, default="Daily Menu")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    dishes = relationship(
        "MenuDish",
        back_populates="menu",
        order_by="MenuDish.display_order",
        cascade="all, delete-orphan",
    )


class MenuDish(Base):
    __tablename__ = "menu_dishes"
    __table_args__ = (UniqueConstraint("menu_id", "dish_id", name="uq_menu_dish"),)

    id = Column(Integer, primary_key=True, index=True)
    menu_id = Column(Integer, ForeignKey("menus.id", ondelete="CASCADE"), nullable=False)
    dish_id = Column(Integer, ForeignKey("dishes.id", ondelete="CASCADE"), nullable=False)
    display_order = Column(Integer, nullable=False, default=0)

    menu = relationship("Menu", back_populates="dishes")
    dish = relationship("Dish", back_populates="menu_links")
