from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://restaurant:restaurant@localhost:5432/restaurant"
    admin_username: str = "admin"
    admin_password: str = "admin"
    secret_key: str = "change-me-in-production-please"
    access_token_expire_minutes: int = 60 * 12


settings = Settings()
