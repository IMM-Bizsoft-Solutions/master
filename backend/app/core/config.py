from pydantic import Field
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    DATABASE_HOST: str = "localhost"
    DATABASE_PORT: int = 5432
    DATABASE_NAME: str = "masters_db"
    DATABASE_USER: str = "postgres"
    DATABASE_PASSWORD: str = "Admin01"

    # Allow direct DATABASE_URL override from env/.env
    database_url_direct: Optional[str] = Field(default=None, alias="DATABASE_URL")

    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8000
    DEBUG: bool = True
    FRONTEND_URL: str = "http://localhost:4200"

    JWT_SECRET_KEY: str = "your-super-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_MINUTES: int = 30

    @property
    def DATABASE_URL(self) -> str:
        if self.database_url_direct:
            return self.database_url_direct
        import urllib.parse
        encoded_password = urllib.parse.quote_plus(self.DATABASE_PASSWORD)
        return f"postgresql://{self.DATABASE_USER}:{encoded_password}@{self.DATABASE_HOST}:{self.DATABASE_PORT}/{self.DATABASE_NAME}"

    model_config = {"env_file": ".env", "case_sensitive": True, "extra": "ignore"}


settings = Settings()
