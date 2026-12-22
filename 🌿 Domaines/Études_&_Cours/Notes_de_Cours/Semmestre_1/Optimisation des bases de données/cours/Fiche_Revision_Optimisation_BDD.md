---
type: fiche-revision
created: 2026-12-09
matiere: "Optimisation des Bases de Données"
chapitre: "Synthèse Complète — Syllabus M1COM0201 & Cours Ch. 01 à 04"
enseignant: "M. N’SOUGAN FOLLY WOEDE"
tags:
  - etudes
  - fiche-revision
  - optimisation-bdd
  - sgbd
  - sql
  - indexation
  - normalisation
  - transactions
  - active-recall
parent: "[[MOC_Etudes_&_Cours]]"
---

# 🧠 Fiche de Révision — Optimisation des Bases de Données (M1COM0201)

> ↖ [[MOC_Etudes_&_Cours|Études & Cours]] • ⌨️ [[Fiche_Commandes_Optimisation_BDD|Fiche Commandes SQL & Tuning]]

> [!info] Cadrage du Syllabus (`M1COM0201`)
> - **Niveau :** Master 1 (M1) – IT • **Semestre :** 1 • **Durée :** 28 heures (CM + TP + TD) • **Crédits :** 3
> - **Prérequis :** SQL & modélisation relationnelle, bases d'un SGBD (MySQL, PostgreSQL, etc.), notions d'OS et de réseau.
> - **Évaluation :** Contrôle continu (TD ou TP) : **50 %** • Examen final : **50 %**.
> - **Enseignant :** M. N’SOUGAN FOLLY WOEDE *(CDP – TOGO / 2026–2027 ; Syllabus : Franck ASSOU)*.
> - **Couverture du support PDF 2026 :** **Modules 1 à 4** détaillés dans le cours PDF (Ch. 01 à 04, 39 pages) ; **Modules 5 à 8** posés en repères de programme d'après le syllabus.

---

L'objectif de ce cours est de filer les connaissances nécessaires pour optimiser les perfs d'une BD
## ⚙️ 1. Introduction à l'Optimisation des Bases de Données (Syllabus §1 / Ch. 01)

### Définition, techniques et enjeux
l'optimisation d'un SGBD consite à améliorer les performances d'un SGBD (stockage, accès et récupération des données) tout en minimisant l'utilisation des ressources (CPU, RAM, stockage).

**Les 6 techniques principales :**
Optimiser une BD reviens à faire:
  1. **Optimisation des requêtes :** analyser à savoir observé la rapidité des requêtes, et comparer afin de modifié, réécrire les requêtes SQL (en priorité les plus fréquentes).
  2. **Gestion des index :** créer, affiner et supprimer les index (elles sont souvent utilisées pour faire les recherches dans les tables) pour éviter les parcours complets de table. Dans une BD, les tables et les indexes sont les éléments qui servent à stocker les données. Gérer les index's rentre dans la base de données car trop d'index accélère la recherche, mais ralenti la BD.
  3. **Défragmentation :** réorganiser physiquement les données et les index sur le disque dur pour qu'ils soient rangés côte à côte (de façon contiguë). Cela élimine les espaces vides créés par les suppressions et permet au moteur de base de données de lire les pages beaucoup plus vite. On effectue cette opération à l'aide de commandes SQL spécifiques (comme `OPTIMIZE TABLE` ou `REINDEX`).
  4. **Allocation de ressources :** augmenter la mémoire disponible ou la puissance CPU. Il est claire que une machine physique plus puissante augmente d'avantage la performance que sur une machine moins généreuse en terme de performance.
  5. **Structuration / groupement des données :** stocker dans les mêmes blocs/pages mémoire des lignes de tables différentes partageant une même clé afin d'accélérer les jointures. Je peux avoir une table commande et cliente, pour accélérer les performances je peux les mettre dans les même fichiers afin d'augmenter les performances.
  6. **Distribution des données :** **réplication** (les données sont copié sur plusieurs serveurs pour répartir les lectures) et **fragmentation** horizontale ou verticale (découpage en sous-bases pour distribuer les requêtes).

 **Pourquoi optimiser une base de données ? Les 3 enjeux majeurs :** 
 1. **amélioration des performances** (réactivité des application, nettoyage des données inutiles, baisse de latence réseau), 
 2. **réduction des coûts** (matériel moindre, moins de données échangées), l'optimisation des requêtes permet d'avoir de bonne performance même sur une machine avec des ressource matériel modeste, ce qui peut faire économiser de l'argent à une entreprise,
 3. **fiabilité et aide à la décision**, les données doivent être disponible en temps réel. 

### Les 5 catégories d'élément de facteurs influençant la performance
Bien optimisé améliore ou diminue les performances :

