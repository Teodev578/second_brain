"""Persistance multi-formats : CSV, JSON, JSON Lines et SQLite (avec audit)."""

from __future__ import annotations

import csv
import json
import sqlite3
from pathlib import Path

BOOK_FIELDNAMES: list[str] = [
    "content_hash",
    "title",
    "price",
    "currency",
    "rating",
    "stock_qty",
    "availability",
    "source_url",
    "scraped_at",
]


def export_csv(items: list[dict], path: Path) -> None:
    """Exporte les items nettoyés en CSV UTF-8."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=BOOK_FIELDNAMES, extrasaction="ignore")
        writer.writeheader()
        for item in items:
            writer.writerow(item)


def export_json(items: list[dict], path: Path) -> None:
    """Exporte les items nettoyés en un tableau JSON formaté UTF-8."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        json.dump(items, fh, ensure_ascii=False, indent=2)


def export_jsonl(items: list[dict], path: Path) -> None:
    """Exporte les items nettoyés au format JSON Lines (1 objet JSON par ligne)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        for item in items:
            fh.write(json.dumps(item, ensure_ascii=False) + "\n")


class SQLiteRepository:
    """Gestionnaire SQLite séparant la table métier 'books' et la table d'audit 'scraping_logs'."""

    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path)
        self.conn: sqlite3.Connection | None = None

    def connect(self) -> None:
        """Ouvre la connexion SQLite et crée le répertoire parent si nécessaire."""
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self.conn = sqlite3.connect(self.db_path)
        self.conn.row_factory = sqlite3.Row

    def init_schema(self) -> None:
        """Crée les tables métier et d'audit si elles n'existent pas encore."""
        if self.conn is None:
            raise RuntimeError("La connexion SQLite doit être ouverte avant init_schema().")
        self.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content_hash TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                price REAL NOT NULL CHECK (price > 0),
                currency TEXT NOT NULL,
                rating INTEGER,
                stock_qty INTEGER NOT NULL,
                availability TEXT,
                source_url TEXT NOT NULL,
                scraped_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS scraping_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_at TEXT NOT NULL,
                spider_name TEXT NOT NULL,
                items_extracted INTEGER NOT NULL,
                items_saved INTEGER NOT NULL,
                items_dropped INTEGER NOT NULL,
                status TEXT NOT NULL
            );
            """
        )
        self.conn.commit()

    def upsert_book(self, item: dict) -> bool:
        """Insère ou met à jour un livre par son empreinte unique content_hash."""
        if self.conn is None:
            raise RuntimeError("La connexion SQLite n'est pas ouverte.")
        self.conn.execute(
            """
            INSERT INTO books (
                content_hash, title, price, currency, rating,
                stock_qty, availability, source_url, scraped_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(content_hash) DO UPDATE SET
                price = excluded.price,
                currency = excluded.currency,
                rating = excluded.rating,
                stock_qty = excluded.stock_qty,
                availability = excluded.availability,
                scraped_at = excluded.scraped_at
            """,
            (
                item["content_hash"],
                item["title"],
                item["price"],
                item["currency"],
                item.get("rating"),
                item["stock_qty"],
                item.get("availability"),
                item["source_url"],
                item["scraped_at"],
            ),
        )
        self.conn.commit()
        return True

    def log_run(
        self,
        run_at: str,
        spider_name: str,
        items_extracted: int,
        items_saved: int,
        items_dropped: int,
        status: str,
    ) -> None:
        """Enregistre une entrée d'audit dans la table scraping_logs."""
        if self.conn is None:
            raise RuntimeError("La connexion SQLite n'est pas ouverte.")
        self.conn.execute(
            """
            INSERT INTO scraping_logs (
                run_at, spider_name, items_extracted,
                items_saved, items_dropped, status
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (run_at, spider_name, items_extracted, items_saved, items_dropped, status),
        )
        self.conn.commit()

    def close(self) -> None:
        """Ferme proprement la connexion SQLite."""
        if self.conn is not None:
            self.conn.close()
            self.conn = None
