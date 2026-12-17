# SUPPORT DE PRÉSENTATION : AUTOMATISATION ET NETTOYAGE DES DONNÉES

**Unité d'enseignement :** Scrapping de données (`2INF2124`), Master IT (ASCENCIA KEYCE, Lomé)  
**Enseignant :** Dr. AMANA Man (INSEED)  
**Durée totale estimée :** 16 à 20 minutes (+ démonstration et questions)

## Découpage modulaire par blocs

| Bloc | Diapositives | Thèmes couverts | Durée |
| :--- | :--- | :--- | :---: |
| **Partie 1 — Intro & Stockage** | Slides 1 à 4 | Titre, Problématique & Plan, Formats CSV / JSON / JSONL, Bases de données | ~4-5 min |
| **Partie 2 — Nettoyage** | Slides 5 à 7 | Anomalies du web, Chaîne de nettoyage en 5 étapes, Validation & Déduplication | ~4-5 min |
| **Partie 3 — Pipelines Scrapy** | Slides 8 à 10 | Limites du séquentiel, Architecture Scrapy, Item Pipelines, Automatisation responsable | ~4-5 min |
| **Partie 4 — Démo, Cas Togo & Fin** | Slides 11 à 13 | Démo `books.toscrape.com`, Cas Togo (`FCFA`), Synthèse & Conclusion | ~4-5 min |

---

## Slide 1 : Page de titre

### Thème 5 : Automatisation et nettoyage des données
*Enregistrement (CSV, JSON, bases de données), nettoyage des données extraites et pipelines Scrapy*

- **UE :** Scrapping de données (`2INF2124`)
- **Enseignant :** Dr. AMANA Man (INSEED)
- **Présenté par :** `[Nom Prénom 1]`, `[Nom Prénom 2]`, `[Nom Prénom 3]`, `[Nom Prénom 4]`
- **Date :** `[Jour / Mois / Année]`

> **Notes orateur (Partie 1, ~30 s) :** Saluer l'enseignant et la classe, situer le thème 5 comme la suite directe des thèmes 3 et 4 (après avoir récupéré le HTML brut, comment le rendre propre, le stocker et l'automatiser).

---

## Slide 2 : Problématique et plan

### Du HTML brut au jeu de données fiable

- **Constat :** le HTML extrait est bruité (`Â£51.77`, `\n`, `"N/A"`, doublons).
- **Risque :** sans traitement ni stockage structuré, l'analyse échoue ou repose sur des données fausses.
- **Problématique :** *comment transformer automatiquement des données web brutes et changeantes en un jeu de données fiable, nettoyé et pérenne grâce aux pipelines de scraping ?*

**Plan de l'exposé :**
1. Enregistrement : CSV, JSON, JSON Lines et bases de données
2. Nettoyage et traitement des données extraites
3. Pipelines de scraping et automatisation avec Scrapy
4. Étude de cas (`books.toscrape.com` + suivi de prix au Togo)

> **Notes orateur (Partie 1, ~1 min) :** Partir d'un exemple concret visible à l'écran (`Â£51.77` ou `"N/A"`) pour montrer que l'extraction seule ne suffit pas, puis annoncer les quatre parties.

---

## Slide 3 : Formats fichiers — CSV, JSON et JSON Lines

### Choisir le bon format selon la structure et le volume

- **CSV (RFC 4180) :** idéal pour données tabulaires plates (`pandas`, Excel).
  - *Vigilances :* encodage `UTF-8` (ou `utf-8-sig` pour Excel), séparateur `,` vs `;`, **aucun typage natif**.
- **JSON (RFC 8259) :** préserve types et hiérarchie, mais écrit un tableau global `[...]` difficile à alimenter en continu.
- **JSON Lines (`.jsonl`) :** un objet JSON autonome par ligne -> écriture en flux `O(1)` sans saturer la RAM.

| Format | Structure | Typage | Écriture en flux | Usage clé |
| :--- | :--- | :---: | :---: | :--- |
| **CSV** | Plate | Non | Oui | Tableurs, `pandas`, `R` |
| **JSON** | Imbriquée | Oui | Difficile | Petits exports, APIs |
| **JSONL** | Imbriquée | Oui | Oui | Gros volumes, logs |

> **Notes orateur (Partie 1, ~1 min 30) :** Insister sur la différence pratique entre `.json` (tableau complet en mémoire) et `.jsonl` (ajout ligne par ligne résistant aux coupures).

