"""Définition du modèle BookItem (compatible Scrapy et exécution stdlib)."""

from __future__ import annotations

try:
    import scrapy

    class BookItem(scrapy.Item):
        content_hash = scrapy.Field()
        title = scrapy.Field()
        price = scrapy.Field()
        currency = scrapy.Field()
        rating = scrapy.Field()
        stock_qty = scrapy.Field()
        availability = scrapy.Field()
        source_url = scrapy.Field()
        scraped_at = scrapy.Field()

except ModuleNotFoundError:  # Permet d'exécuter les pipelines sans Scrapy installé

    class BookItem(dict):  # type: ignore[no-redef]
        """Représentation dictionnaire de secours lorsque Scrapy est absent."""
