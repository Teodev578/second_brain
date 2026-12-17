"""Suite de tests unitaires et d'intégration pour books_pipeline."""

from __future__ import annotations

import csv
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from books_pipeline.cleaning import (
    clean_book_item,
    clean_text,
    compute_content_hash,
    normalize_togo_price_record,
    parse_price,
    parse_rating,
    parse_stock,
)
from books_pipeline.pipelines import (
    CleaningPipeline,
    DropItem,
    SQLiteStoragePipeline,
    ValidationAndDedupPipeline,
)
from books_pipeline.storage import SQLiteRepository, export_csv, export_json, export_jsonl
from demo_offline import run_offline_demo


class CleaningTests(unittest.TestCase):
    def test_clean_text_normalizes_whitespace_and_mojibake(self) -> None:
        raw = "  A Light in the\n   Attic  "
        self.assertEqual(clean_text(raw), "A Light in the Attic")
        self.assertEqual(clean_text("Â£51.77"), "£51.77")

    def test_parse_price_supports_multiple_currencies(self) -> None:
        self.assertEqual(parse_price("Â£51.77"), (51.77, "GBP"))
        self.assertEqual(parse_price("  £47.82 "), (47.82, "GBP"))
        self.assertEqual(parse_price("1 299,90 €"), (1299.90, "EUR"))
        self.assertEqual(parse_price("$19.99"), (19.99, "USD"))
        self.assertEqual(parse_price("15 000 F CFA"), (15000.0, "XOF"))
        self.assertEqual(parse_price("15.000 FCFA"), (15000.0, "XOF"))
        self.assertEqual(parse_price("N/A"), (None, None))
        self.assertEqual(parse_price("Prix sur demande"), (None, None))

    def test_parse_rating_and_stock(self) -> None:
        self.assertEqual(parse_rating("Three"), 3)
        self.assertEqual(parse_rating("star-rating Four"), 4)
        self.assertIsNone(parse_rating("Unknown"))
        self.assertEqual(parse_stock("\n In stock (22 available) \n"), 22)
        self.assertEqual(parse_stock("Out of stock"), 0)

    def test_compute_content_hash_is_deterministic(self) -> None:
        h1 = compute_content_hash("A Light in the Attic", "https://books.toscrape.com/a#top")
        h2 = compute_content_hash("  a light in the attic ", "HTTPS://BOOKS.TOSCRAPE.COM/a")
        self.assertEqual(h1, h2)
        self.assertEqual(len(h1), 16)

    def test_normalize_togo_price_record(self) -> None:
        ok = normalize_togo_price_record(
            {"product": "Clé USB", "vendor": "Deckon", "raw_price": "15 000 F CFA", "observed_at": "2026-12-17"}
        )
        self.assertTrue(ok["valid"])
        self.assertEqual(ok["price"], 15000)
        self.assertEqual(ok["currency"], "XOF")

        ko = normalize_togo_price_record(
            {"product": "Écran", "vendor": "Marché", "raw_price": "Prix sur demande"}
        )
        self.assertFalse(ko["valid"])
        self.assertIsNone(ko["price"])


class PipelineAndStorageTests(unittest.TestCase):
    def test_pipeline_chain_drops_duplicates_and_invalid_items(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            db_path = Path(tmpdir) / "test.db"
            c_pipe = CleaningPipeline()
            v_pipe = ValidationAndDedupPipeline()
            s_pipe = SQLiteStoragePipeline(db_path=str(db_path))
            spider = SimpleNamespace(name="test_spider", extracted_count=4, dropped_count=0)

            v_pipe.open_spider(spider)
            s_pipe.open_spider(spider)

            raw_items = [
                {
                    "title": "  Book One \n",
                    "price": "Â£25.50",
                    "rating": "Two",
                    "availability": "In stock (10 available)",
                    "source_url": "https://books.toscrape.com/book-1",
                },
                {
                    "title": "Book One",
                    "price": "£25.50",
                    "rating": "Two",
                    "availability": "In stock (10 available)",
                    "source_url": "https://books.toscrape.com/book-1",
                },
                {
                    "title": "Invalid Price Book",
                    "price": "N/A",
                    "rating": "One",
                    "availability": "In stock (1 available)",
                    "source_url": "https://books.toscrape.com/book-2",
                },
                {
                    "title": "   ",
                    "price": "£12.00",
                    "rating": "Five",
                    "availability": "In stock (3 available)",
                    "source_url": "https://books.toscrape.com/book-3",
                },
            ]

            saved = []
            dropped = 0
            for raw in raw_items:
                try:
                    item = c_pipe.process_item(raw, spider)
                    item = v_pipe.process_item(item, spider)
                    s_pipe.process_item(item, spider)
                    saved.append(item)
                except DropItem:
                    dropped += 1
                    spider.dropped_count += 1

            s_pipe.close_spider(spider)

            self.assertEqual(len(saved), 1)
            self.assertEqual(dropped, 3)

            conn = sqlite3.connect(db_path)
            books_count = conn.execute("SELECT COUNT(*) FROM books").fetchone()[0]
            logs_row = conn.execute(
                "SELECT items_extracted, items_saved, items_dropped, status FROM scraping_logs"
            ).fetchone()
            conn.close()

            self.assertEqual(books_count, 1)
            self.assertEqual(logs_row, (4, 1, 3, "completed"))

    def test_exports_csv_json_jsonl_and_sqlite_upsert(self) -> None:
        item = clean_book_item(
            {
                "title": "Soumission",
                "price": "£50.10",
                "rating": "One",
                "availability": "In stock (18 available)",
                "source_url": "https://books.toscrape.com/soumission",
            }
        )
        with tempfile.TemporaryDirectory() as tmpdir:
            base = Path(tmpdir)
            csv_path = base / "out.csv"
            json_path = base / "out.json"
            jsonl_path = base / "out.jsonl"

            export_csv([item], csv_path)
            export_json([item], json_path)
            export_jsonl([item], jsonl_path)

            with csv_path.open("r", encoding="utf-8") as fh:
                rows = list(csv.DictReader(fh))
            self.assertEqual(len(rows), 1)
            self.assertEqual(rows[0]["title"], "Soumission")
            self.assertEqual(rows[0]["price"], "50.1")

            loaded_json = json.loads(json_path.read_text(encoding="utf-8"))
            self.assertEqual(len(loaded_json), 1)
            self.assertEqual(loaded_json[0]["currency"], "GBP")

            lines = jsonl_path.read_text(encoding="utf-8").strip().splitlines()
            self.assertEqual(len(lines), 1)
            self.assertEqual(json.loads(lines[0])["stock_qty"], 18)

            repo = SQLiteRepository(base / "repo.db")
            repo.connect()
            repo.init_schema()
            repo.upsert_book(item)
            item_updated = dict(item, price=45.0)
            repo.upsert_book(item_updated)
            count = repo.conn.execute("SELECT COUNT(*), MAX(price) FROM books").fetchone()
            repo.close()
            self.assertEqual((count[0], count[1]), (1, 45.0))

    def test_offline_demo_end_to_end(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            res = run_offline_demo(output_dir=Path(tmpdir))
            self.assertEqual(res["extracted"], 7)
            self.assertEqual(res["saved"], 4)
            self.assertEqual(res["dropped"], 3)
            for path in res["output_files"].values():
                self.assertTrue(path.exists())


if __name__ == "__main__":
    unittest.main()