---

## Slide 4 : Bases de données — SQLite, PostgreSQL et NoSQL

### Passer du fichier ponctuel à l'historisation pérenne

- **Relationnel (SQLite / PostgreSQL) :** schéma strict, contraintes `PRIMARY KEY` / `UNIQUE`, requêtage SQL analytique et mise à jour sans doublon (`UPSERT`).
- **NoSQL (MongoDB) :** documents flexibles quand les champs changent fortement d'un site à l'autre.
- **Architecture à deux tables (continuité cours `2INF2124`) :**
  - Table métier (`books`) : données nettoyées et identifiées par empreinte unique.
  - Table d'audit (`scraping_logs`) : date, volume extrait, conservé, rejeté et statut.

```mermaid
flowchart LR
    I["Item nettoyé"] --> R{"Usage cible ?"}
    R -- "Analyse rapide" --> CSV["CSV / JSONL"]
    R -- "Veille & historique" --> DB["SQLite / PostgreSQL"]
    DB --> T1["books (UNIQUE content_hash)"]
    DB --> T2["scraping_logs (Audit)"]
```

> **Notes orateur (Partie 1, ~1 min 30) :** Expliquer que SQLite suffit pour un projet autonome sans serveur, tandis que PostgreSQL prend le relais en production multi-utilisateurs, toujours avec une table d'audit.

---

## Slide 5 : Typologie des anomalies du web

### Ce que ramène réellement un scraper

| Donnée brute | Anomalie | Impact si non traité |
| :--- | :--- | :--- |
| `"  A Light in the\n  Attic  "` | Espaces multiples, sauts de ligne | Comparaisons et tris faussés |
| `"Â£51.77"` | *Mojibake* (UTF-8 lu en Latin-1) | Caractères corrompus à l'affichage |
| `"15 000 F CFA"` / `"15.000 FCFA"` | Séparateurs locaux + devise | Impossibilité de calculer une moyenne |
| `"Three"` / `"In stock (22 available)"` | Valeurs littérales ou composites | Champ texte inexploitable numériquement |
| `"N/A"` ou titre `""` | Valeur sentinelle ou manquante | Plantage de conversion (`ValueError`) |

> **Notes orateur (Partie 2, ~1 min 30) :** Parcourir 2 ou 3 lignes du tableau pour montrer que ces défauts proviennent de sites réels (encodage, mise en page HTML, conventions régionales).

---

## Slide 6 : Chaîne de nettoyage en 5 étapes

### Normaliser, typer, valider, dédupliquer, tracer

```mermaid
flowchart LR
    E1["1. Texte UTF-8 / NFKC"] --> E2["2. Regex & typage"]
    E2 --> E3["3. Validation schéma"]
    E3 --> E4["4. Hash & déduplication"]
    E4 --> E5["5. Métadonnées UTC"]
```

1. **Normalisation :** `NFKC`, suppression des espaces parasites, correction de `Â£`.
2. **Parsing & typage :** `float` pour le prix, code devise (`GBP`, `XOF`), `int` pour note et stock.
3. **Validation :** contrat minimal (`re`, `pandas`, `pydantic`) -> **rejet** si critique, **défaut** si secondaire.
4. **Déduplication :** empreinte `SHA-256` sur titre + URL canonique.
5. **Traçabilité :** conservation de `source_url`, `scraped_at` (UTC) et `content_hash`.

> **Notes orateur (Partie 2, ~1 min 30) :** Insister sur la règle d'or de l'étape 3 : on ne remplace jamais un prix manquant par `0`, on rejette l'item invalide et on le trace.

---

## Slide 7 : Déduplication et qualité des données

### Éviter les doublons intra-crawl et inter-crawls

- **Pourquoi des doublons apparaissent :** un livre apparaît dans deux catégories, en promotion, ou lors du crawl du lendemain.
- **Double verrouillage :**
  - **En mémoire (pendant le crawl) :** ensemble `seen_hashes` vérifié en `O(1)`.
  - **En base (entre deux crawls) :** contrainte SQL `UNIQUE(content_hash)` avec `ON CONFLICT DO UPDATE`.
- **Intérêt pour la veille tarifaire :** garder un catalogue unique tout en mettant à jour le prix et `scraped_at`.

