"""Configuration Scrapy responsable et export multi-formats (UE 2INF2124)."""

BOT_NAME = "books_pipeline"

SPIDER_MODULES = ["books_pipeline.spiders"]
NEWSPIDER_MODULE = "books_pipeline.spiders"

# Identification transparente du robot (bonne pratique vue en cours 2INF2124)
USER_AGENT = "AscenciaKeyceM1Bot/1.0 (+contact@etudiant.example)"

# Respect strict du fichier robots.txt
ROBOTSTXT_OBEY = True

# Régulation de la cadence pour ne pas saturer le serveur cible
DOWNLOAD_DELAY = 2.0
RANDOMIZE_DOWNLOAD_DELAY = True
CONCURRENT_REQUESTS_PER_DOMAIN = 2

AUTOTHROTTLE_ENABLED = True
AUTOTHROTTLE_START_DELAY = 2.0
AUTOTHROTTLE_MAX_DELAY = 10.0
AUTOTHROTTLE_TARGET_CONCURRENCY = 1.0

# Résilience sur erreurs réseau temporaires
RETRY_ENABLED = True
RETRY_TIMES = 3
RETRY_HTTP_CODES = [500, 502, 503, 504, 408, 429]

# Ordre déterministe d'exécution des Item Pipelines
ITEM_PIPELINES = {
    "books_pipeline.pipelines.CleaningPipeline": 100,
    "books_pipeline.pipelines.ValidationAndDedupPipeline": 200,
    "books_pipeline.pipelines.SQLiteStoragePipeline": 300,
}

# Chemin de la base SQLite pour SQLiteStoragePipeline
SQLITE_DB_PATH = "outputs/books.db"

# Export natif Scrapy (FEEDS) en UTF-8
FEEDS = {
    "outputs/books.csv": {"format": "csv", "overwrite": True},
    "outputs/books.json": {"format": "json", "overwrite": True},
}
FEED_EXPORT_ENCODING = "utf-8"

REQUEST_FINGERPRINTER_IMPLEMENTATION = "2.7"
TWISTED_REACTOR = "twisted.internet.asyncioreactor.AsyncioSelectorReactor"
