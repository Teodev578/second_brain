---
type: fiche-revision
created: 2026-12-15
matiere: "Scrapping de Données (Web Scraping)"
chapitre: "Cours 1 — Introduction au Web Scraping (2INF2124)"
enseignant: "Dr. AMANA Man (INSEED)"
tags:
  - etudes
  - fiche-revision
  - web-scraping
  - python
  - r
  - api
  - robots-txt
  - ethique
  - active-recall
parent: "[[MOC_Etudes_&_Cours]]"
---

# 🧠 Fiche de Révision — Scrapping de Données / Web Scraping (2INF2124)

> ↖ [[MOC_Etudes_&_Cours|Études & Cours]]

> [!info] Cadrage du Cours (`2INF2124`)
> - **Niveau :** Master 1 (Informatique / Data Science) • **Durée :** 2 heures
> - **Enseignant :** Dr. AMANA Man (INSEED) • **Support :** `Web_Scraping1.html` (20 décembre 2025)
> - **Découpage :** 1. Introduction au Web Scraping (30 min) • 2. Scraping vs API (30 min) • 3. Aspects Éthiques & Légaux (40 min) • 4. Démonstration Technique avec R & Python (20 min).

---

## ⚙️ 1. Introduction au Web Scraping (30 min)

### Définition & Pipeline de Base
Le **web scraping** est une technique automatique d'extraction de contenu à partir de sites web : contrairement à la navigation humaine, un programme accède directement au code source HTML des pages pour en extraire des données structurées.

```mermaid
flowchart LR
    I["Internet (Sources HTML)"] --> R["Requête HTTP (Session)"]
    R --> P["Parsing HTML"]
    P --> E["Extraction (CSS / XPath)"]
    E --> N["Nettoyage & Structuration"]
    N --> S["Stockage (CSV / JSON / SQL)"]
    S --> A["Analyse (Visualisation, ML)"]
```

### Applications Réelles
- **E-commerce :** comparaison et surveillance des prix en temps réel.
- **Finance :** suivi des cours boursiers.
- **Recherche académique :** collecte d'articles scientifiques.
- **Journalisme de données :** constitution de jeux de données d'enquête.
- **Entraînement IA :** collecte de données textuelles.
- **Immobilier & Tourisme :** agrégation d'annonces et d'offres d'hébergement.
- **Analyse concurrentielle :** suivi des offres et catalogues concurrents.

### Équivalence Technique : R (`rvest`) vs Python (`requests` + `BeautifulSoup`)

| Étape | R (`rvest` / `readr`) | Python (`requests` / `BeautifulSoup` / `pandas` / `re`) |
| :--- | :--- | :--- |
| **Lecture de la page** | `read_html(url)` | `response = requests.get(url)` puis `BeautifulSoup(response.content, 'html.parser')` |
| **Sélection CSS** | `html_elements(".classe")` (liste) / `html_element(...)` (1er élément) | `soup.select(".classe")` (liste) / `soup.find(...)` (1er élément) |
| **Extraction texte / attribut** | `html_text()`, `html_text2()`, `html_attr("title")` | `.get_text(strip=True)` (ou `.text.strip()`), `elem['title']` |
| **Nettoyage numérique** | `parse_number()` ou `gsub("£", "", .) %>% as.numeric()` | `re.search(r'[\d,\.]+', ...)` ou `re.findall(...)` + `float(...)` |
| **Structuration** | `data.frame(...)` / `dplyr::bind_rows()` | `pd.DataFrame({...})` / `.to_csv(..., index=False)` |

### Gestion d'Erreurs Minimale (Python)
Un script robuste évite le blocage et les plantages silencieux grâce à quatre réflexes :
1. **En-têtes (`headers`) :** fournir au minimum un `User-Agent` (et `Accept-Language`, `Accept`, etc. si nécessaire).
2. **Délai d'expiration (`timeout=10`) :** éviter qu'une requête ne bloque indéfiniment.
3. **Vérification HTTP (`response.raise_for_status()`) :** lève une exception sur les codes `4xx`/`5xx` (ex. `404 Not Found`), interceptée dans un bloc `try ... except requests.exceptions.RequestException`.
4. **Temporisation aléatoire :** `sleep(random.uniform(1, 3))` entre les requêtes pour ne pas saturer le serveur cible.

---

## 🔀 2. Web Scraping vs API (30 min)

### Tableau Comparatif Détaillé

