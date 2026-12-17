# Mini-projet Démo — Thème 5 : Automatisation et nettoyage des données (`2INF2124`)

Ce projet illustre la chaîne complète d'automatisation, de nettoyage, de déduplication et d'enregistrement des données avec **Scrapy** (en ligne sur `books.toscrape.com`) et propose un **mode hors-ligne reproductible** n'utilisant que la bibliothèque standard Python.

## Structure du projet

```text
projet/
├── scrapy.cfg
├── requirements.txt
├── demo_offline.py               # Démo exécutable sans réseau ni Scrapy
├── fixtures/
│   └── books_sample.html         # Échantillon HTML fidèle à books.toscrape.com (7 fiches)
├── books_pipeline/
│   ├── __init__.py
│   ├── cleaning.py               # Normalisation, parsing (GBP/EUR/USD/FCFA), validation, hash
│   ├── storage.py                # Exports CSV, JSON, JSONL et SQLite (books + scraping_logs)
│   ├── items.py                  # Modèle BookItem (compatible Scrapy & mode stdlib)
│   ├── pipelines.py              # CleaningPipeline -> ValidationAndDedupPipeline -> SQLiteStoragePipeline
│   ├── settings.py               # Configuration Scrapy responsable (ROBOTSTXT_OBEY, AutoThrottle, FEEDS)
│   └── spiders/
│       ├── __init__.py
│       └── books_spider.py       # Spider Scrapy pour https://books.toscrape.com/
└── tests/
    └── test_pipelines.py         # Tests unitaires et de bout en bout (unittest)
```

## 1. Exécuter la démo hors-ligne (sans dépendance externe)

```bash
python3 demo_offline.py
```

Cette commande :
1. Extrait 7 fiches brutes depuis `fixtures/books_sample.html`.
2. Exécute les 3 pipelines réels (`CleaningPipeline` -> `ValidationAndDedupPipeline` -> `SQLiteStoragePipeline`).
3. Génère dans `outputs/` : `books_clean.csv`, `books_clean.json`, `books_clean.jsonl` et `books.db` (tables `books` et `scraping_logs`).
4. Affiche un récapitulatif avant/après, les rejets (`DropItem`) et la normalisation de 3 relevés de prix locaux au Togo (`FCFA` / `XOF`).

## 2. Lancer la suite de tests

```bash
python3 -m unittest discover -s tests -v
```

## 3. Exécuter le spider Scrapy en ligne (optionnel, dans un environnement virtuel)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
scrapy crawl books -a max_pages=2
```
