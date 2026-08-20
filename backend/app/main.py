import logging
import time

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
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


def _wait_for_db_and_init(retries: int = 30, delay_seconds: float = 2.0) -> None:
    last_error = None
    for attempt in range(1, retries + 1):
        try:
            Base.metadata.create_all(bind=engine)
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
