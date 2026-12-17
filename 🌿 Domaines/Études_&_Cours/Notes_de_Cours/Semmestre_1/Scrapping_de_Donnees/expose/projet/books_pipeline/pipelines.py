"""Item Pipelines Scrapy : nettoyage, validation/déduplication et stockage SQLite."""

from __future__ import annotations

from datetime import datetime, timezone

try:
    from scrapy.exceptions import DropItem
except ModuleNotFoundError:  # Permet d'exécuter et tester les pipelines sans Scrapy

    class DropItem(Exception):  # type: ignore[no-redef]
        """Exception de rejet d'item compatible avec scrapy.exceptions.DropItem."""


from books_pipeline.cleaning import clean_book_item, validate_book_item
from books_pipeline.storage import SQLiteRepository


class CleaningPipeline:
    """Pipeline 100 : normalise les textes, parse prix/note/stock et calcule le hash."""

    def process_item(self, item, spider):
        cleaned = clean_book_item(dict(item))
        return cleaned


class ValidationAndDedupPipeline:
    """Pipeline 200 : rejette les items invalides ou en doublon via DropItem."""

    def open_spider(self, spider) -> None:
        self.seen_hashes: set[str] = set()

    def process_item(self, item, spider):
        try:
            validate_book_item(item)
        except ValueError as exc:
            raise DropItem(f"Item invalide ({item.get('title')!r}) : {exc}") from exc

        content_hash = item["content_hash"]
        if content_hash in self.seen_hashes:
            raise DropItem(
                f"Doublon détecté pour '{item['title']}' (hash={content_hash})"
            )

        self.seen_hashes.add(content_hash)
        return item


class SQLiteStoragePipeline:
    """Pipeline 300 : persiste les items validés dans SQLite et journalise la session."""

    def __init__(self, db_path: str = "outputs/books.db") -> None:
        self.db_path = db_path
        self.repo: SQLiteRepository | None = None
        self.crawler = None
        self.saved_count = 0

    @classmethod
    def from_crawler(cls, crawler):
        db_path = crawler.settings.get("SQLITE_DB_PATH", "outputs/books.db")
        instance = cls(db_path=db_path)
        instance.crawler = crawler
        return instance

    def open_spider(self, spider) -> None:
        self.saved_count = 0
        self.repo = SQLiteRepository(self.db_path)
        self.repo.connect()
        self.repo.init_schema()

    def process_item(self, item, spider):
        if self.repo is None:
            raise RuntimeError("SQLiteStoragePipeline non initialisé via open_spider().")
        self.repo.upsert_book(dict(item))
        self.saved_count += 1
        return item

    def close_spider(self, spider) -> None:
        if self.repo is None:
            return
        if self.crawler is not None:
            stats = self.crawler.stats
            extracted = int(stats.get_value("item_scraped_count", self.saved_count))
            dropped = int(stats.get_value("item_dropped_count", 0))
            if extracted < self.saved_count + dropped:
                extracted = self.saved_count + dropped
        else:
            dropped = int(getattr(spider, "dropped_count", 0))
            extracted = int(getattr(spider, "extracted_count", self.saved_count + dropped))

        self.repo.log_run(
            run_at=datetime.now(timezone.utc).isoformat(),
            spider_name=getattr(spider, "name", "books"),
            items_extracted=extracted,
            items_saved=self.saved_count,
            items_dropped=dropped,
            status="completed",
        )
        self.repo.close()
