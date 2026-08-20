from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.models.allergen import Allergen
from app.models.dish import Dish, DishCategory
from app.models.menu import Menu, MenuDish
from app.models.restaurant import Restaurant

ALLERGEN_NAMES = [
    "Gluten",
    "Crustaceans",
    "Eggs",
    "Fish",
    "Peanuts",
    "Soy",
    "Milk",
    "Nuts",
    "Celery",
    "Mustard",
    "Sesame",
    "Sulphites",
    "Lupin",
    "Molluscs",
]

SAMPLE_DISHES = [
    dict(
        name="Bruschetta",
        description="Toasted bread, tomatoes, basil, olive oil",
        category=DishCategory.APPETIZER,
        price=8.50,
        cost=2.20,
        allergens=["Gluten"],
    ),
    dict(
        name="Caprese Salad",
        description="Tomatoes, mozzarella, fresh basil",
        category=DishCategory.APPETIZER,
        price=9.00,
        cost=3.10,
        allergens=["Milk"],
    ),
    dict(
        name="Minestrone",
        description="Traditional Italian vegetable soup",
        category=DishCategory.APPETIZER,
        price=7.00,
        cost=1.80,
        allergens=["Celery"],
    ),
    dict(
        name="Beef Tagliata",
        description="Grilled sliced beef, rocket and parmesan",
        category=DishCategory.MAIN_COURSE,
        price=22.00,
        cost=7.50,
        allergens=["Milk"],
    ),
    dict(
        name="Grilled Sea Bass",
        description="Fresh sea bass, lemon and herbs",
        category=DishCategory.MAIN_COURSE,
        price=20.00,
        cost=8.20,
        allergens=["Fish"],
    ),
    dict(
        name="Pasta Carbonara",
        description="Egg, pecorino, guanciale, black pepper",
        category=DishCategory.MAIN_COURSE,
        price=14.00,
        cost=3.90,
        allergens=["Gluten", "Eggs", "Milk"],
    ),
    dict(
        name="Roasted Potatoes",
        description="Rosemary and garlic",
        category=DishCategory.SIDE,
        price=5.00,
        cost=1.10,
        allergens=[],
    ),
    dict(
        name="Seasonal Vegetables",
        description="Grilled seasonal vegetables",
        category=DishCategory.SIDE,
        price=5.00,
        cost=1.30,
        allergens=[],
    ),
    dict(
        name="Tiramisu",
        description="Coffee-soaked ladyfingers, mascarpone cream",
        category=DishCategory.DESSERT,
        price=7.00,
        cost=1.80,
        allergens=["Gluten", "Eggs", "Milk"],
    ),
    dict(
        name="Panna Cotta",
        description="Vanilla cream, berry coulis",
        category=DishCategory.DESSERT,
        price=7.00,
        cost=1.60,
        allergens=["Milk"],
    ),
]


def seed_database(db: Session) -> None:
    _seed_allergens(db)
    _seed_restaurant(db)
    dish_by_name = _seed_dishes(db)
    _seed_menus(db, dish_by_name)


def _seed_allergens(db: Session) -> None:
    existing = {a.name for a in db.query(Allergen).all()}
    for name in ALLERGEN_NAMES:
        if name not in existing:
            db.add(Allergen(name=name))
    db.commit()


def _seed_restaurant(db: Session) -> None:
    if db.query(Restaurant).first() is not None:
        return
    db.add(
        Restaurant(
            name="La Trattoria",
            address="Via Roma 123, Milano",
            phone="+39 02 1234567",
            email="info@latrattoria.example",
            website="https://www.latrattoria.example",
            description="Authentic Italian cuisine made with fresh, local ingredients.",
            image_url=None,
        )
    )
    db.commit()


def _seed_dishes(db: Session) -> dict:
    allergen_by_name = {a.name: a for a in db.query(Allergen).all()}
    existing = {d.name: d for d in db.query(Dish).all()}

    for data in SAMPLE_DISHES:
        if data["name"] in existing:
            continue
        dish = Dish(
            name=data["name"],
            description=data["description"],
            category=data["category"],
            price=data["price"],
            cost=data["cost"],
            active=True,
        )
        dish.allergens = [allergen_by_name[name] for name in data["allergens"]]
        db.add(dish)
        existing[data["name"]] = dish

    db.commit()
    return {d.name: d for d in db.query(Dish).all()}


def _seed_menus(db: Session, dish_by_name: dict) -> None:
    if db.query(Menu).first() is not None:
        return

    def make_menu(menu_date: date, title: str, names: list[str]) -> None:
        menu = Menu(date=menu_date, title=title)
        menu.dishes = [
            MenuDish(dish_id=dish_by_name[name].id, display_order=i)
            for i, name in enumerate(names)
            if name in dish_by_name
        ]
        db.add(menu)

    today = date.today()
    make_menu(
        today,
        "Daily Menu",
        [
            "Bruschetta",
            "Caprese Salad",
            "Beef Tagliata",
            "Grilled Sea Bass",
            "Roasted Potatoes",
            "Seasonal Vegetables",
            "Tiramisu",
        ],
    )
    make_menu(
        today - timedelta(days=1),
        "Daily Menu",
        [
            "Minestrone",
            "Caprese Salad",
            "Pasta Carbonara",
            "Beef Tagliata",
            "Roasted Potatoes",
            "Panna Cotta",
        ],
    )
    db.commit()
