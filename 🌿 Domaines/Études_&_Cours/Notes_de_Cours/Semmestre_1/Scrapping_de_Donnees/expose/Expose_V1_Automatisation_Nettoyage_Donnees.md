<div align="center">

**ASCENCIA KEYCE, CAMPUS DE LOMÉ**  
*Master IT, Année académique 2026-2027*

---

# EXPOSÉ : SCRAPPING DE DONNÉES (THÈME 5)

## Automatisation et nettoyage des données

*Enregistrement (CSV, JSON, bases de données), nettoyage et structuration, pipelines de scraping avec Scrapy*

---

**Unité d'enseignement :** Scrapping de données (`2INF2124`)  
**Enseignant responsable :** Dr. AMANA Man (INSEED)

**Membres du groupe :**
- `[Nom Prénom 1]`
- `[Nom Prénom 2]`
- `[Nom Prénom 3]`
- `[Nom Prénom 4]`

**Date de présentation :** `[Jour / Mois / Année]`

</div>

---

## Table des matières

- [1. Introduction](#1-introduction)
- [2. Enregistrement des données : formats CSV, JSON et bases de données](#2-enregistrement-des-données--formats-csv-json-et-bases-de-données)
  - [2.1 Enjeux du choix de stockage](#21-enjeux-du-choix-de-stockage)
  - [2.2 Le format CSV : simplicité tabulaire et pièges d'encodage](#22-le-format-csv--simplicité-tabulaire-et-pièges-dencodage)
  - [2.3 Les formats JSON et JSON Lines : hiérarchie et écriture en flux](#23-les-formats-json-et-json-lines--hiérarchie-et-écriture-en-flux)
  - [2.4 Les bases de données : intégrité, requêtage et traçabilité](#24-les-bases-de-données--intégrité-requêtage-et-traçabilité)
  - [2.5 Synthèse et aiguillage des formats](#25-synthèse-et-aiguillage-des-formats)
- [3. Nettoyage et traitement des données extraites](#3-nettoyage-et-traitement-des-données-extraites)
  - [3.1 Typologie des anomalies sur le web](#31-typologie-des-anomalies-sur-le-web)
  - [3.2 Chaîne de nettoyage en cinq étapes](#32-chaîne-de-nettoyage-en-cinq-étapes)
  - [3.3 Matrice de transformation des anomalies](#33-matrice-de-transformation-des-anomalies)
- [4. Introduction aux pipelines de scraping et automatisation avec Scrapy](#4-introduction-aux-pipelines-de-scraping-et-automatisation-avec-scrapy)
  - [4.1 Limites des scripts séquentiels](#41-limites-des-scripts-séquentiels)
  - [4.2 Architecture asynchrone de Scrapy](#42-architecture-asynchrone-de-scrapy)
  - [4.3 Anatomie des Item Pipelines](#43-anatomie-des-item-pipelines)
  - [4.4 Export natif, scraping responsable et planification](#44-export-natif-scraping-responsable-et-planification)
- [5. Étude de cas : `books.toscrape.com` et suivi des prix au Togo](#5-étude-de-cas--bookstoscrapecom-et-suivi-des-prix-au-togo)
  - [5.1 Architecture et exécution du mini-projet Scrapy](#51-architecture-et-exécution-du-mini-projet-scrapy)
  - [5.2 Mise en perspective locale : suivi de prix en FCFA à Lomé](#52-mise-en-perspective-locale--suivi-de-prix-en-fcfa-à-lomé)
- [6. Synthèse comparative et guide de décision](#6-synthèse-comparative-et-guide-de-décision)
  - [6.1 `requests + BeautifulSoup` face à `Scrapy`](#61-requests--beautifulsoup-face-à-scrapy)
  - [6.2 Guide de choix rapide](#62-guide-de-choix-rapide)
- [7. Conclusion](#7-conclusion)
- [8. Références bibliographiques](#8-références-bibliographiques)

---

## 1. Introduction

Extraire le contenu d'une page web avec `requests` et `BeautifulSoup` ne produit qu'une matière première brute : du texte entouré de sauts de ligne, des prix mêlés à des symboles de devise mal encodés, des champs manquants ou des doublons récoltés au fil de la pagination. Tant que ces données restent dispersées dans des variables en mémoire ou dans des fichiers disparates, aucune analyse statistique, aucun tableau de bord et aucun modèle d'apprentissage automatique ne peut s'y appuyer avec fiabilité.

Le passage d'un script exploratoire à une collecte exploitable repose sur trois piliers complémentaires : un **nettoyage rigoureux** pour rendre chaque champ uniforme et typé, un **stockage adapté** à la nature et au volume des données, et une **automatisation par pipelines** pour enchaîner extraction, validation et persistance sans intervention manuelle. Comment transformer automatiquement des données web brutes, bruitées et changeantes en un jeu de données fiable, nettoyé et pérenne grâce aux pipelines de scraping ?

Cet exposé apporte une réponse structurée en quatre temps : d'abord les formats d'enregistrement (CSV, JSON et bases de données), ensuite les méthodes de nettoyage et de traitement des données extraites, puis l'architecture et l'automatisation des pipelines avec **Scrapy**, et enfin une étude de cas complète sur `books.toscrape.com` prolongée par une application au suivi des prix en franc CFA (`FCFA`) à Lomé.

---

## 2. Enregistrement des données : formats CSV, JSON et bases de données

### 2.1 Enjeux du choix de stockage

Choisir un format d'enregistrement ne relève pas d'une préférence esthétique : ce choix conditionne la fidélité des types, la consommation mémoire lors de l'écriture et la facilité avec laquelle les données seront relues par un outil tiers. Cinq critères guident la décision :

**Structure des données** : une fiche produit plate (titre, prix, stock) s'exprime naturellement en lignes et colonnes, alors qu'une fiche imbriquée (article avec liste de commentaires, auteur et tags variables) supporte mal un tableau plat.

**Typage natif** : certains formats distinguent un nombre flottant d'une chaîne de caractères, tandis que d'autres réduisent toute valeur à du texte brut.

**Écriture en flux (*streaming*)** : lorsqu'un crawler collecte des dizaines de milliers de pages, devoir tout garder en mémoire vive avant d'écrire le fichier final expose le programme à une saturation mémoire ou à une perte totale en cas de coupure.

**Mises à jour incrémentales et déduplication** : si la collecte tourne chaque jour sur un même catalogue, le stockage doit permettre de retrouver un article déjà connu et de mettre à jour son prix sans créer de doublon.

**Volume et concurrence d'accès** : un fichier plat suffit pour quelques milliers d'enregistrements, alors qu'une base de données devient indispensable dès que plusieurs utilisateurs ou processus interrogent et alimentent simultanément l'historique.

---

### 2.2 Le format CSV : simplicité tabulaire et pièges d'encodage

Le **CSV** (*Comma-Separated Values*, spécifié par la RFC 4180) [5] stocke les données sous forme de tableau texte où chaque ligne représente un enregistrement et chaque colonne est séparée par un délimiteur, le plus souvent la virgule `,`. Léger, lisible par tout tableur (Excel, LibreOffice Calc) et directement ingérable par `pandas` ou `R`, il reste le format d'échange universel pour les jeux de données plats.

Son usage en scraping appelle toutefois trois vigilances techniques :

**Encodage UTF-8 et BOM** : les sites francophones ou multilingues contiennent des accents et des symboles monétaires (`€`, `£`). Il faut toujours ouvrir les fichiers en `encoding="utf-8"` avec `newline=""` en Python. Pour une ouverture directe sous Microsoft Excel sans corruption des accents, l'ajout du marqueur d'ordre d'octets (*BOM*) via `utf-8-sig` évite que `é` ne devienne `Ã©`.

**Séparateur et échappement** : lorsqu'un titre ou une description contient une virgule ou un saut de ligne, le champ doit être encadré par des guillemets doubles (`"..."`), règle gérée automatiquement par le module standard `csv` de Python. Dans les environnements configurés en français, Excel attend souvent le point-virgule `;` comme délimiteur par défaut.

**Absence de typage natif** : dans un fichier CSV, `51.77`, `0042` et `"51.77"` sont écrits comme du texte brut. À la relecture, `0042` risque d'être interprété comme l'entier `42`, et une colonne contenant une valeur vide peut faire basculer tout un champ numérique en chaîne de caractères sous `pandas`.

---

### 2.3 Les formats JSON et JSON Lines : hiérarchie et écriture en flux

Le **JSON** (*JavaScript Object Notation*, RFC 8259) [6] représente les données sous forme de paires clé-valeur et de tableaux ordonnés. Contrairement au CSV, il préserve les types élémentaires (chaînes, entiers, flottants, booléens, `null`) et exprime naturellement les structures imbriquées : un livre peut contenir une liste d'auteurs, des catégories hiérarchiques et un dictionnaire d'attributs techniques sans multiplier les colonnes vides.

En pratique, le JSON standard souffre d'une limite majeure lors de collectes longues : un document JSON valide forme un unique tableau `[ {...}, {...} ]` encadré par des crochets ouvrant et fermant. Ajouter un nouvel article à la fin d'un gros fichier impose soit de charger l'ensemble en mémoire, soit de réécrire la fermeture du tableau, au risque de corrompre le fichier en cas d'arrêt brutal.

Le format **JSON Lines** (extension `.jsonl`, aussi appelé *NDJSON* pour *Newline-Delimited JSON*) résout cette contrainte : chaque ligne du fichier constitue un objet JSON autonome et complet, terminé par un saut de ligne `\n`. Chaque item nettoyé peut être ajouté immédiatement en fin de fichier en mode ajout (`append`), avec une empreinte mémoire constante `O(1)`, et relu ligne par ligne même pour plusieurs gigaoctets de données.

---

### 2.4 Les bases de données : intégrité, requêtage et traçabilité

Dès qu'un projet de scraping dépasse la collecte ponctuelle pour devenir un système de veille ou d'historisation, les fichiers plats atteignent leurs limites : ils n'offrent ni indexation rapide, ni contrainte d'unicité, ni requêtage analytique sans rechargement complet. On recourt alors à une base de données :

**Bases relationnelles (SQLite, PostgreSQL)** : **SQLite** embarque toute la base dans un fichier unique sans serveur à administrer, ce qui en fait le choix idéal pour un prototype robuste ou une application locale. **PostgreSQL** prend le relais en production multi-utilisateurs et supporte nativement le type `JSONB` pour combiner schéma relationnel strict et attributs semi-structurés. Dans les deux cas, des contraintes SQL (`PRIMARY KEY`, `UNIQUE`, `NOT NULL`, `CHECK (price > 0)`) empêchent l'insertion de doublons ou de données incohérentes au niveau même du moteur de stockage.

**Bases NoSQL orientées documents (MongoDB)** : adaptées lorsque le schéma varie fortement d'une source à l'autre (par exemple un agrégateur collectant des fiches hétérogènes issues de dizaines de sites marchands), car chaque document JSON/BSON peut posséder ses propres champs sans migration préalable de table.

En continuité avec l'architecture `ProductionScraper` présentée dans le cours `2INF2124` [1], une base relationnelle gagne à séparer deux responsabilités distinctes : une **table métier** (par exemple `books` ou `products`) stockant les entités nettoyées et dédupliquées via un condensat unique (`content_hash`), et une **table d'audit** (`scraping_logs`) enregistrant l'horodatage, le nombre d'articles extraits, enregistrés et rejetés, ainsi que le statut de chaque exécution.

---

### 2.5 Synthèse et aiguillage des formats

Lors d'une exécution automatisée, un même flux d'items nettoyés peut alimenter simultanément un format d'échange rapide et une base persistante, comme l'illustre la **Figure 1**.

```mermaid
flowchart LR
    I["Item nettoyé et validé"] --> A{"Besoin principal ?"}
    A -- "Tableur / Pandas" --> CSV["Export CSV (UTF-8)"]
    A -- "Flux / Imbrication" --> JSONL["Export JSON Lines (.jsonl)"]
    A -- "Historique / Déduplication" --> DB["Base SQLite ou PostgreSQL"]
    DB --> M["Table métier (books)"]
    DB --> L["Table d'audit (scraping_logs)"]
```

*Figure 1 : Aiguillage d'un item nettoyé vers les formats CSV, JSON Lines et SQLite.*

Le **Tableau 1** compare les caractéristiques des cinq principales options d'enregistrement rencontrées en scraping.

| Critère | CSV | JSON | JSON Lines (`.jsonl`) | SQLite / PostgreSQL | MongoDB (NoSQL) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Structure** | Tabulaire (plate) | Hiérarchique | Hiérarchique | Relationnelle (+ `JSONB`) | Documents flexibles |
| **Typage natif** | Non (texte brut) | Oui | Oui | Oui + contraintes strictes | Oui (BSON) |
| **Écriture en flux** | Oui (ligne par ligne) | Difficile (tableau global) | Oui (ligne par ligne) | Oui (transactions) | Oui (insertion unitaire) |
| **Déduplication / Upsert** | Manuelle après coup | Manuelle après coup | Manuelle après coup | Native (`UNIQUE` / `ON CONFLICT`) | Native (index unique) |
| **Usage recommandé** | Livraison rapide, Excel, `R`/`pandas` | Petits jeux structurés, API web | Gros volumes, logs, streaming | Veille récurrente, production | Données très hétérogènes |

*Tableau 1 : Comparaison des formats d'enregistrement des données issues du scraping.*

---

## 3. Nettoyage et traitement des données extraites

### 3.1 Typologie des anomalies sur le web

Les pages HTML sont conçues pour le rendu visuel dans un navigateur, non pour la consommation directe par un programme. Même sur un site structuré, l'extraction brute ramène cinq catégories d'anomalies récurrentes :

**Bruit typographique et défauts d'encodage (*mojibake*)** : espaces insécables (`\xa0`), tabulations et retours à la ligne hérités de l'indentation HTML, ou double interprétation d'encodage provoquant l'apparition de caractères parasites (par exemple `Â£51.77` lorsqu'un texte UTF-8 est décodé par erreur en Latin-1).

**Valeurs composites et formats hétérogènes** : un prix affiché sous la forme `"15 000 F CFA"`, `"15.000 FCFA"` ou `"£51.77"` mêle quantité numérique, séparateur de milliers et devise ; une disponibilité `"In stock (22 available)"` combine un statut booléen et un compteur d'inventaire ; une note `"Three"` ou `"Four"` code un entier sous forme textuelle.

**Valeurs manquantes ou sentinelles** : champs absents (`None`), chaînes vides (`""`), ou mentions comme `"N/A"`, `"Sur demande"` ou `"-"` qui font échouer une conversion directe en flottant.

**Doublons** : un même article peut apparaître dans deux catégories différentes, sur une bannière promotionnelle et dans le catalogue principal, ou lors de deux passages consécutifs du crawler.

**Valeurs aberrantes (*outliers*)** : prix négatif ou nul (`0.0`), date future erronée ou texte tronqué suite à une modification partielle du DOM cible.

---

### 3.2 Chaîne de nettoyage en cinq étapes

Pour éviter qu'une anomalie isolée ne bloque l'ensemble de la collecte ou ne pollue silencieusement la base, le traitement suit une chaîne ordonnée en cinq étapes, représentée à la **Figure 2**.

```mermaid
flowchart LR
    E1["1. Normalisation texte (UTF-8, NFKC)"] --> E2["2. Parsing et typage (Regex, float, int)"]
    E2 --> E3["3. Validation schéma (Rejet ou défaut)"]
    E3 --> E4["4. Déduplication (Hash déterministe)"]
    E4 --> E5["5. Traçabilité (URL, horodatage UTC)"]
```

*Figure 2 : Chaîne de nettoyage et de qualification des données extraites en cinq étapes.*

**Étape 1 — Normalisation textuelle et d'encodage** : chaque chaîne brute est normalisée en Unicode (`unicodedata.normalize("NFKC", texte)`), les espaces insécables et retours à la ligne répétés sont ramenés à un espace simple via une expression régulière (`re.sub(r"\s+", " ", texte).strip()`), et les séquences de *mojibake* courantes (comme `Â£` devant un montant) sont corrigées avant toute extraction.

**Étape 2 — Parsing et typage fort** : les expressions régulières (`re`) extraient la partie utile des champs composites pour les convertir vers leur type cible. Une note littérale (`"Three"`) devient l'entier `3`, une disponibilité (`"In stock (22 available)"`) fournit la quantité `22`, un prix devient un couple `(montant, devise)` où la virgule décimale éventuelle est convertie en point, et les dates sont ramenées au format standard **ISO 8601** (`AAAA-MM-JJ`).

**Étape 3 — Validation de schéma et gestion des valeurs manquantes** : chaque enregistrement est confronté à un contrat minimal (via des règles explicites en Python, `pandas`, ou une bibliothèque de validation comme `pydantic`). Deux politiques s'appliquent selon la criticité du champ : **rejeter l'enregistrement** si un champ clé manque ou est invalide (titre vide, prix absent ou `<= 0`), ou **appliquer une valeur par défaut** maîtrisée sur un champ secondaire (par exemple `stock_qty = 0` ou `rating = None`).

**Étape 4 — Déduplication déterministe** : pour détecter un doublon sans comparer chaque champ ligne à ligne, on calcule une **empreinte cryptographique** (*hash*, via `hashlib.sha256` ou `hashlib.md5`) sur une clé métier normalisée (par exemple titre en minuscules et URL canonique sans paramètres de suivi). Un ensemble en mémoire (`seen_hashes`) filtre les doublons pendant l'exécution, complété par une contrainte `UNIQUE` en base de données entre plusieurs exécutions.

**Étape 5 — Traçabilité et métadonnées** : chaque donnée propre conserve son contexte de provenance : `source_url` (page exacte d'extraction), `scraped_at` (horodatage UTC au format ISO 8601) et `content_hash`. Sans ces métadonnées, il devient impossible de diagnostiquer une erreur de parsing plusieurs semaines après la collecte.

---

### 3.3 Matrice de transformation des anomalies

Le **Tableau 2** résume les transformations appliquées aux anomalies typiques rencontrées sur `books.toscrape.com` et sur les sites commerciaux locaux.

| Champ brut extrait | Anomalie observée | Règle de transformation appliquée | Résultat nettoyé et typé |
| :--- | :--- | :--- | :--- |
| `"  A Light in the\n   Attic  "` | Retours à la ligne et espaces multiples | `re.sub(r"\s+", " ", s).strip()` | `"A Light in the Attic"` (`str`) |
| `"Â£51.77"` | *Mojibake* (`Â`) + symbole `£` | Réparation encodage + extraction regex + détection devise | `51.77` (`float`), `"GBP"` (`str`) |
| `"15 000 F CFA"` / `"15.000 FCFA"` | Séparateur de milliers (` ` ou `.`) + devise locale | Suppression séparateurs de milliers sans décimale + `XOF` | `15000.0` (`float`), `"XOF"` (`str`) |
| `"Three"` | Nombre écrit en toutes lettres | Table de correspondance (`{"One": 1, ..., "Five": 5}`) | `3` (`int`) |
| `"\n  In stock (22 available)\n"` | Texte bruité + compteur imbriqué | Extraction du motif `(\d+)\s+available` | `22` (`int`) |
| `"N/A"` (prix) ou `""` (titre) | Champ critique absent ou inconvertible | Validation de schéma -> rejet contrôlé (`DropItem`) | Enregistrement écarté et journalisé |

*Tableau 2 : Matrice de transformation des anomalies brutes en données typées.*

---

## 4. Introduction aux pipelines de scraping et automatisation avec Scrapy

### 4.1 Limites des scripts séquentiels

Un script basé sur `requests` et `BeautifulSoup` convient pour récupérer quelques pages lors d'un test rapide. En revanche, dès qu'il s'agit de collecter des centaines de fiches et de les maintenir à jour chaque semaine, cette approche montre trois faiblesses structurelles :

**Exécution synchrone bloquante** : le programme attend la réponse complète du serveur pour la page *n* avant d'envoyer la requête *n + 1*, laissant le processeur inactif pendant toute la latence réseau.

**Couplage fort du code** : le téléchargement HTTP, le parsing HTML, le nettoyage des prix et l'insertion en base finissent souvent entremêlés dans une même boucle, ce qui rend le code difficile à tester et à faire évoluer.

**Gestion manuelle de la résilience** : la file des URL à visiter, les nouvelles tentatives sur erreur temporaire (`503`, timeout), le respect automatique de `robots.txt` et la sérialisation multi-formats doivent être entièrement codés à la main.

---

### 4.2 Architecture asynchrone de Scrapy

**Scrapy** est un framework Python open source conçu spécifiquement pour le crawling et l'extraction structurée à grande échelle [2]. Contrairement à `BeautifulSoup` qui n'est qu'un analyseur syntaxique HTML, Scrapy fournit une architecture complète pilotée par un moteur d'entrées/sorties asynchrones (**Twisted**), capable de gérer plusieurs requêtes en parallèle tout en respectant des limites de politesse strictes.

```mermaid
flowchart TB
    SP["Spiders (Règles d'extraction)"] -- "1. Requêtes" --> ENG["Engine (Moteur central)"]
    ENG -- "2. Planifie" --> SCH["Scheduler (File d'attente)"]
    SCH -- "3. Prochaine requête" --> ENG
    ENG -- "4. Télécharge via Middlewares" --> DL["Downloader (Réseau asynchrone)"]
    DL -- "5. Réponse HTML" --> ENG
    ENG -- "6. Transmet réponse" --> SP
    SP -- "7. Items bruts et liens" --> ENG
    ENG -- "8. Items extraits" --> PIP["Item Pipelines (Nettoyage, Validation, Stockage)"]
```

*Figure 3 : Flux de données entre les composants de l'architecture Scrapy.*

Chaque composant joue un rôle isolé et testable :

- **Engine** : chef d'orchestre central qui coordonne les échanges entre tous les autres modules sans contenir de logique métier.
- **Scheduler** : gère la file d'attente des requêtes à exécuter et élimine automatiquement les URL déjà visitées au cours du crawl.
- **Downloader** : effectue les téléchargements HTTP de façon asynchrone et retourne les réponses au moteur.
- **Spiders** : classes écrites par le développeur pour définir les URL de départ (`start_urls`), extraire les données via sélecteurs CSS ou XPath, et suivre les liens de pagination.
- **Middlewares** (*Downloader* et *Spider Middlewares*) : points d'extension permettant d'intercepter requêtes et réponses (rotation de `User-Agent`, gestion de proxies, journalisation d'erreurs).
- **Item Pipelines** : chaîne de traitement post-extraction où chaque item extrait passe successivement par des filtres de nettoyage, de validation, de déduplication et d'enregistrement.

---

### 4.3 Anatomie des Item Pipelines

Un **Item Pipeline** est une classe Python dédiée à une responsabilité unique. Dans le fichier `settings.py`, le dictionnaire `ITEM_PIPELINES` associe chaque classe à un entier compris généralement entre `0` et `1000`, qui fixe son ordre d'exécution croissant :

```python
ITEM_PIPELINES = {
    "books_pipeline.pipelines.CleaningPipeline": 100,
    "books_pipeline.pipelines.ValidationAndDedupPipeline": 200,
    "books_pipeline.pipelines.SQLiteStoragePipeline": 300,
}
```

Chaque pipeline s'appuie sur quatre méthodes de cycle de vie standards :

1. **`from_crawler(cls, crawler)`** : méthode de classe optionnelle permettant de lire les paramètres de configuration (`settings.py`) ou d'accéder aux statistiques du crawl.
2. **`open_spider(self, spider)`** : exécutée une seule fois au démarrage du spider (ouverture de la connexion SQLite, création des tables, initialisation des compteurs).
3. **`process_item(self, item, spider)`** : exécutée pour chaque item extrait. Elle retourne soit l'item enrichi pour le passer au pipeline suivant, soit lève l'exception `scrapy.exceptions.DropItem("raison")` pour interrompre immédiatement son traitement et le comptabiliser comme rejeté.
4. **`close_spider(self, spider)`** : exécutée à la fin du crawl pour fermer proprement les connexions et enregistrer le bilan d'audit dans `scraping_logs`.

---

### 4.4 Export natif, scraping responsable et planification

Avant même d'écrire un pipeline de stockage sur mesure, Scrapy intègre un système d'export natif appelé **`FEEDS`**. Une simple déclaration dans `settings.py` génère automatiquement des exports CSV, JSON ou JSON Lines en UTF-8 à la volée :

```python
FEEDS = {
    "outputs/books.csv": {"format": "csv", "overwrite": True},
    "outputs/books.json": {"format": "json", "overwrite": True},
}
FEED_EXPORT_ENCODING = "utf-8"
```

L'automatisation impose en parallèle un strict respect des règles éthiques et techniques vues dans le cours `2INF2124` [1] :

- **Respect de `robots.txt`** : `ROBOTSTXT_OBEY = True` contraint Scrapy à lire et respecter automatiquement les directives `Disallow` et `Crawl-delay` du site cible.
- **Identification transparente** : `USER_AGENT` renseigne explicitement le nom du bot et un contact académique ou technique.
- **Régulation de charge** : `DOWNLOAD_DELAY` et l'extension `AUTOTHROTTLE_ENABLED = True` ajustent dynamiquement la cadence des requêtes en fonction du temps de réponse du serveur cible afin d'éviter toute saturation (erreurs `429` ou `503`).
- **Cache de développement** : `HTTPCACHE_ENABLED = True` évite de re-télécharger les mêmes pages lors de la mise au point des sélecteurs.

Une fois stabilisé, le pipeline peut être planifié périodiquement via **`cron`** sous Linux (exécution quotidienne ou hebdomadaire), déployé sur un serveur **`Scrapyd`** exposant une API HTTP de lancement, ou déclenché par un workflow **GitHub Actions** ou un orchestrateur de données (Prefect, Airflow), avec suivi via `StatsCollector` et la table `scraping_logs`.

---

## 5. Étude de cas : `books.toscrape.com` et suivi des prix au Togo

### 5.1 Architecture et exécution du mini-projet Scrapy

Pour illustrer concrètement les notions présentées, nous avons conçu un mini-projet complet dans `expose/projet/` (`books_pipeline`). Il inclut un véritable spider Scrapy (`BooksSpider`) ciblant le site pédagogique `https://books.toscrape.com/`, ainsi qu'un mode hors-ligne (`demo_offline.py`) exécutant exactement les trois mêmes classes de pipeline sur un échantillon HTML fidèle (`fixtures/books_sample.html`) afin de garantir une démonstration reproductible sans dépendance réseau.

Le traitement est découpé en trois étages découplés :

1. **`CleaningPipeline` (priorité `100`)** : normalise le texte (`clean_text`), extrait le montant et la devise (`parse_price`), convertit l'évaluation littérale en entier (`parse_rating`), extrait le stock numérique (`parse_stock`), calcule l'empreinte `content_hash` (SHA-256 tronqué sur 16 caractères hexadécimaux) et ajoute l'horodatage UTC `scraped_at`.
2. **`ValidationAndDedupPipeline` (priorité `200`)** : vérifie la présence d'un titre non vide, d'un prix strictement positif et d'une URL source ; rejette tout doublon déjà présent dans `seen_hashes` via `DropItem`.
3. **`SQLiteStoragePipeline` (priorité `300`)** : enregistre chaque livre validé par requête `INSERT ... ON CONFLICT(content_hash) DO UPDATE` dans la table `books` et consigne le bilan d'exécution dans `scraping_logs`.

Lors de l'exécution sur notre échantillon de **7 fiches brutes**, le pipeline obtient le résultat vérifié suivant :

- **4 livres conservés, nettoyés et enregistrés** dans `outputs/books_clean.csv`, `outputs/books_clean.json`, `outputs/books_clean.jsonl` et `outputs/books.db` :
  - *A Light in the Attic* : `"Â£51.77"` -> `51.77` (`GBP`), note `"Three"` -> `3`, stock `"In stock (22 available)"` -> `22`.
  - *Tipping the Velvet* : `"£53.74"` -> `53.74` (`GBP`), note `"One"` -> `1`, stock `20`.
  - *Soumission* : `"£50.10"` -> `50.10` (`GBP`), note `"One"` -> `1`, stock `18`.
  - *Sharp Objects* : `"  £47.82 "` -> `47.82` (`GBP`), note `"Four"` -> `4`, stock `14`.
- **3 fiches rejetées proprement via `DropItem`** sans interrompre le pipeline :
  - *A Light in the Attic* (doublon) : rejeté car l'empreinte `content_hash` a déjà été traitée.
  - *Livre Prix Invalide* : prix brut `"N/A"` -> rejeté pour prix absent ou non numérique.
  - Fiche sans titre (`""`) : rejetée pour titre vide après normalisation.

La table d'audit `scraping_logs` enregistre automatiquement cette session (`items_extracted = 7`, `items_saved = 4`, `items_dropped = 3`, `status = "completed"`).

---

### 5.2 Mise en perspective locale : suivi de prix en FCFA à Lomé

Le même modèle de pipeline s'applique directement à un cas d'usage local : le suivi automatisé des prix de matériel informatique ou de produits de consommation sur des plateformes marchandes opérant à Lomé (en `FCFA` / `XOF`).

Contrairement aux sites anglo-saxons où le séparateur décimal est le point (`.`), les annonces locales présentent une forte variabilité typographique : `"15 000 F CFA"`, `"15.000 FCFA"`, `"450 000 F"`, ou `"Prix sur demande"`. Le module `cleaning.py` intègre la fonction dédiée `normalize_togo_price_record`, qui distingue les séparateurs de milliers (espaces ou points suivis de groupes de trois chiffres) des montants invalides, homogénéise la devise sur le code ISO `XOF`, et rattache chaque relevé à son point de vente et à sa date ISO 8601. En associant cet historique dans SQLite ou PostgreSQL, on peut tracer l'évolution réelle des prix dans le temps.

Sur le plan juridique et éthique, cette automatisation locale impose de respecter les trois principes issus des jurisprudences étudiées en cours (*LinkedIn vs HiQ*, *Ryanair vs PR Aviation*, *eBay vs Bidder's Edge*) [1] : limiter la collecte aux pages publiques autorisées par `robots.txt`, vérifier les conditions générales d'utilisation (CGU) des plateformes locales, et programmer les passages à fréquence raisonnable (par exemple la nuit avec un `DOWNLOAD_DELAY` élevé) afin de ne jamais dégrader la bande passante de commerçants disposant parfois d'hébergements modestes.

---

## 6. Synthèse comparative et guide de décision

### 6.1 `requests + BeautifulSoup` face à `Scrapy`

Le **Tableau 3** situe les deux approches techniques abordées dans l'UE `2INF2124`.

| Critère | `requests` + `BeautifulSoup` | `Scrapy` |
| :--- | :--- | :--- |
| **Nature de l'outil** | Bibliothèque HTTP + parseur HTML | Framework complet de crawling et d'extraction |
| **Modèle d'exécution** | Séquentiel (synchrone par défaut) | Asynchrone (Twisted), haute concurrence |
| **Architecture de nettoyage** | Fonctions appelées manuellement dans la boucle | *Item Pipelines* modulaires et ordonnés |
| **Gestion de `robots.txt` et délais** | À coder manuellement (`robotparser`, `sleep`) | Intégrée (`ROBOTSTXT_OBEY`, `AutoThrottle`) |
| **Export CSV / JSON / JSONL** | À écrire via `csv`, `json` ou `pandas` | Natif via `FEEDS` (+ pipelines SQL/NoSQL) |
| **Courbe d'apprentissage** | Très faible (idéal pour 1 à quelques pages) | Moyenne (structure projet, paramètres, Twisted) |
| **Sites dynamiques JavaScript** | Nécessite Selenium ou Playwright | Nécessite intégration Playwright (`scrapy-playwright`) |

*Tableau 3 : Comparaison entre une pile `requests + BeautifulSoup` et le framework `Scrapy`.*

---

### 6.2 Guide de choix rapide

Le **Tableau 4** synthétise les choix d'outils et de stockage recommandés selon le contexte du projet.

| Contexte du projet | Outil recommandé | Stockage cible | Justification |
| :--- | :--- | :--- | :--- |
| Collecte ponctuelle de 1 à 20 pages statiques | `requests` + `BeautifulSoup` | CSV (UTF-8) ou JSON | Mise en place immédiate sans structure lourde |
| Crawl multi-pages récurrent (> 100 pages) | `Scrapy` + *Item Pipelines* | SQLite ou PostgreSQL | Asynchronisme, reprise sur erreur, `UNIQUE` natif |
| Collecte massive de données imbriquées / logs | `Scrapy` (`FEEDS`) | JSON Lines (`.jsonl`) ou MongoDB | Écriture en flux `O(1)` sans surcharge mémoire |
| Veille de prix périodique (cas e-commerce / Togo) | `Scrapy` + `cron` / `Scrapyd` | SQLite / PostgreSQL (`books` + `logs`) | Historisation temporelle et traçabilité d'audit |

*Tableau 4 : Guide de décision entre outils d'extraction et formats d'enregistrement.*

---

## 7. Conclusion

L'extraction HTML n'est que la première marche d'un projet de collecte web : sans nettoyage déterministe, sans validation de schéma et sans stockage adapté, les données collectées restent fragiles et inexploitables à long terme. Séparer clairement le format de sortie selon l'usage (CSV pour l'analyse tabulaire, JSON Lines pour l'écriture en flux de données imbriquées, SQLite ou PostgreSQL pour l'historisation dédupliquée) évite les conversions coûteuses en aval.

En structurant le traitement sous forme d'**Item Pipelines** ordonnés avec **Scrapy** — nettoyage, validation et rejet contrôlé via `DropItem`, déduplication par empreinte et stockage transactionnel doublé d'une table d'audit — on passe d'un script fragile à une véritable chaîne d'ingénierie de données reproductible, rapide et respectueuse des serveurs cibles.

---

## 8. Références bibliographiques

1. **Amana, M.** (2025). *Introduction au Web Scraping (`2INF2124`), Support de cours (Master 1)*. INSEED / ASCENCIA KEYCE, Campus de Lomé.
2. **Scrapy Documentation** (2025). *Item Pipeline, Feed Exports, AutoThrottle and Architecture Overview (Scrapy 2.11+)*. Scrapinghub / Zyte. Disponible sur : `https://docs.scrapy.org/`
3. **Mitchell, R.** (2018). *Web Scraping with Python: Collecting More Data from the Modern Web* (2e éd.). O'Reilly Media.
4. **McKinney, W.** (2022). *Python for Data Analysis: Data Wrangling with pandas, NumPy, and Jupyter* (3e éd.). O'Reilly Media.
5. **Shafranovich, Y.** (2005). *Common Format and MIME Type for Comma-Separated Values (CSV) Files — RFC 4180*. IETF.
6. **Bray, T.** (2017). *The JavaScript Object Notation (JSON) Data Interchange Format — RFC 8259*. IETF.