| Catégorie          | Leviers et points de vigilance                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :----------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Matériel**       | **CPU** (nécessaire pour un traitement rapide des requêtes)<br>**RAM** (opérations en mémoire et cache, évitant un accès lent au disque)<br>**Stockage** ( le type la vitesse des périphériques, ont un impact direct sur les entré)                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Réseau**         | **Latence** ( le réseau impacte le temps de transmission des données entre application $\leftrightarrow$ serveur), <br>**Débit** (la quantité transférable par unité de temps), <br>**Perte de paquets** et gigue                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Schéma interne** | **Conception** logique/physique et normalisation, sont importante pour la performance<br>**Indexation** (attention : index mal utilisés ou sur colonnes à *faible cardinalité* dégradent les perfs, c'est à dire une colonne qui ne contient que des informations booléenne ou des informations comme le sexe qui est juste masculin et féminin, indexé ces informations augmente la performance pour rien), <br>**Intégrité** garanti la qualité des données, mais la mauvaise application impacte aussi les performances. vérifier une donnée avant d'effectuer une requête, gratte du temps, il faut garantir que les données sont intègres avant de les modifiers. |
| **Requêtes**       | **Qualité** d'écriture (requêtes mal écrites sont des cause fréquente de lenteur), rechercher des données inutiles par exemple avec un "==🟢Selec All==" au lieu d'une colonne. les exemples sont nombreux.<br>**Complexité** (consommation élevée de ressources)                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Configuration**  | **Paramètres serveur** adaptés à la charge et au matériel, <br>**Mise en cache** une optimisation peut augmenter la vitesse,<br>**Maintenance** régulière (ex. reconstruction d'index contre la fragmentation)                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
Le compactage d'une BD, n'est pas une bonne chose. Augmenter et réduire la taille d'un fichier alors que il faut en même temps effectuer des requêtes vers la BD est inutile. 
### Comparatif des SGBD du cours

| SGBD           | Modèle économique & Licence                                                                                                  | Caractéristiques & fonctionnalités clés                                                                                                                                                                                                                                         | Limites relevées                                                                                                                                                                                                                                                                                                                                                                      |
| :------------- | :--------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **MySQL**      | SGBDR (GPL communautaire / commerciale, Oracle), avant il était libre mais maintenant racheter par oracle est devenu payant. | il fonctionne en une Architecture client-serveur ; <br><br>Aussi supporte plusieurs moteurs `InnoDB`, `MyISAM`, `Memory`, `CSV` ; ACID via InnoDB ; index primaires, secondaires, `FULLTEXT` ; réplication maître-esclave & cluster<br><br>Transaction ACID,<br>Indexation,<br> | souvent utilisé par les entreprises, le web<br><br>Pour optimiser des requêtes très lourdes MySQL est un peu limité, il est déconseillé de commencé avec MySQL puis migré par la suite vers un autre SGBD.<br><br>Moins performant sur bases très massives que PostgreSQL/Oracle ; fonctions avancées limitées en version communautaire ; requêtes très lourdes complexes à optimiser |
| **PostgreSQL** | SGBDRO (Open source et robuste, il fait du relationnel et de l'objet,)                                                       | Conformité `SQL:2011` ; ACID complet ; extensible (types personnalisés, `JSON`, `XML`, triggers, fonctions) ; index `B-Tree`, `Hash`, `GIN` ; partitionnement horizontal & vertical ; Streaming & Logical replication ; auth `MD5` / `SCRAM-SHA-256`                            | Consommation mémoire et disque potentiellement plus élevée ; ne remplace pas toutes les capacités d'un NoSQL natif malgré le support JSON                                                                                                                                                                                                                                             |
| **MongoDB**    | NoSQL orienté documents (`JSON` / `BSON`)                                                                                    | *Schema-less* ; scalabilité horizontale native via **sharding** ; haute disponibilité via **replica sets** ; index simples, composés, géospatiaux, textuels ; *Aggregation Framework*                                                                                           | Transactions ACID multi-documents absentes avant `4.x` ; moins adapté aux modèles relationnels fortement normalisés ; design attentif requis pour RAM/perfs                                                                                                                                                                                                                           |

> [!note] Autres SGBD du syllabus
> Le syllabus mentionne également **SQL Server** (abordé au Ch. 02 pour le paramétrage mémoire) et **Oracle**.

---

## 🏗️ 2. Architecture Interne des SGBD (Syllabus §2 / Ch. 02)

### I - Architecture logique (3 niveaux) & physique (3 composants)

**Architecture logique :**
  **Niveau externe :** c'est la partie que nous voyons au quotidien, compte tenu des besoins désiré. Ici nous parlons d'avantage de Vue. Vision d'une application via des *vues* et *procédures stockées* ; assure l'**indépendance logique** (un changement du schéma logique n'impose pas de modifier les applications).
  
  > [!info] Note
> En PostgreSQL, une vue (view) est une table virtuelle définie par une requête SELECT enregistrée : elle ne stocke pas les données sur disque, mais réexécute sa requête à chaque fois que tu l'interroges.
> Ce qui fait que on peut modifier une base de donnée mais sans modifier l'interface d'une base de donnée.
> 
> **Exemple:** créer une view afin d'afficher les salaire des employés d'un département sans toucher à ceux de leurs directeurs par exemple.


  **Niveau conceptuel :** c'est le niveau centrale de notre BD. Quand nous concevons une BD, la première chose à faire c'est de décrire. structure canonique sémantique globale de l'entreprise (entités, attributs, relations, contraintes), sans détail physique.
  
  > [!info] Note
> Quand on parle de niveau conceptuel, on parle de la phase de conception avec **Merise** (les diagrammes MCD/MLD) avant même d'écrire la moindre ligne de SQL dans PostgreSQL. C'est souvent ce que comprend le client ou un non informaticien. C'est le modèle le plus proche d'un utilisateur normal que conceptuel.


  **Niveau interne :** organisation réelle sur disque et en mémoire (fichiers, longueur/champs des articles, chemins d'accès par index ou chaînages).
  
> [!info] Note
> correspond à la façon dont PostgreSQL organise et stocke réellement les données sur le disque dur, de manière totalement invisible pour l'utilisateur final.
> Chaque SGBD possède son propre format interne (son moteur de stockage), ce qui rend les fichiers physiques et totalement incompatibles avec ceux d'un autre SGBD : un serveur PostgreSQL ne peut pas lire les fichiers de données d'un serveur MySQL ou Oracle.
> Il est interressant de noté, que la raison pour laquelle un SGBD a besoin de ram, c'est que avant de stocker en local, les données sont avant tout stocker dans la ram. Une petite quantitée de ram, ralenti donc les requetes et la performance d'un SGBD.

```mermaid
flowchart TD
    N1["Niveau externe (Vues utilisateurs)"] --> N2["Niveau conceptuel (Schéma logique global)"]
    N2 --> N3["Niveau interne (Stockage physique)"]
    N3 --> N4["Support physique (Disques, SSD, RAM)"]
```

**Architecture physique :**
  **Fichiers de données :** contiennent tables, index et vues, organisés en **pages** (blocs mémoire de taille fixe).
  
  **Fichiers de journal (WAL) :** garantissent la durabilité et la reprise après crash (*toute modification est d'abord écrite au journal avant d'être écrite dans les fichiers de données*). Les fichiers de journaux enregistre l'image, des modifications avant de les effectués.
  
> [!info] Note
>le principe fondamental du WAL (Write-Ahead Logging, littéralement « journalisation avant écriture »). Toutes les modifications sont écrites dans les journaux avant d'être réellement appliquées.
  
  **Fichiers de contrôle :** stockent les métadonnées critiques de SGBD (taille des fichiers, *checkpoints*, état des transactions). Ils sont utiles souvent en cas de crash.

### II - Buffer Pool & paramétrage mémoire
C'est une zone de mémoire vive (RAM) tampon entre disque et CPU contenant des pages de données, d'index et des **dirty pages** (modifiées, non encore écrites sur disque). Sa gestion est importante pour la performance. Il stocke temporairement les données afin d'éviter les va et vient entre le SSD et le SGBD.

**Mécanique :**
  **Cache hit :** page déjà présente en RAM $\implies$ accès instantané.
  **Cache miss :** page absente $\implies$ lecture disque vers un emplacement (*frame*) libre.
  
  > • Lorsqu'une application a besoin de données, le système vérifie d'abord si la page est déjà dans le buffer pool. 
  > • Si c'est le cas, l'application accède à la donnée en mémoire, ce qui est beaucoup plus rapide : c’est le cache hit (accès instantané) 
  > • Si la page n'est pas dans le buffer pool, le système la charge depuis le disque dans un emplacement de mémoire libre : c’est le cache miss (accès disque). 
  > • Les pages modifiées (dirty pages) sont écrites sur le disque lorsque l'espace est nécessaire ou avant d'être remplacées, assurant la cohérence des données

  Éviction gérée par l'algorithme **LRU** (*Least Recently Used*) ou ses variantes ; écriture des *dirty pages* sur disque avant remplacement ou lors des *checkpoints*.
  
  **Arbitrage taille :** 
  la gestion du bufferpool est un ballet qui peut devenir violent et délicat à la foi. il faut donc un équilibre assez spéciale avant de pouvoir profiter pleinement du SGBD.
  
  > [!info] Note
>   trop petit $\implies$ explosion des *cache miss* et I/O disque ; 
  trop grand $\implies$ pénalise l'OS et les autres processus.

| SGBD               | Paramètre(s)                                                 | Recommandation du cours                                                                          | Exemple                                |
| :----------------- | :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------- | :------------------------------------- |
| **MySQL (InnoDB)** | `innodb_buffer_pool_size` ( Dans le fichier`my.ini`)         | **70 à 80 %** de la RAM sur serveur dédié                                                        | Serveur 16 Go $\to$ `12G`              |
| **PostgreSQL**     | `shared_buffers`, `effective_cache_size` (`postgresql.conf`) | `shared_buffers` = **25 %** RAM ; `effective_cache_size` = **50 à 75 %** RAM *(cache OS inclus)* | Serveur 16 Go $\to$ `4GB` / `12GB`     |
| **SQL Server**     | `sp_configure 'max server memory'`                           | Réserver **4 à 6 Go** à l'OS, le reste à SQL Server                                              | Serveur 32 Go $\to$ `26000` MB (26 Go) |

### III - Transactions, propriétés ACID & niveaux d'isolation
**Transaction :** unité de travail indivisible d'ordres SQL 
(*tout ou rien*, ex. débiter A et créditer B).

**ACID :** 
	**A**tomicité (tout ou rien / rollback), 
	**C**ohérence (intégrité préservée), 
	**I**solation (pas d'interférence entre transactions concurrentes), 
	**D**urabilité (persistance après validation même en cas de panne). 

**Les 3 anomalies de concurrence :**

  **Dirty Read (lecture sale) :** lecture de données modifiées mais **non validées** par une autre transaction (risque de `ROLLBACK`).

> [!info] Note
> **Exemple (`solde = 1 000 €`) :**
> 1. **T1** modifie le solde à `500 €` (sans `COMMIT`).
> 2. **T2** lit le solde → voit `500 €`.
> 3. **T1** échoue et exécute un `ROLLBACK` → le solde revient à `1 000 €`.
>
> *À retenir :* **T2** a exploité une donnée jamais validée ; évité dès `Read Committed`.

  **Non-Repeatable Read (lecture non répétable) :** deux lectures d'une même ligne dans une transaction retournent des valeurs différentes suite à une modification concurrente validée.

> [!info] Note
> **Exemple (`solde = 1 000 €`) :**
> 1. **T1** lit le solde → obtient `1 000 €`.
> 2. **T2** met à jour le solde à `800 €` puis exécute un `COMMIT`.
> 3. **T1** relit la même ligne → obtient `800 €`.
>
> *À retenir :* une même ligne change de valeur au sein de **T1** ; évité dès `Repeatable Read`.

  **Phantom Read (lecture fantôme) :** apparition, modification ou disparition de lignes satisfaisant une condition `WHERE` entre deux lectures d'une même transaction.

> [!info] Note
> **Exemple (`WHERE montant > 100`) :**
> 1. **T1** exécute `SELECT COUNT(*) FROM commandes WHERE montant > 100` → `5` lignes.
> 2. **T2** insère une nouvelle commande de `250 €` puis exécute un `COMMIT`.
> 3. **T1** réexécute la même requête → `6` lignes.
>
> *À retenir :* une ligne « fantôme » modifie le jeu de résultats de **T1** ; éliminé en `Serializable`.

**Conclusion :** ces trois anomalies suivent une gradation de perte d'isolation (donnée non validée → ligne modifiée → ensemble de lignes modifié), maîtrisée par le niveau d'isolation SQL au prix d'un compromis entre cohérence et performance.

| Niveau d'isolation SQL | Comportement                                          | Anomalies possibles                                      |
| :--------------------- | :---------------------------------------------------- | :------------------------------------------------------- |
| **Read Uncommitted**   | Autorise la lecture de données non validées           | Dirty reads, <br>Non-repeatable reads, <br>Phantom reads |
| **Read Committed**     | Lecture uniquement des données validées               | Non-repeatable reads, <br>Phantom reads                  |
| **Repeatable Read**    | Lectures d'une même transaction stables               | Phantom reads                                            |
| **Serializable**       | Transactions totalement isolées (comme séquentielles) | **Aucune anomalie**, mais exécution plus lente           |

### Verrous & détection des Deadlocks
Pour éviter les anomalies préciser précédemment, nous utiliserons des vérous.

**Types de verrous :**
  **S-Lock (Shared Lock) :** verrou partagé autorisant plusieurs lectures simultanées tout en bloquant l'écriture.
  
  **X-Lock (Exclusive Lock) :** verrou exclusif posé pour modifier une donnée (le plus restrictif).
  
  **Intent Locks :** verrous posés au niveau supérieur (table) pour signaler l'intention ou la présence de verrous plus fins (page, ligne).
  
**Deadlock (interblocage) encore appelé verrou mortel :** attente circulaire infinie entre transactions détenant mutuellement des ressources attendues par les autres.
  **Détection :** **graphe d'attente** (nœuds = transactions, arêtes = « $T_1$ attend une ressource détenue par $T_2$ »).
  
  **Résolution :** interruption d'une transaction **victime** (celle ayant consommé le moins de ressources ou de priorité la plus faible).

> [!info] Note
Pour détecter les deadlocks, Les SGBD utilisent des graphes d’attente pour détecter les deadlocks : 
• Les nœuds = transactions 
• Les arêtes = "T1 attend une ressource détenue par T2" En ce qui concerne la résolution, quand un deadlock est détecté, le SGBD interrompt une transaction (victime) pour libérer les ressources. 

Cela peut être : 
• La transaction avec le moins de ressources utilisées 
•La transaction avec priorité la plus faible
### IV - Moteurs de stockage : InnoDB vs PostgreSQL Heap

| Critère                   | MySQL — **InnoDB**                                                 | PostgreSQL — **Heap + MVCC**                                                                                                         |
| :------------------------ | :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| **Organisation physique** | Données stockées dans un **B+Tree clusterisé** sur la clé primaire | Stockage en **heap** (non trié)                                                                                                      |
| **Indexation**            | Les index secondaires pointent vers la **clé primaire**            | Les index (`B-Tree`, etc.) pointent vers les **tuples du heap**                                                                      |
| **Concurrence & Verrous** | Verrous au niveau ligne + ACID via **WAL** (*Write Ahead Log*)     | **MVCC** (*Multi-Version Concurrency Control*) : **pas de verrou en lecture**, chaque mise à jour crée une nouvelle version du tuple |
| **Maintenance**           | Journalisation pour reprise après crash                            | **`VACUUM`** indispensable pour nettoyer les versions obsolètes (tuples morts) et éviter le **bloat**                                |

*(Le cycle d'exécution d'une requête, figurant au §2 du syllabus, est détaillé en Section 4 avec les plans d'exécution.)*

---

## 📐 3. Optimisation du Schéma de Base de Données (Syllabus §3 / Ch. 03)

### Normalisation (1FN, 2FN, 3FN) et dénormalisation

- **Dépendance fonctionnelle (DF) $X \to Y$ :** pour une valeur donnée de $X$, il correspond une valeur unique de $Y$ (*assertion d'intention sur le monde réel, jamais déduite d'une simple extension*).
  - **DF Élémentaire (DFE) :** $X \to A$ avec $A \notin X$ et aucun $X' \subset X$ tel que $X' \to A$ (règle d'inférence : transitivité).
  - **DF Directe :** $X \to A$ sans intermédiaire $Y$ tel que $X \to Y$ et $Y \to A$ (sinon **transitive**).
  - **Clé candidate :** sous-ensemble minimal $X$ déterminant tous les attributs de la relation.
- **Anomalies d'un mauvais schéma (redondance) :** modification multiple coûteuse, insertion impossible sans données factices, suppression entraînant perte d'information.

| Forme Normale | Règle formelle | Exemple de violation & correction du cours |
| :--- | :--- | :--- |
| **1FN** | Tout attribut contient une **valeur atomique** (pas d'attribut multivalué) | `PERSONNE(NOM, PROFESSION)` avec `"Ingénieur, Professeur"` $\to$ éclater en lignes atomiques ou table `(K, A)` |
| **2FN** | 1FN + aucun attribut non-clé ne dépend d'une **partie** d'une clé | `FOURNISSEUR(NOM, ADRESSE, ARTICLE, PRIX)` de clé `(NOM, ARTICLE)` où `NOM → ADRESSE` $\to$ `FOURNISSEUR(NOM, ADRESSE)` + `PRODUIT(NOM, ARTICLE, PRIX)` |
| **3FN** | 2FN + aucun attribut non-clé ne dépend d'un autre attribut non-clé (pas de **dépendance transitive**) | `VOITURE(NumVoiture, Marque, Type, Puissance, Couleur)` où `NumVoiture → Type → Marque, Puissance` $\to$ `VOITURE(NumVoiture, Type, Couleur)` + `MODELE(Type, Marque, Puissance)` |

- **Propriétés de la 3FN :** toute relation admet au moins une décomposition en 3FN qui **préserve les DF** et est **sans perte**.
- **Dénormalisation :** réintroduction volontaire de redondance (dupliquer des colonnes, fusionner des tables, stocker des pré-agrégats, moins décomposer) pour supprimer des jointures et accélérer les lectures.
  - *Pour :* lectures plus rapides, charge SGBD réduite, requêtes simplifiées, adapté au distribué/NoSQL.
  - *Contre :* risque d'incohérence, surcoût espace disque, logique de synchronisation reportée dans le code applicatif.

### Gestion des index

> [!important] Compromis fondamental
> Un index accélère les lectures et tris en maintenant une structure dédiée avec pointeurs vers les lignes, mais **ralentit les `INSERT`, `UPDATE` et `DELETE`** qui doivent aussi mettre à jour l'index.

| Type d'index | Principe interne | Usages optimisés | Limites / Pièges | Syntaxe PostgreSQL |
| :--- | :--- | :--- | :--- | :--- |
| **B-Tree** | Arbre équilibré (feuilles à même profondeur, recherche $\mathcal{O}(\log n)$) | `=`, `<, <=, >, >=`, `BETWEEN`, `LIKE 'abc%'`, `ORDER BY` | Inadapté au full-text, JSON/tableaux, et **`LIKE '%mot%'`** (`%` initial désactive l'index) | Défaut (`CREATE INDEX ... ON t(col);`) |
| **Hash** | Fonction de hachage vers un *bucket* | Égalité exacte (`=`) sur colonnes sélectives non ordonnées (email, code) | Aucun ordre (inutile pour `<, >, BETWEEN, ORDER BY`) ; collisions possibles ; support SGBD variable | `USING hash (col)` |
| **Full-Text** | Analyse linguistique (`tsvector` + `tsquery`, tokens, stemmatisation, stop-words, pertinence) | Recherche textuelle avancée dans de grands corpus | Pas de recherche exacte ; dictionnaire requis ; écritures lentes sur très gros textes | `USING gin (col)` *(ou GiST)* |

### Contraintes PK / FK et impacts sur les performances

- **Clé primaire (PK) :** identifiant unique et `NOT NULL` créant automatiquement un index unique ; améliore lectures, jointures et estimation de cardinalité.
  - *Bonnes pratiques :* courte, stable, **séquentielle** ; éviter les **UUID aléatoires** (fragmentation des pages d'index et hausse des I/O) et éviter les `UPDATE` sur PK (coût index + cascades FK).
- **Clé étrangère (FK) :** garantit l'intégrité référentielle et aide l'optimiseur (élimination de jointures inutiles, cardinalité).
  - **Règle d'or :** **toute clé étrangère doit être indexée**, sinon la table enfant subit un scan complet et des verrous longs.
  - Attention à `ON DELETE CASCADE` / `ON UPDATE CASCADE` : risques de suppressions massives involontaires, transactions longues et deadlocks.

### Partitionnement des tables

- **Principe :** découper une table logique volumineuse (*table virtuelle sans stockage propre* en PostgreSQL) en tables physiques plus petites (**partitions**) selon une clé (date, id...).
- **Avantages :** performances ciblées si les accès portent sur une partition, réduction du volume scanné (parcours séquentiel local efficace), maintenance rapide (`DROP TABLE` ou `ALTER TABLE ... DETACH PARTITION` plutôt que `DELETE` massif).
- **Inconvénients :** complexité d'administration, risque de **partitions chaudes** (déséquilibre) ou de chute de perfs sur requêtes multi-partitions, contraintes SGBD pour les index.

```sql
CREATE TABLE commandes (
    id serial,
    dateCmde date NOT NULL,
    montant numeric
) PARTITION BY RANGE (dateCmde);

CREATE TABLE commandes2024 PARTITION OF commandes
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
CREATE TABLE commandes2025 PARTITION OF commandes
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE INDEX commande_dateCmde ON commandes (dateCmde);
```

---

## 🚀 4. Optimisation des Requêtes SQL (Syllabus §4 / Ch. 04)

### Cycle de traitement d'une requête & plan d'exécution

```mermaid
flowchart LR
    P["1. Analyse (Parsing) : syntaxe + sémantique / droits"] --> R["2. Réécriture (Rewriting) : optimisation logique"]
    R --> O["3. Optimisation physique : coût des plans, accès, jointures"]
    O --> E["4. Exécution : lecture de bas en haut, nœud par nœud"]
```

- **Exemples du cours :**
  - *Parsing :* `SELECT * FOR Emp WHERE salaire > 1500000` $\to$ erreur syntaxique (`FOR` au lieu de `FROM`) et sémantique (`salaire` au lieu de `SAL`).
  - *Rewriting :* `sal > 450000 AND sal > 500000` simplifié en `sal > 500000` ; transformation de sous-requêtes en jointures.
- **`EXPLAIN` vs `EXPLAIN ANALYSE` :**
  - `EXPLAIN` : affiche le plan **estimé** sans exécuter la requête.
  - `EXPLAIN ANALYSE` *(PostgreSQL : `EXPLAIN ANALYZE` / `ANALYSE`)* : **exécute réellement** la requête et ajoute les temps et cardinalités réels (`actual time=... rows=... loops=...`).
- **Composants lus dans un plan :** `cost=startup..total` (valeurs relatives, pas du temps réel), `rows` (lignes estimées), `width` (largeur moyenne d'une ligne en octets), temps réel d'exécution.

### Méthodes d'accès aux données

| Méthode | PostgreSQL / MySQL | Principe & cas d'efficacité |
| :--- | :--- | :--- |
| **Scan séquentiel** | `Seq Scan` / `type: ALL` | Parcourt toutes les lignes ; acceptable sur petites tables, coûteux sur grandes tables |
| **Index Scan** | `Index Scan` / `ref \| range` | Utilise l'index pour localiser directement les lignes ; idéal pour sélections ciblées |
| **Index Only Scan** | `Index Only Scan` | Toutes les colonnes demandées sont dans l'index ; ultraperformant |
| **Bitmap Scan** | `Bitmap Index Scan` + `Bitmap Heap Scan` | Construit une bitmap des positions puis lit les blocs ; bon compromis quand plusieurs lignes correspondent |

### Optimisation des jointures & sous-requêtes

- **Ordre logique d'exécution SQL** *(distinct de l'ordre d'écriture)* :
  `FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`
- **Impact critique sur `LEFT OUTER JOIN` :** une condition dans `ON` s'applique **avant** la jointure (préserve les lignes non appariées de gauche), alors qu'une condition dans `WHERE` s'applique **après** la jointure (peut annuler l'effet du `LEFT JOIN`).

| Algorithme de jointure | Principe | Avantages | Inconvénients |
| :--- | :--- | :--- | :--- |
| **Nested Loop Join** | Pour chaque ligne externe, parcourt la table interne | Très efficace si **index** sur table interne ; faible mémoire | Coût explosif sans index |
| **Hash Join** | Construit une table de hachage en mémoire | Très performant sur grandes tables ; indépendant des index | Limité aux **équi-jointures** (`=`) ; forte conso RAM |
| **Merge Join** | Parcours séquentiel synchronisé de deux ensembles triés | Stable et prévisible ; très efficace si données déjà triées | Coût du tri préalable si non trié |

- **Cas pratique PostgreSQL (`db_commandes`) :** analyser `SELECT c.nom, SUM(o.montant) FROM clients c JOIN commandes o ON o.client_id = c.id GROUP BY c.nom;` avec `EXPLAIN ANALYSE` avant puis après création d'un index sur la FK `commandes(client_id)` (observer le changement de méthode d'accès, d'algorithme de jointure et de temps total).
- **Sous-requêtes corrélées vs `JOIN` :** éviter les sous-requêtes corrélées réévaluées pour chaque ligne ; pré-agréger dans une table dérivée jointe. De plus, **privilégier `EXISTS` à `IN`** pour les tests d'existence.

```sql
-- À éviter (sous-requête corrélée)
SELECT * FROM employe e
WHERE salaire > (SELECT AVG(salaire) FROM employe WHERE service_id = e.service_id);

-- Réécriture optimisée (jointure sur agrégat)
SELECT e.*
FROM employe e
JOIN (
    SELECT service_id, AVG(salaire) AS avg_sal
    FROM employe
    GROUP BY service_id
) s ON e.service_id = s.service_id
WHERE e.salaire > s.avg_sal;
```

---

## 🧭 5. Suite du Programme du Syllabus (Modules §5 à §8)

> [!note] Périmètre hors polycopié Ch. 01–04
> Les modules 5 à 8 ci-dessous proviennent du **Syllabus officiel (`M1COM0201`)** et complètent les chapitres 1 à 4 du support PDF 2026 pour la préparation de l'examen et du projet :
> - **§5. Optimisation côté serveur :** tuning mémoire, cache, threads, logs ; gestion de la concurrence et des transactions ; stratégies de réplication, partitionnement et haute disponibilité ; sauvegarde, restauration et maintenance préventive.
> - **§6. Monitoring et diagnostic de performance :** outils (*MySQL Workbench Performance Reports*, *pgAdmin*, *Prometheus*, *Grafana*) ; collecte et analyse de métriques (temps de réponse, I/O, CPU, RAM, requêtes lentes) ; tableau de bord de performance.
> - **§7. Optimisation des bases NoSQL :** principes de performance **MongoDB** (indexation, sharding) et **Redis** (optimisation mémoire et cache).
> - **§8. Cas pratiques et projet :** optimisation d'une application e-commerce et d'un système analytique ; projet de groupe d'audit et tuning complet sur un SGBD libre.

---

## ⚠️ 6. Pièges Classiques d'Examen

> [!warning] Les 8 erreurs à éviter absolument
> 1. **Filtre `WHERE` sur un `LEFT JOIN` :** filtrer la table de droite dans `WHERE` (après jointure) élimine les `NULL` et transforme de fait la jointure externe en `INNER JOIN` ; placer la condition de filtrage de la table droite dans le `ON`.
> 2. **Mauvais usage des index :** `LIKE '%mot%'` désactive l'index B-Tree (préférer `LIKE 'mot%'` ou Full-Text `GIN`) ; un index `Hash` ne sert ni pour `<, >, BETWEEN` ni pour `ORDER BY`.
> 3. **Confusion `EXPLAIN` vs `EXPLAIN ANALYSE` :** `EXPLAIN ANALYSE` **exécute réellement** la requête (prudence absolue sur `UPDATE` ou `DELETE` sans `BEGIN ... ROLLBACK`).
> 4. **Clé étrangère non indexée :** provoque un `Seq Scan` sur la table enfant lors des jointures/suppressions parentes et rallonge les verrous.
> 5. **PK en UUID aléatoire ou modifiable :** fragmente l'index B-Tree (I/O disque en hausse) et rend tout `UPDATE` sur la PK très coûteux à cause des cascades sur les FK.
> 6. **Sous-requête corrélée et `IN` :** réexécute l'agrégat pour chaque ligne ; réécrire en `JOIN` agrégé et préférer `EXISTS` à `IN`.
> 7. **Oublier `VACUUM` sur PostgreSQL :** à cause du MVCC, les mises à jour/suppressions accumulent des tuples morts (*bloat*) qui dégradent les scans.
> 8. **Niveaux d'isolation mal mémorisés :** `Read Committed` empêche le *Dirty Read* mais pas le *Non-Repeatable Read* ni le *Phantom Read* ; dans le standard SQL, seul `Serializable` bloque toutes les anomalies.

---

## 🧠 7. Active Recall

- [ ] **Q1 : Quelles sont les 5 grandes catégories de facteurs influençant la performance d'une base de données ?**
  - *Réponse flash :* Matériel (CPU, RAM, stockage), Réseau (latence, débit, perte de paquets), Schéma interne (modélisation, indexation, intégrité), Requêtes (qualité et complexité) et Configuration (paramètres SGBD, cache, maintenance).
- [ ] **Q2 : Quelle différence entre `cache hit` et `cache miss` dans le Buffer Pool, et quel sizing recommande le cours pour MySQL InnoDB vs PostgreSQL ?**
  - *Réponse flash :* `Cache hit` = page déjà en RAM (accès instantané) ; `cache miss` = lecture disque vers un frame libre. MySQL InnoDB : `innodb_buffer_pool_size` à **70–80 %** de la RAM (serveur dédié) ; PostgreSQL : `shared_buffers` à **25 %** et `effective_cache_size` à **50–75 %** de la RAM.
- [ ] **Q3 : Quelles anomalies de concurrence évite-t-on en passant de `Read Uncommitted` à `Read Committed`, puis `Repeatable Read`, puis `Serializable` ?**
  - *Réponse flash :* `Read Committed` supprime le *Dirty Read* ; `Repeatable Read` supprime en plus le *Non-Repeatable Read* ; `Serializable` supprime également le *Phantom Read* (aucune anomalie).
- [ ] **Q4 : À quoi servent les `Intent Locks` et comment le SGBD résout-il un deadlock ?**
  - *Réponse flash :* Les *Intent Locks* signalent au niveau supérieur (table) l'acquisition de verrous fins (page/ligne). Le SGBD détecte les deadlocks via un **graphe d'attente** (cycle) et interrompt une **victime** (moins de ressources consommées ou priorité la plus faible).
- [ ] **Q5 : Quelle différence majeure oppose InnoDB (MySQL) à PostgreSQL Heap sur la concurrence et la maintenance ?**
  - *Réponse flash :* InnoDB stocke en B+Tree clusterisé sur la PK avec verrous ligne et WAL ; PostgreSQL stocke en *heap* non trié avec **MVCC** (pas de verrou en lecture, nouvelles versions de tuples) nécessitant **`VACUUM`** pour éviter le *bloat*.
- [ ] **Q6 : Énoncer les règles des 1FN, 2FN et 3FN et les deux propriétés garanties d'une décomposition en 3FN.**
  - *Réponse flash :* 1FN = attributs atomiques ; 2FN = 1FN + aucune dépendance envers une partie de clé ; 3FN = 2FN + aucune dépendance transitive (entre attributs non-clés). Une décomposition 3FN **préserve les DF** et est **sans perte**.
- [ ] **Q7 : Quand préférer un index `B-Tree`, `Hash` ou `Full-Text` (`GIN`) ?**
  - *Réponse flash :* `B-Tree` pour égalité, plages (`BETWEEN`, `<, >`), préfixes (`LIKE 'a%'`) et `ORDER BY` ; `Hash` uniquement pour l'égalité exacte (`=`) sur valeurs sélectives ; `Full-Text` (`tsvector`/`tsquery` + `GIN`) pour la recherche linguistique dans de grands textes.
- [ ] **Q8 : Pourquoi privilégier une clé primaire courte, stable et séquentielle, et pourquoi indexer toute clé étrangère ?**
  - *Réponse flash :* Une PK aléatoire (UUID) ou modifiable fragmente l'index et alourdit les `INSERT`/`UPDATE` en cascade ; une FK non indexée force un scan complet de la table enfant et allonge les verrous.
- [ ] **Q9 : Quelles sont les 4 étapes du cycle de traitement d'une requête et la différence entre `EXPLAIN` et `EXPLAIN ANALYSE` ?**
  - *Réponse flash :* 1) Parsing (syntaxe/sémantique), 2) Rewriting (optimisation logique), 3) Optimization (plan physique minimal), 4) Exécution (de bas en haut). `EXPLAIN` estime sans exécuter ; `EXPLAIN ANALYSE` exécute réellement la requête.
- [ ] **Q10 : Quel est l'ordre logique d'exécution SQL, et quand l'optimiseur choisit-il `Nested Loop`, `Hash Join` ou `Merge Join` ?**
  - *Réponse flash :* `FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`. `Nested Loop` avec index interne et faible RAM ; `Hash Join` sur grandes tables en équi-jointure (sans index, gourmand en RAM) ; `Merge Join` lorsque les deux entrées sont déjà triées.
