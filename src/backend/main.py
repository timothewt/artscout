from contextlib import asynccontextmanager
from fastapi import FastAPI
from backend.db import create_db_and_tables, create_fts5_table, populate_fts5_table
from backend.api import endpoints


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    create_fts5_table()
    populate_fts5_table()
    yield


app = FastAPI(lifespan=lifespan)
app.include_router(endpoints.router, prefix="/api")