| Critère | API (*Application Programming Interface*) | Web Scraping |
| :--- | :--- | :--- |
| **Accès** | Autorisé par le propriétaire (authentification souvent requise) | Potentiellement non-autorisé (accès public) |
| **Structure** | Données structurées (`JSON` / `XML`) | HTML brut à parser (non-structuré) |
| **Stabilité** | Interface stable et contrat défini | Fragile aux changements du DOM/HTML |
| **Documentation** | Officielle disponible | *Reverse engineering* des sélecteurs |
| **Limitations** | Quotas explicites (rate limits documentés) | Limitations techniques (anti-bot, blocages) |
| **Performance** | Optimisée | Dépend de la structure et de la latence du site cible |
| **Légalité** | Cadre clair | Zone grise juridique |

### Flux de Travail Comparés & Arbre de Décision

```mermaid
flowchart LR
    Source["Source de données"] --> A1["API : Authentification"]
    A1 --> A2["Requête structurée"]
    A2 --> A3["Réponse JSON / XML"]
    A3 --> A4["Traitement direct"]
    Source --> S1["Scraping : Analyse HTML"]
    S1 --> S2["Requête HTTP"]
    S2 --> S3["Extraction HTML"]
    S3 --> S4["Nettoyage"]
    S4 --> S5["Structuration"]
```

- **Quand choisir chaque approche ?**
  - **API disponible ?** $\to$ **Oui :** toujours privilégier l'**API officielle**.
  - **Non :** évaluer le **taux d'accès requis** (faible $\to$ scraping envisageable avec précautions ; élevé $\to$ vérifier si les données sont structurées et si l'usage est légalement/contractuellement autorisé ; si non autorisé $\to$ **abandonner** et chercher une alternative).
- **Cas pratique GitHub :**
  - *Approche API :* `https://api.github.com/users/{username}` avec `Accept: application/vnd.github.v3+json` retourne directement `response.json()` (`name`, `followers`, `public_repos`).
  - *Approche Scraping :* parser `https://github.com/{username}` via `soup.find('span', {'itemprop': 'name'})` et `span.text-bold` — fragile dès que GitHub modifie ses balises ou classes CSS.

---

## ⚖️ 3. Aspects Éthiques, Cadre Légal & `robots.txt` (40 min)

### Cadre Légal International

| Texte / Réglementation | Zone | Objet et Règles Clés pour le Scraping |
| :--- | :--- | :--- |
| **RGPD** | Union Européenne | Protection des données personnelles : **Article 6** (base légale / **consentement**) et **principe de minimisation** |
| **DMCA** | États-Unis | Protection du droit d'auteur (*copyright*) et des mesures techniques de protection |
| **CCPA** | Californie (USA) | Droits des consommateurs sur leurs données et exigence de consentement |
| **Loi CADA** | France | Encadrement de l'accès aux documents administratifs et données publiques |

### Jurisprudences Majeures & Grille d'Analyse à 4 Niveaux (Contexte Togolais)
Méthode du cours : `Cas togolais → Jurisprudence étrangère → Principes généraux → Application au Togo`.

1. **LinkedIn vs HiQ (USA) — Données publiques :**
   - *Décision :* l'accès à des données réellement publiques (accessibles sans authentification) est généralement permis.
   - *Lien Togo :* collecte de données publiques sur les sites administratifs togolais (ministères, mairies).
2. **Ryanair vs PR Aviation (UE) — Conditions d'utilisation (CGU / ToS) :**
   - *Décision :* les conditions d'utilisation d'un site peuvent être contractuellement contraignantes vis-à-vis du scraper.
   - *Lien Togo :* opposabilité des CGU des sites commerciaux, banques en ligne et opérateurs (ex. Togocel, Ecobank Togo).
