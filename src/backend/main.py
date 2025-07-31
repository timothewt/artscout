from contextlib import asynccontextmanager
from fastapi import FastAPI
from backend.db import create_db_and_tables


app = FastAPI()


@asynccontextmanager
async def lifespan():
    create_db_and_tables()
    yield
