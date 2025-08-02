from contextlib import asynccontextmanager
from fastapi import FastAPI
from backend.db import create_db_and_tables
from backend.api import endpoints


app = FastAPI()
app.include_router(endpoints.router, prefix="/api")


@asynccontextmanager
async def lifespan():
    create_db_and_tables()
    yield