3. **eBay vs Bidder's Edge (USA) — Charge serveur & Concurrence :**
   - *Décision :* protection des systèmes informatiques contre les accès massifs automatisés non autorisés.
   - *Lien Togo :* encadrement de la concurrence numérique (ex. comparateur de prix ou annuaire d'entreprises) pour éviter la surcharge des serveurs tiers.

- **Les 5 principes directeurs extraits :**
  1. **Finalité de la collecte** (pourquoi collecte-t-on ?).
  2. **Nature publique ou privée** des données (accessibilité sans barrière).
  3. **Impact sur le service source** (charge serveur, dégradation).
  4. **Mesures de protection** mises en place par le site (authentification, `robots.txt`, barrières techniques).
  5. **Consentement explicite** lorsque requis.
- **Arbitrages d'application au Togo :** concilier **respect de la vie privée** vs **innovation numérique**, et **concurrence loyale** vs **protection des investissements**.

### Checklist & Code de Conduite Éthique

```mermaid
flowchart TD
    D["Démarrer un projet de collecte"] --> Q1{"robots.txt autorise ?"}
    Q1 -- Non --> STOP["ARRÊTER (Non autorisé)"]
    Q1 -- Oui --> Q2{"Conditions (ToS) autorisent ?"}
    Q2 -- Non --> STOP
    Q2 -- Oui --> Q3{"API disponible ?"}
    Q3 -- Oui --> API["Utiliser l'API officielle"]
    Q3 -- Non --> A1["Identifier le bot + Délai >= 2s + Limiter le volume"]
    A1 --> Q4{"Données personnelles ?"}
    Q4 -- Oui --> A2["Documenter + Minimiser + Anonymiser"]
    Q4 -- Non --> Q5{"Usage autorisé / éducatif ?"}
    A2 --> Q5
    Q5 -- Oui --> OK["Scraping éthique validé"]
    Q5 -- Non --> STOP
    API --> OK
```

- **Analyse des *Terms of Service* (ToS) :** vérifier quatre familles de mots-clés (`scraping/crawling`, `automated/bot/script`, `collect/extract/harvest/mine`, `commercial/sell/resell/redistribute`) ainsi que les clauses d'interdiction explicite (`unauthorized scraping`).
- **Bonnes pratiques obligatoires :**
  - Identifier clairement le bot : `User-Agent: "ResearchBot/1.0 (contact@university.edu)"` et en-tête `From`.
  - Respecter un délai de courtoisie ($\ge 2$ à $3\text{ s}$ aléatoires entre requêtes).
  - Minimiser les données collectées, anonymiser si besoin, attribuer la source et documenter la démarche.

### 📖 `robots.txt` : Le Gardien des Sites Web
Fichier texte placé à la racine d'un site (`https://domaine.com/robots.txt`) indiquant aux crawlers et scrapers quelles zones peuvent ou ne peuvent pas être explorées.

| Directive | Signification | Exemple |
| :--- | :--- | :--- |
| `User-agent: *` | Cible tous les robots (ou un robot précis comme `Googlebot`) | `User-agent: *` |
| `Disallow: /chemin/` | Interdit l'accès au chemin spécifié | `Disallow: /admin/` |
| `Allow: /chemin/` | Autorise un sous-chemin (prioritaire sur un `Disallow` parent) | `Allow: /wp-admin/admin-ajax.php` |
| `Crawl-delay: N` | Délai minimum recommandé entre deux requêtes (en secondes) | `Crawl-delay: 2` |
| `Sitemap: URL` | Indique l'emplacement du plan du site XML | `Sitemap: https://exemple.com/sitemap.xml` |

- **Typologie des robots :**
  - *Robots légitimes ("amis") :* Googlebot, Bingbot (indexation), robots des réseaux sociaux (aperçu de liens), robots de monitoring.
  - *Robots malveillants ("ennemis") :* spam, attaques/vol de données, scraping abusif copiant tout un site, concurrence déloyale massive.
- **Vérification programmatique :**
  - **R :** `robotstxt::get_robotstxts(site)` ou automatiquement via `polite::bow(...)`.
  - **Python :** `urllib.robotparser.RobotFileParser()` (`rp.set_url(...)`, `rp.read()`, `rp.can_fetch(user_agent, url)`) ou `robotexclusionrulesparser`.
- **Points clés de la FAQ Étudiants :**
  - *Contrainte légale ?* Techniquement c'est une **demande** (pas un verrou technique), mais son respect est une obligation éthique et son contournement constitue un élément à charge sur le plan légal.
  - *Absence de `robots.txt` ?* Ne signifie **jamais** autorisation totale : redoubler de prudence (délais, CGU).
  - *Si interdit par `robots.txt` ?* Chercher une API officielle ou contacter le propriétaire pour demander l'autorisation.
  - *Signaux de blocage :* codes **HTTP 429** (*Too Many Requests*) et **HTTP 403** (*Forbidden*), apparition de **CAPTCHA**, ou retour de données erronées.
  - *Exigence M1 :* toujours vérifier `robots.txt` et **documenter cette vérification** dans les rapports de projet.

---

## 💻 4. Démonstration Technique, Architecture & Pipeline (20 min)

### Scraping Responsable en R (`polite` + `rvest`)
Packages de référence en R : `rvest` (parsing HTML), `httr` (client HTTP), `polite` (respect automatique de `robots.txt` et du débit), `dplyr` (manipulation), `ggplot2` (visualisation), `RSelenium` (navigation automatisée pour pages dynamiques).

- **Pattern `polite` :**
  1. `session <- bow(url, user_agent = "...", delay = 3, force = FALSE)` : négocie les permissions via `robots.txt` et fixe le délai.
  2. `page <- scrape(session) %>% read_html()` : récupère la page en respectant la session polie.
  3. Extraction ciblée : `html_elements(".product_pod")` puis `html_element(...)` + `html_attr(...)` / `html_text2()`.
- **Boucle paginée responsable :** limiter par `max_pages`, encadrer par `tryCatch()`, s'arrêter dès que `nrow(data) == 0`, ajouter `Sys.sleep(runif(1, 1, 3))`, consolider avec `bind_rows()` et tracer les métadonnées (`source`, `date_extraction`, `pages_scrapees`, `respect_robots`).

### Architecture d'un Scraper Professionnel

```mermaid
flowchart LR
    Site["Site Web Cible"] --> Orch["Orchestrateur (Gestion des tâches)"]
    Orch --> S1["Scraper HTML"]
    Orch --> S2["Scraper API (si dispo)"]
    Orch --> S3["Scraper JS (pour SPA)"]
    S1 --> Val["Validation & Nettoyage"]
    S2 --> Val
    S3 --> Val
    Val --> Stock["Stockage (CSV, SQL, NoSQL)"]
    Stock --> Mon["Monitoring (Logs, Alertes)"]
    Stock --> Dash["Dashboard / Analyse"]
```

### Pipeline de Production en Python (`ProductionScraper`)
Architecture orientée objet structurée autour de six mécanismes :
1. **Configuration externalisée (`config.json`) :** `user_agent`, `timeout`, `proxies` chargés dans `self.config`.
2. **Session HTTP persistante :** `requests.Session()` avec en-têtes partagés.
3. **Journalisation (`logging`) :** double sortie fichier (`scraper.log`) et console.
4. **Stockage structuré (`sqlite3`) :** table métier `products` (`id`, `title`, `price`, `category`, `url`, `scraped_at`, `hash`) + table d'audit `scraping_logs` (`url`, `status_code`, `response_time`, `timestamp`, `success`).
5. **Déduplication / Intégrité (`hashlib.md5`) :** génération d'identifiant unique déterministe à partir du JSON trié (`sort_keys=True`).
6. **Résilience (`scrape_with_retry`) :** boucle bornée (`max_retries=3`) mesurant `response_time` et journalisant chaque tentative.

### Sites d'Entraînement & Références Officielles
- **Sandboxes de scraping :** `https://books.toscrape.com/`, `http://quotes.toscrape.com/`, `https://scrapingclub.com/exercise/`, `https://httpbin.org/robots.txt`.
- **Références légales & standards :** CNIL (`cnil.fr`), `robotstxt.org`, RGPD (`gdpr.eu`).

---

## ⚠️ 5. Pièges Classiques d'Examen

> [!warning] Les 7 erreurs à éviter absolument
> 1. **Croire que l'absence de `robots.txt` vaut autorisation :** l'absence du fichier impose au contraire plus de prudence et la vérification des CGU/ToS.
> 2. **Confondre statut technique et portée éthique/légale de `robots.txt` :** ce n'est pas un verrou technique empêchant la requête HTTP, mais le contourner expose à des blocages et à des risques juridiques.
> 3. **Scraper alors qu'une API officielle existe :** l'API est prioritaire (stable, documentée, structurée, légale).
> 4. **Oublier `User-Agent` transparent et temporisation (`sleep`) :** un `User-Agent` générique ou des requêtes en rafale déclenchent rapidement des erreurs `403`, `429` ou des CAPTCHAs.
> 5. **Collecter des données personnelles sans base légale :** violation du RGPD (consentement / Art. 6, principe de minimisation, anonymisation).
> 6. **Confondre les trois jurisprudences :** *LinkedIn vs HiQ* = accès aux données publiques ; *Ryanair vs PR Aviation* = force contraignante des CGU/ToS ; *eBay vs Bidder's Edge* = surcharge serveur / accès massif non autorisé.
> 7. **Supposer des sélecteurs HTML immuables :** contrairement à une API JSON, le scraping casse dès qu'une classe CSS ou la structure DOM change.

---

## 🧠 6. Active Recall & Exercice Pratique

### Quiz de Révision (incluant l'Annexe B du cours)

- [ ] **Q1 *(Annexe B)* : Citez 3 bonnes pratiques de scraping éthique.**
  - *Réponse flash :* Vérifier et respecter `robots.txt` (ainsi que les CGU/ToS), limiter la fréquence des requêtes (`sleep` de 2–3 s / `polite::bow`), et s'identifier avec un `User-Agent` transparent contenant un contact (plus minimisation/anonymisation des données).
- [ ] **Q2 *(Annexe B)* : Quelle est la différence fondamentale entre API et web scraping ?**
  - *Réponse flash :* L'API est une interface officielle, documentée et autorisée fournissant des données structurées (`JSON`/`XML`) de façon stable, tandis que le scraping extrait par *reverse engineering* des données non structurées depuis le code HTML source, de manière fragile et parfois en zone grise juridique.
- [ ] **Q3 *(Annexe B)* : Pourquoi faut-il respecter `robots.txt` ?**
  - *Réponse flash :* Bien qu'il s'agisse techniquement d'une recommandation et non d'une protection matérielle, son respect est une obligation éthique, évite de surcharger ou perturber le site cible (bannissement IP) et réduit le risque de contentieux légal.
- [ ] **Q4 *(Annexe B)* : Quelles données ne devriez-vous JAMAIS scraper ?**
  - *Réponse flash :* Les données personnelles sensibles ou protégées sans consentement/base légale (RGPD), les contenus protégés derrière authentification ou interdits explicitement par les CGU/`robots.txt`, et les contenus soumis au droit d'auteur en vue d'une exploitation commerciale non autorisée.
- [ ] **Q5 : Que signifient les codes HTTP `429` et `403` lors d'une collecte ?**
  - *Réponse flash :* `429 Too Many Requests` signale un dépassement de fréquence (rate limiting) ; `403 Forbidden` signale un accès refusé par le serveur (blocage du bot ou du `User-Agent`/IP). Tous deux imposent d'arrêter ou de ralentir.
- [ ] **Q6 : Dans `robots.txt`, quelle directive l'emporte si un sous-chemin est autorisé à l'intérieur d'un dossier interdit ?**
  - *Réponse flash :* `Allow` est prioritaire sur `Disallow` pour le sous-chemin ciblé (ex. `Disallow: /wp-admin/` puis `Allow: /wp-admin/admin-ajax.php`).
- [ ] **Q7 : Quel enseignement distinct apporte chacune des affaires *HiQ*, *Ryanair* et *eBay* ?**
  - *Réponse flash :* *HiQ* : les données réellement publiques sont en principe collectables ; *Ryanair* : les CGU/ToS peuvent être contractuellement opposables ; *eBay* : l'accès massif automatisé surchargeant les serveurs est sanctionnable.
- [ ] **Q8 : Quels sont les deux principes RGPD explicitement mis en avant dans le cours ?**
  - *Réponse flash :* L'**Article 6** (nécessité d'une base légale / consentement) et le **principe de minimisation** (ne collecter que le strict nécessaire).
- [ ] **Q9 : Quel package R garantit nativement le respect de `robots.txt` et du délai entre requêtes, et via quelles deux fonctions ?**
  - *Réponse flash :* Le package `polite`, avec `bow()` (initialisation de session et lecture de `robots.txt`) et `scrape()` (exécution polie de la requête).
- [ ] **Q10 : À quoi servent `hashlib.md5` et la table `scraping_logs` dans l'architecture `ProductionScraper` ?**
  - *Réponse flash :* `hashlib.md5` génère une empreinte unique déterministe pour identifier/dédupliquer les enregistrements ; `scraping_logs` assure la traçabilité opérationnelle (`url`, `status_code`, `response_time`, `timestamp`, `success`).

### 🛠️ Exercice Pratique du Cours (Annexe B)
- **Consigne :** Scraper les **10 premières citations** de `http://quotes.toscrape.com/` en respectant toutes les bonnes pratiques vues en cours (vérification de `/robots.txt`, `User-Agent` explicite, délai entre requêtes, gestion d'erreurs HTTP, structuration en DataFrame/CSV).
