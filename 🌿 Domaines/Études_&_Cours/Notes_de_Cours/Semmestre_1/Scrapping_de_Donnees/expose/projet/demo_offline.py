"""Démonstration hors-ligne du pipeline Scrapy (stdlib uniquement)."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import urljoin

from books_pipeline.cleaning import normalize_togo_price_record
from books_pipeline.items import BookItem
from books_pipeline.pipelines import (
    CleaningPipeline,
    DropItem,
    SQLiteStoragePipeline,
    ValidationAndDedupPipeline,
)
from books_pipeline.storage import export_csv, export_json, export_jsonl

BASE_URL = "https://books.toscrape.com/"
PROJECT_ROOT = Path(__file__).resolve().parent


class BooksSampleHTMLParser(HTMLParser):
    """Parseur HTML léger dédié aux cartes <article class='product_pod'>."""

    def __init__(self, base_url: str = BASE_URL) -> None:
        super().__init__()
        self.base_url = base_url
        self.items: list[dict] = []
        self._in_card = False
        self._current: dict | None = None
        self._capture_target: str | None = None
        self._buffer: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        classes = set((attr_map.get("class") or "").split())

        if tag == "article" and "product_pod" in classes:
            self._in_card = True
            self._current = {
                "title": "",
                "price": "",
                "rating": "",
                "availability": "",
                "source_url": "",
            }
            return

        if not self._in_card or self._current is None:
            return

        if tag == "a" and "title" in attr_map and not self._current["source_url"]:
            self._current["title"] = attr_map.get("title") or ""
            href = attr_map.get("href") or ""
            self._current["source_url"] = urljoin(self.base_url, href)
        elif tag == "p" and "star-rating" in classes:
            rating_tokens = [c for c in classes if c != "star-rating"]
            self._current["rating"] = rating_tokens[0] if rating_tokens else ""
        elif tag == "p" and "price_color" in classes:
            self._capture_target = "price"
            self._buffer = []
        elif tag == "p" and "availability" in classes:
            self._capture_target = "availability"
            self._buffer = []

    def handle_data(self, data: str) -> None:
        if self._in_card and self._capture_target is not None:
            self._buffer.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "p" and self._capture_target is not None and self._current is not None:
            self._current[self._capture_target] = "".join(self._buffer)
            self._capture_target = None
            self._buffer = []
        elif tag == "article" and self._in_card and self._current is not None:
            self.items.append(self._current)
            self._in_card = False
            self._current = None


def parse_sample_html(html_path: Path) -> list[dict]:
    """Extrait les fiches brutes depuis le fichier HTML d'exemple."""
    parser = BooksSampleHTMLParser()
    parser.feed(html_path.read_text(encoding="utf-8"))
    return parser.items


def run_offline_demo(
    fixture_path: Path | None = None,
    output_dir: Path | None = None,
) -> dict:
    """Exécute les 3 pipelines sur l'échantillon HTML et génère CSV/JSON/JSONL/SQLite."""
    fixture = fixture_path or (PROJECT_ROOT / "fixtures" / "books_sample.html")
    out_dir = output_dir or (PROJECT_ROOT / "outputs")
    out_dir.mkdir(parents=True, exist_ok=True)

    raw_records = parse_sample_html(fixture)
    db_path = out_dir / "books.db"

    cleaning_pipe = CleaningPipeline()
    validation_pipe = ValidationAndDedupPipeline()
    storage_pipe = SQLiteStoragePipeline(db_path=str(db_path))

    spider = SimpleNamespace(
        name="books_offline",
        extracted_count=len(raw_records),
        dropped_count=0,
    )

    validation_pipe.open_spider(spider)
    storage_pipe.open_spider(spider)

    cleaned_items: list[dict] = []
    drop_reasons: list[str] = []

    for raw in raw_records:
        item = BookItem(raw)
        try:
            item = cleaning_pipe.process_item(item, spider)
            item = validation_pipe.process_item(item, spider)
            storage_pipe.process_item(item, spider)
            cleaned_items.append(dict(item))
        except DropItem as exc:
            spider.dropped_count += 1
            drop_reasons.append(str(exc))

    storage_pipe.close_spider(spider)

    csv_path = out_dir / "books_clean.csv"
    json_path = out_dir / "books_clean.json"
    jsonl_path = out_dir / "books_clean.jsonl"

    export_csv(cleaned_items, csv_path)
    export_json(cleaned_items, json_path)
    export_jsonl(cleaned_items, jsonl_path)

    togo_raw = [
        {
            "product": "Clé USB 64 Go SanDisk",
            "vendor": "Boutique Deckon",
            "raw_price": "15 000 F CFA",
            "observed_at": "2026-12-17",
        },
        {
            "product": "Routeur Wi-Fi TP-Link",
            "vendor": "Tech Lomé",
            "raw_price": "15.000 FCFA",
            "observed_at": "2026-12-17",
        },
        {
            "product": "Écran 24 pouces IPS",
            "vendor": "Marché Informatique",
            "raw_price": "Prix sur demande",
            "observed_at": "2026-12-17",
        },
    ]
    togo_records = [normalize_togo_price_record(r) for r in togo_raw]

    return {
        "extracted": len(raw_records),
        "saved": len(cleaned_items),
        "dropped": len(drop_reasons),
        "raw_records": raw_records,
        "cleaned_items": cleaned_items,
        "drop_reasons": drop_reasons,
        "togo_records": togo_records,
        "output_files": {
            "csv": csv_path,
            "json": json_path,
            "jsonl": jsonl_path,
            "sqlite": db_path,
        },
    }


def main() -> None:
    result = run_offline_demo()
    print("=== DÉMO PIPELINE SCRAPY (MODE HORS-LIGNE) ===")
    print(f"Fiches extraites : {result['extracted']}")
    print(f"Fiches conservées : {result['saved']}")
    print(f"Fiches rejetées   : {result['dropped']}")

    print("\n--- Livres nettoyés et enregistrés ---")
    for item in result["cleaned_items"]:
        print(
            f"  - {item['title']} | {item['price']} {item['currency']} | "
            f"note={item['rating']} | stock={item['stock_qty']} | hash={item['content_hash']}"
        )

    print("\n--- Rejets (DropItem) ---")
    for reason in result["drop_reasons"]:
        print(f"  - {reason}")

    print("\n--- Cas local Togo (normalisation FCFA / XOF) ---")
    for rec in result["togo_records"]:
        status = f"{rec['price']} {rec['currency']}" if rec["valid"] else f"REJET ({rec['reason']})"
        print(f"  - {rec['product']} ({rec['vendor']}) -> {status}")

    print("\n--- Fichiers générés ---")
    for label, file_path in result["output_files"].items():
        print(f"  - {label.upper():6s}: {file_path}")


if __name__ == "__main__":
    main()