> **Notes orateur (Partie 2, ~1 min) :** Rappeler le lien avec les tables de hachage vues en algorithmique : la vérification dans `seen_hashes` se fait en temps constant `O(1)`.

---

## Slide 8 : Pourquoi passer à Scrapy ?

### Limites des scripts séquentiels face à un framework

- **Script `requests` + `BeautifulSoup` :**
  - Requêtes bloquantes une par une.
  - Nettoyage, gestion d'erreurs et export souvent mélangés.
  - Respect de `robots.txt` et reprise sur erreur codés à la main.
- **Framework Scrapy :**
  - Moteur **asynchrone (Twisted)** : plusieurs téléchargements contrôlés en parallèle.
  - Architecture modulaire : séparation nette entre extraction (**Spider**) et traitement (**Item Pipelines**).

| Aspect | `requests + BeautifulSoup` | `Scrapy` |
| :--- | :--- | :--- |
| **Exécution** | Synchrone (1 page à la fois) | Asynchrone (Twisted) |
| **Structure** | Script libre | Projet normalisé et modulaire |
| **Cible idéale** | Prototype, < 20 pages | Production, pagination, veille récurrente |

> **Notes orateur (Partie 3, ~1 min 30) :** Préciser que `BeautifulSoup` reste excellent pour apprendre ou tester 5 pages, mais que Scrapy s'impose dès qu'on industrialise le nettoyage et le stockage.

---

## Slide 9 : Architecture et Item Pipelines de Scrapy

### Un flux découplé du Spider jusqu'à la base de données

```mermaid
flowchart LR
    SP["Spider (CSS / XPath)"] --> ENG["Engine (Twisted)"]
    SCH["Scheduler (File d'URL)"] <--> ENG
    DL["Downloader (HTTP)"] <--> ENG
    ENG --> P1["100: CleaningPipeline"]
    P1 --> P2["200: ValidationAndDedup"]
    P2 -- "DropItem" --> REJ["Rejet journalisé"]
    P2 --> P3["300: SQLiteStorage"]
```

- **Cycle de vie d'un pipeline :** `from_crawler` -> `open_spider` -> `process_item` -> `close_spider`.
- **Rejet propre :** lever `DropItem` écarte un item invalide ou doublon sans arrêter le spider.
- **Priorités (`100`, `200`, `300`) :** garantissent que la validation porte toujours sur une donnée déjà nettoyée.

> **Notes orateur (Partie 3, ~1 min 30) :** Suivre le trajet d'un item sur le schéma : le Spider ne nettoie rien et ne touche pas à la base, chaque pipeline a une seule responsabilité.

---

## Slide 10 : Export natif, éthique et planification

### Automatiser sans surcharger les serveurs cibles

- **Export natif `FEEDS` :** génération directe de `books.csv` et `books.json` en `utf-8`.
- **Garde-fous intégrés dans `settings.py` (alignés cours `2INF2124`) :**
  - `ROBOTSTXT_OBEY = True` (respect automatique des directives `Disallow` et `Crawl-delay`).
  - `USER_AGENT` explicite avec contact.
  - `DOWNLOAD_DELAY = 2.0` et `AUTOTHROTTLE_ENABLED = True` (adaptation au temps de réponse).
  - `RETRY_TIMES = 3` et `HTTPCACHE_ENABLED` en phase de test.
- **Planification :** tâche `cron`, serveur **Scrapyd**, ou **GitHub Actions** + audit dans `scraping_logs`.

> **Notes orateur (Partie 3, ~1 min 30) :** Souligner que l'automatisation renforce la responsabilité éthique : un script planifié qui tourne sans `AutoThrottle` ni `ROBOTSTXT_OBEY` devient vite un comportement abusif.

---

## Slide 11 : Démonstration — Projet `books_pipeline`

### Résultat concret sur `books.toscrape.com` (mode hors-ligne reproductible)

- **Entrée (`fixtures/books_sample.html`) :** **7 fiches brutes** injectées dans les 3 pipelines réels.
- **Sortie après exécution de `python3 demo_offline.py` :**
  - **4 livres validés et stockés** (`books_clean.csv`, `books_clean.json`, `books_clean.jsonl`, `books.db`) :
    - `"Â£51.77"`, `"Three"`, `"In stock (22 available)"` -> `51.77 GBP`, note `3`, stock `22`.
  - **3 fiches écartées via `DropItem` :**
    - `1` doublon exact (*A Light in the Attic*, `content_hash` déjà vu).
    - `2` invalides (prix `"N/A"` et titre vide `""`).
