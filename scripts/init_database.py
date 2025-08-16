#!/usr/bin/env python3
"""
Database initialization script for ArtScout.
Runs once at container startup to populate the database.
"""

import sys
from pathlib import Path

project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root / "src"))

import pandas as pd
from backend.db.database import create_db_and_tables, create_fts5_table, get_session
from backend.models import Artwork


def check_database_populated() -> bool:
    """Check if the database is already populated."""
    try:
        with get_session() as session:
            count = session.query(Artwork).count()
            return count > 0
    except Exception:
        return False


def populate_database():
    """Populate the database with artwork data."""
    print("Initializing ArtScout database...")

    print("Creating database tables...")
    create_db_and_tables()

    if check_database_populated():
        print("Database already populated, skipping data import.")
        create_fts5_table()
        print("Database initialization complete!")
        return

    metadata_path = Path("./data/metadata.csv")
    if not metadata_path.exists():
        print(f"Metadata file not found at {metadata_path}")
        print("Database will be empty. Make sure metadata.csv is in the data directory.")
        return

    print("Loading artwork metadata...")
    try:
        metadata = pd.read_csv(metadata_path, index_col=0)
        total_artworks = len(metadata)
        print(f"Found {total_artworks} artworks to import")

        # Import in batches for better performance
        batch_size = 1000
        with get_session() as session:
            for i in range(0, total_artworks, batch_size):
                batch = metadata.iloc[i : i + batch_size]
                artworks = []

                for idx, row in batch.iterrows():
                    try:
                        artwork = Artwork(
                            title=str(row["title"]),
                            artist=str(row["artist"]),
                            genre=str(row["genre"]),
                            year=int(row["year"]) if not pd.isna(row["year"]) else None,
                            image_path=f"./data/{idx:09d}.jpg",
                            likes=0,
                            emb_idx=int(idx),
                        )
                        artworks.append(artwork)
                    except Exception as e:
                        print(f"[Warning] Could not process artwork {idx}: {e}")

                if artworks:
                    session.add_all(artworks)
                    session.commit()

                # Progress indicator
                batch_num = i // batch_size + 1
                total_batches = (total_artworks + batch_size - 1) // batch_size
                print(f"Imported batch {batch_num}/{total_batches} ({len(artworks)} artworks)")

        create_fts5_table()

    except Exception as e:
        print(f"Database initialization failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    populate_database()
