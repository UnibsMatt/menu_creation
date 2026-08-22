from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.models.allergen import Allergen
from app.models.dish import Dish, DishCategory
from app.models.menu import Menu, MenuDish, MenuType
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
    # -------------------------------------------------------------------
    # ANTIPASTI
    # -------------------------------------------------------------------
    dict(
        name="Tagliere di Affettati Speck, Salame, Coppa e Pancetta",
        description="Tagliere di salumi tradizionali con speck, salame, coppa e pancetta.",
        category=DishCategory.APPETIZER,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Tagliere di Formaggi Formagella e mix di formaggi Nostrani",
        description="Tagliere di formaggi con formagella e selezione di formaggi nostrani del territorio.",
        category=DishCategory.APPETIZER,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Antipasto della Casa",
        description="Misto della casa con affettati, formaggi, sottolio e antipasti caldi della tradizione nostrana.",
        category=DishCategory.APPETIZER,
        price=0,
        cost=0,
        allergens=[],
    ),

    # -------------------------------------------------------------------
    # PRIMI
    # -------------------------------------------------------------------
    dict(
        name="Casoncelli",
        description="Tradizionali casoncelli della cucina bresciana.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Pizzoccheri",
        description="Pizzoccheri, tradizionale pasta di grano saraceno della cucina alpina.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Gnocchi camuni",
        description="Gnocchi ispirati alla tradizione gastronomica della Valle Camonica.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Canederli",
        description="Canederli, tradizionali gnocchi di pane della cucina alpina.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Tagliatelle alla montanara",
        description="Tagliatelle condite secondo la tradizione della cucina di montagna.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Mezze maniche al tartufo",
        description="Mezze maniche di pasta condite con tartufo.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Genzianelle al ragù di cervo",
        description="Pasta genzianelle con ragù di cervo.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Tagliatelle ai funghi",
        description="Tagliatelle condite con funghi.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Minestrone d'orzo",
        description="Minestrone rustico preparato con orzo e verdure.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Orzotto speck e funghi",
        description="Orzotto cremoso con speck e funghi.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Penne alla bagossa",
        description="Penne ispirate alla tradizione di Bagolino e del territorio del Bagòss.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Pasta Ragù o Arrabbiata o Pomodoro o Funghi",
        description="Pasta disponibile con ragù, salsa arrabbiata, pomodoro oppure funghi.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),

    # -------------------------------------------------------------------
    # SECONDI
    # -------------------------------------------------------------------
    dict(
        name="Stracotto d'asina",
        description="Stracotto di carne d'asina, preparato secondo la tradizione della cucina di montagna.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Bocconcini di vitello ai funghi",
        description="Bocconcini di vitello accompagnati da funghi.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Cervo in umido",
        description="Carne di cervo cotta lentamente in umido.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Capriolo in salmì",
        description="Carne di capriolo preparata secondo la tradizionale tecnica del salmì.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Porchetta al forno",
        description="Porchetta arrosto cotta al forno.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Manzo all'olio",
        description="Tradizionale preparazione bresciana di manzo cotto lentamente nell'olio.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Piatto della montagna",
        description="Piatto rustico ispirato ai sapori e ai prodotti della cucina di montagna.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Guancette di maiale in umido",
        description="Morbide guancette di maiale cotte lentamente in umido.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Cinghiale in umido",
        description="Carne di cinghiale cotta lentamente in umido.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Tagliata di manzo",
        description="Tagliata di manzo servita a fette.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Brasato di manzo",
        description="Manzo brasato a cottura lenta.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Capretto al forno",
        description="Carne di capretto cotta al forno.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Goulash",
        description="Spezzatino di carne preparato nello stile tradizionale del goulash.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Filetto di maiale speck e mele",
        description="Filetto di maiale accompagnato da speck e mele.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Spiedo misto",
        description="Spiedo misto di carni secondo la tradizione bresciana.",
        category=DishCategory.MAIN_COURSE,
        price=0,
        cost=0,
        allergens=[],
    ),

    # -------------------------------------------------------------------
    # CONTORNI
    # -------------------------------------------------------------------
    dict(
        name="Sottaceti",
        description="Selezione di verdure sottaceto.",
        category=DishCategory.SIDE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Insalata",
        description="Insalata fresca di stagione.",
        category=DishCategory.SIDE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Patate al forno",
        description="Patate cotte al forno.",
        category=DishCategory.SIDE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Polenta",
        description="Polenta tradizionale, ideale come accompagnamento ai piatti di carne.",
        category=DishCategory.SIDE,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Formaggio Fuso",
        description="Formaggio fuso, specialità rustica della cucina di montagna.",
        category=DishCategory.SIDE,
        price=0,
        cost=0,
        allergens=[],
    ),

    # -------------------------------------------------------------------
    # DOLCI
    # -------------------------------------------------------------------
    dict(
        name="Tiramisù",
        description="Classico dessert italiano a base di crema al mascarpone, caffè e savoiardi.",
        category=DishCategory.DESSERT,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Panna cotta",
        description="Dessert cremoso tradizionale a base di panna.",
        category=DishCategory.DESSERT,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Gelato soft",
        description="Gelato soft disponibile al caramello, castagne e gocce di cioccolato oppure frutti di bosco.",
        category=DishCategory.DESSERT,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Le nostre crostate",
        description="Crostata fatta in casa secondo la disponibilità del rifugio.",
        category=DishCategory.DESSERT,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Salame al cioccolato",
        description="Tradizionale dolce al cioccolato preparato nello stile del salame dolce.",
        category=DishCategory.DESSERT,
        price=0,
        cost=0,
        allergens=[],
    ),

    # -------------------------------------------------------------------
    # BAR
    # -------------------------------------------------------------------
    dict(
        name="Caffè",
        description="Espresso italiano.",
        category=DishCategory.BAR,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Cappuccino",
        description="Cappuccino con schiuma di latte.",
        category=DishCategory.BAR,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Acqua Naturale/Frizzante",
        description="Bottiglia d'acqua naturale o frizzante.",
        category=DishCategory.BAR,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Birra alla Spina",
        description="Birra alla spina, piccola o media.",
        category=DishCategory.BAR,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Bibite in Lattina",
        description="Selezione di bibite in lattina.",
        category=DishCategory.BAR,
        price=0,
        cost=0,
        allergens=[],
    ),
    dict(
        name="Calice di Vino",
        description="Vino rosso o bianco della casa.",
        category=DishCategory.BAR,
        price=0,
        cost=0,
        allergens=[],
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
            name="Rifugio Passo Crocedomini",
            address="Passo Crocedomini",
            phone="+39 0364 310425 ",
            email="info@rifugiopassocrocedomini.it",
            website="https://rifugiopassocrocedomini.it",
            description="Buon appetito.",
            image_url="https://www.rifugiopassocrocedomini.it/wp-content/uploads/2020/11/cropped-logo1-320x137.png",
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

    def make_menu(menu_date: date, title: str, names: list[str], menu_type: MenuType = MenuType.FOOD) -> None:
        menu = Menu(date=menu_date, title=title, menu_type=menu_type)
        menu.dishes = [
            MenuDish(dish_id=dish_by_name[name].id, display_order=i)
            for i, name in enumerate(names)
            if name in dish_by_name
        ]
        db.add(menu)

    today = date.today()
    make_menu(
        today,
        "Menu del Rifugio",
        [
            "Antipasto della Casa",
            "Casoncelli",
            "Pizzoccheri",
            "Cervo in umido",
            "Polenta",
            "Insalata",
            "Tiramisù",
        ],
    )
    make_menu(
        today - timedelta(days=1),
        "Menu del Rifugio",
        [
            "Tagliere di Affettati Speck, Salame, Coppa e Pancetta",
            "Canederli",
            "Goulash",
            "Patate al forno",
            "Panna cotta",
        ],
    )
    make_menu(
        today,
        "Menu Bar",
        [
            "Caffè",
            "Cappuccino",
            "Acqua Naturale/Frizzante",
            "Birra alla Spina",
            "Bibite in Lattina",
            "Calice di Vino",
        ],
        menu_type=MenuType.BAR,
    )
    db.commit()
