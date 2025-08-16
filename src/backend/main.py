from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.db import create_db_and_tables, create_fts5_table
from backend.api import endpoints


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Database is initialized by the entrypoint script before this runs
    yield


app = FastAPI(lifespan=lifespan)
app.mount("/media", StaticFiles(directory="data"), name="media")

origins = [
    "http://localhost",
    "http://localhost:5173",
    "http://localhost:3000",
    "https://artscout.online",
    "https://*.cfargotunnel.com",  # Cloudflare tunnel domains
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(endpoints.router, prefix="/api")