- **Audit SQLite (`scraping_logs`) :** `extracted = 7`, `saved = 4`, `dropped = 3`, `status = "completed"`.

> **Notes orateur (Partie 4, ~1 min 30) :** Lancer en direct `python3 demo_offline.py` (ou montrer la sortie terminal) puis ouvrir `books_clean.csv` et la table `scraping_logs` de `books.db`.

---

## Slide 12 : Cas d'application local — Suivi des prix au Togo

### Adapter le pipeline aux réalités du marché (`FCFA` / `XOF`)

- **Défi de nettoyage local :** formats très hétérogènes :
  - `"15 000 F CFA"` -> `15000.0` (`XOF`)
  - `"15.000 FCFA"` -> `15000.0` (`XOF`)
  - `"Prix sur demande"` -> rejet contrôlé (`DropItem`)
- **Valeur ajoutée métier :** suivi hebdomadaire des prix du matériel informatique ou alimentaire à Lomé dans SQLite/PostgreSQL.
- **Cadre légal et courtoisie :** vérification de `robots.txt` et des CGU (jurisprudences *Ryanair* et *eBay*), collecte nocturne à faible débit.

> **Notes orateur (Partie 4, ~1 min 30) :** Montrer comment la même fonction `parse_price` gère à la fois le sandbox anglais (`Â£51.77`) et le format togolais (`15 000 F CFA`).

---

## Slide 13 : Synthèse et conclusion

### Ce qu'il faut retenir

- **Trois formats, trois usages :** `CSV` (tableaux), `JSONL` (flux/imbrication), `SQLite/PostgreSQL` (historique, contrainte `UNIQUE`, logs d'audit).
- **Nettoyage en 5 temps :** normaliser -> typer -> valider -> dédupliquer -> tracer.
- **Pipelines Scrapy :** découplent extraction, filtrage (`DropItem`) et persistance dans un moteur asynchrone respectueux des sites cibles (`ROBOTSTXT_OBEY`, `AutoThrottle`).
- **Bénéfice clé :** passer d'un script fragile à une chaîne de données fiable, testable et automatisable.

> **Notes orateur (Partie 4, ~1 min) :** Résumer en une phrase la complémentarité entre qualité des données, choix du stockage et automatisation responsable, puis ouvrir la séance de questions.

---

## Slide Bonus : Questions probables (Q&A)

1. **Pourquoi préférer JSON Lines (`.jsonl`) à JSON (`.json`) pour de gros volumes ?**
   - *Réponse :* Un fichier `.json` classique forme un seul tableau global `[...]` qu'il faut fermer proprement ; `.jsonl` écrit un objet JSON indépendant par ligne en mode ajout, ce qui maintient une consommation mémoire constante `O(1)` et tolère les interruptions.
2. **Que faire si un champ est manquant : mettre `0` par défaut ou rejeter l'item ?**
   - *Réponse :* Cela dépend de la criticité du champ : un champ secondaire (nombre d'avis, note) peut recevoir `None` ou `0`, mais un champ critique (titre vide, prix absent ou `<= 0`) doit être rejeté via `DropItem` pour ne pas fausser les moyennes statistiques.
3. **À quoi sert l'ordre numérique dans `ITEM_PIPELINES` (`100`, `200`, `300`) ?**
   - *Réponse :* Il impose un ordre déterministe : chaque item est d'abord nettoyé (`100`), puis validé et dédupliqué sur sa forme propre (`200`), et enfin enregistré en base (`300`) uniquement s'il n'a pas été écarté.
4. **Comment éviter de stocker deux fois le même produit lors de deux exécutions quotidiennes ?**
   - *Réponse :* On calcule une empreinte déterministe (`content_hash`) sur le titre normalisé et l'URL canonique, et on pose une contrainte `UNIQUE(content_hash)` en SQLite/PostgreSQL avec `ON CONFLICT DO UPDATE` pour mettre à jour le prix et la date sans dupliquer la ligne.
5. **Scrapy remplace-t-il Selenium ou Playwright ?**
   - *Réponse :* Non, ils sont complémentaires : Scrapy excelle sur le HTML statique et les APIs à grande échelle, tandis que Selenium ou Playwright (intégrable via `scrapy-playwright`) restent nécessaires quand les données sont générées côté client par JavaScript.
