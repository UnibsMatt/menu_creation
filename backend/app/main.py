import logging
import time

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError

from app.database import Base, SessionLocal, engine
from app.models import *  # noqa: F401,F403  ensure all models are registered on Base
from app.routers import allergens, auth, dishes, menus, restaurant, uploads
from app.services.seed import seed_database

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("restaurant-menu")

app = FastAPI(title="Restaurant Daily Menu API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SQLAlchemyError)
def handle_db_error(request: Request, exc: SQLAlchemyError):
    logger.error("Database error while handling %s %s", request.method, request.url, exc_info=exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "A database error occurred. Please try again."},
    )


@app.exception_handler(Exception)
def handle_unexpected_error(request: Request, exc: Exception):
    logger.error("Unhandled error while handling %s %s", request.method, request.url, exc_info=exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected error occurred. Please try again."},
    )


def _ensure_dish_translation_columns() -> None:
    inspector = inspect(engine)
    if "dishes" not in inspector.get_table_names():
        return
    existing_columns = {col["name"] for col in inspector.get_columns("dishes")}
    new_columns = {
        "name_en": "VARCHAR(200)",
        "description_en": "TEXT",
        "name_de": "VARCHAR(200)",
        "description_de": "TEXT",
    }
    with engine.begin() as conn:
        for column_name, column_type in new_columns.items():
            if column_name not in existing_columns:
                conn.execute(text(f"ALTER TABLE dishes ADD COLUMN {column_name} {column_type}"))


def _wait_for_db_and_init(retries: int = 30, delay_seconds: float = 2.0) -> None:
    last_error = None
    for attempt in range(1, retries + 1):
        try:
            Base.metadata.create_all(bind=engine)
            _ensure_dish_translation_columns()
            db = SessionLocal()
            try:
                seed_database(db)
            finally:
                db.close()
            logger.info("Database ready.")
            return
        except SQLAlchemyError as exc:
            last_error = exc
            logger.warning("Database not ready yet (attempt %s/%s): %s", attempt, retries, exc)
            time.sleep(delay_seconds)
    raise RuntimeError(f"Could not connect to the database after {retries} attempts") from last_error


@app.on_event("startup")
def on_startup():
    _wait_for_db_and_init()


app.mount("/uploads", StaticFiles(directory="/app/uploads", check_dir=False), name="uploads")

app.include_router(auth.router)
app.include_router(dishes.router)
app.include_router(allergens.router)
app.include_router(menus.router)
app.include_router(restaurant.router)
app.include_router(uploads.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
