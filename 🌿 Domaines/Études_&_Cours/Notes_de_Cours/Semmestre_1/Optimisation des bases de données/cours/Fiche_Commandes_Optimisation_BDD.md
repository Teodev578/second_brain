---
type: fiche-revision
created: 2026-12-10
matiere: "Optimisation des Bases de Données"
chapitre: "Mémento Commandes SQL, Tuning & Diagnostic (1INF2120 / M1COM0201)"
enseignant: "M. N’SOUGAN FOLLY WOEDE"
tags:
  - etudes
  - fiche-revision
  - optimisation-bdd
  - commandes-sql
  - postgresql
  - mysql
  - sql-server
  - active-recall
parent: "[[MOC_Etudes_&_Cours]]"
---

# ⌨️ Fiche Commandes — Optimisation des Bases de Données (1INF2120)

> ↖ [[MOC_Etudes_&_Cours|Études & Cours]] • 🧠 [[Fiche_Revision_Optimisation_BDD|Fiche de Révision Complète]]

> [!info] Portée du mémento
> Ce mémento regroupe les **commandes et requêtes SQL du cours** (Ch. 02 à 04 du support PDF 2026) ainsi que les **compléments pratiques de TP** signalés explicitement, pour la préparation des travaux pratiques sous PostgreSQL, MySQL et SQL Server.

---

## 💾 1. Configuration & Tuning du Buffer Pool (Ch. 02)

### Paramétrage serveur (cours)

- **MySQL (InnoDB — `my.ini`) :**
```ini
innodb_buffer_pool_size = 8G   # Serveur dédié : 70 à 80 % de la RAM (ex. 12G sur 16 Go)
```

- **PostgreSQL (`postgresql.conf`) :**
```ini
shared_buffers = 4GB           # 25 % de la RAM
effective_cache_size = 12GB    # 50 à 75 % de la RAM (inclut le cache OS)
```

- **SQL Server (T-SQL) :**
```sql
EXEC sp_configure 'max server memory', 12000; -- en MB (réserver 4 à 6 Go à l'OS ; ex. 26 Go sur 32 Go)
RECONFIGURE;
```

### Vérification rapide *(complément pratique TP)*

```sql
-- PostgreSQL
SHOW shared_buffers;
SHOW effective_cache_size;

-- MySQL
SHOW VARIABLES LIKE 'innodb_buffer_pool_size';
```

---

## 🔒 2. Transactions, Isolation & Maintenance MVCC (Ch. 02)

### Cycle transactionnel SQL (ACID) *(complément pratique TP)*

```sql
BEGIN; -- ou START TRANSACTION sous MySQL
UPDATE comptes SET solde = solde - 100 WHERE id = 1;
UPDATE comptes SET solde = solde + 100 WHERE id = 2;
COMMIT;    -- valide définitivement (durabilité WAL)
-- ROLLBACK; -- annule toute la transaction en cas d'erreur
```

### Niveaux d'isolation SQL *(complément pratique TP)*

```sql
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
```

### Nettoyage MVCC / lutte contre le bloat *(PostgreSQL — cours & TP)*

```sql
VACUUM nom_table;          -- nettoie les versions obsolètes (tuples morts) et évite le bloat
VACUUM ANALYZE nom_table;  -- nettoie + met à jour les statistiques de l'optimiseur (complément TP)
```

---

## 🗂️ 3. Gestion des Index (Ch. 03)

### Syntaxes PostgreSQL / SQL

| Type d'index | Cas d'usage | Commande | Source |
| :--- | :--- | :--- | :--- |
| **B-Tree** *(défaut)* | `=`, `<, <=, >, >=`, `BETWEEN`, `LIKE 'abc%'`, `ORDER BY` | `CREATE INDEX idx_col ON nomTable (colonne);` | Cours / SQL |
| **Hash** | Égalité exacte (`=`) uniquement, colonnes sélectives | `CREATE INDEX exemple_hash_index ON nomTable USING hash (colonne);` | Cours |
| **Full-Text (`GIN`)** | Recherche textuelle tokenisée (`tsvector` / `tsquery`) | `CREATE INDEX exemple_fulltext_index ON nomTable USING gin (colonne);` | Cours |
| **Index sur FK** | Éviter le `Seq Scan` sur la table enfant *(règle d'or)* | `CREATE INDEX idx_commandes_client_id ON commandes (client_id);` | Cours |
| **Index unique** | Unicité + recherche rapide | `CREATE UNIQUE INDEX idx_email ON clients (email);` | Complément TP |
| **Suppression / Reconstruction** | Retirer un index inutile ou défragmenter | `DROP INDEX idx_col;` / `REINDEX TABLE nomTable;` | Complément TP |

### Requête Full-Text PostgreSQL *(complément pratique TP)*

```sql
SELECT *
FROM articles
WHERE to_tsvector('french', contenu) @@ to_tsquery('french', 'livre');
```

---

## 🔑 4. Contraintes PK / FK & Partitionnement Déclaratif PostgreSQL (Ch. 03)

### Déclaration PK séquentielle & FK indexée *(complément pratique TP)*

```sql
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL
);

CREATE TABLE commandes (
    id SERIAL PRIMARY KEY,
    client_id INT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    dateCmde DATE NOT NULL,
    montant NUMERIC
);

-- Toujours indexer les clés étrangères :
CREATE INDEX idx_commandes_client_id ON commandes (client_id);
```

> [!note] Vigilance `CASCADE`
> `ON DELETE CASCADE` et `ON UPDATE CASCADE` peuvent déclencher des suppressions massives involontaires, des transactions longues et des risques de *deadlocks*.

### Partitionnement déclaratif par plage (`RANGE`) — exemple du cours (PostgreSQL)

```sql
-- 1. Table mère partitionnée (virtuelle, sans stockage propre)
CREATE TABLE commandes (
    id SERIAL,
    dateCmde DATE NOT NULL,
    montant NUMERIC
) PARTITION BY RANGE (dateCmde);

-- 2. Création des partitions physiques
CREATE TABLE commandes2024 PARTITION OF commandes
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
CREATE TABLE commandes2025 PARTITION OF commandes
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

-- 3. Index sur la clé de partition
CREATE INDEX commande_dateCmde ON commandes (dateCmde);
```

### Maintenance rapide des partitions (Ch. 03)

```sql
ALTER TABLE commandes DETACH PARTITION commandes2024; -- détache la partition sans supprimer les données
DROP TABLE commandes2024;                              -- suppression quasi instantanée
```

---

## 🔍 5. Analyse des Plans d'Exécution (Ch. 04)

### Commandes `EXPLAIN` & `EXPLAIN ANALYSE`

```sql
-- Plan estimé uniquement (n'exécute PAS la requête)
EXPLAIN
SELECT * FROM commandes WHERE date_commande = '2024-06-15';

-- Plan réel (EXÉCUTE réellement la requête — PostgreSQL accepte ANALYSE ou ANALYZE)
EXPLAIN ANALYSE
SELECT * FROM commandes WHERE date_commande = '2024-06-15';

-- Variante pratique avec mesure cache/disque (complément TP)
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM commandes WHERE date_commande = '2024-06-15';
```

### Décodage d'une sortie PostgreSQL

```text
Seq Scan on commandes (cost=0.00..6316.17 rows=230 width=26) (actual time=0.020..71.747 rows=171 loops=3)
```

- `cost=0.00..6316.17` : *startup cost* (avant la 1re ligne) .. *total cost* estimé (unités relatives, pas des millisecondes).
- `rows=230` vs `rows=171` : estimation vs réel (un écart fort indique des statistiques obsolètes $\to$ `ANALYZE`).
- `width=26` : taille moyenne d'une ligne en octets.
- `actual time=0.020..71.747` : temps réel en ms (1re ligne .. dernière ligne).
- `loops=3` : nombre d'exécutions de ce nœud.

### Méthodes d'accès aux données

| Méthode | PostgreSQL | MySQL | Usage optimal |
| :--- | :--- | :--- | :--- |
| **Scan séquentiel** | `Seq Scan` | `type: ALL` | Acceptable sur petites tables, coûteux sur grandes tables |
| **Index Scan** | `Index Scan` | `type: ref \| range` | Sélections ciblées via index |
| **Index Only Scan** | `Index Only Scan` | *Using index* | Toutes les colonnes demandées sont dans l'index (ultraperformant) |
| **Bitmap Scan** | `Bitmap Index Scan` + `Bitmap Heap Scan` | — | Compromis efficace quand plusieurs lignes correspondent |

---

## 🚀 6. Jointures, Réécriture de Requêtes & Cas Pratique `db_commandes` (Ch. 04)

### Ordre logique d'exécution & piège `ON` vs `WHERE`

- **Ordre logique :** `FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`

```sql
-- Correct : filtre la table droite AVANT la jointure (préserve tous les clients)
SELECT c.nom, o.montant
FROM clients c
LEFT JOIN commandes o ON o.client_id = c.id AND o.montant > 100;

-- Piège : filtre APRÈS la jointure (supprime les lignes NULL -> équivaut à un INNER JOIN)
SELECT c.nom, o.montant
FROM clients c
LEFT JOIN commandes o ON o.client_id = c.id
WHERE o.montant > 100;
```

### Réécriture d'une sous-requête corrélée & `EXISTS` vs `IN` (Ch. 04)

```sql
-- À éviter : sous-requête corrélée réévaluée ligne par ligne
SELECT *
FROM employe e
WHERE salaire > (
    SELECT AVG(salaire)
    FROM employe
    WHERE service_id = e.service_id
);

-- Optimisé : jointure sur table dérivée agrégée
SELECT e.*
FROM employe e
JOIN (
    SELECT service_id, AVG(salaire) AS avg_sal
    FROM employe
    GROUP BY service_id
) s ON e.service_id = s.service_id
WHERE e.salaire > s.avg_sal;
```

```sql
-- Test d'existence : privilégier EXISTS à IN
SELECT c.*
FROM clients c
WHERE EXISTS (
    SELECT 1 FROM commandes o WHERE o.client_id = c.id
);
```

### Cas pratique PostgreSQL `db_commandes` (Ch. 04)

```sql
-- 1. Création de la base
CREATE DATABASE db_commandes;

-- 2. Analyse SANS index (relever algorithme de jointure, temps total, type d'accès, volume)
EXPLAIN ANALYSE
SELECT c.nom, SUM(o.montant)
FROM clients c
JOIN commandes o ON o.client_id = c.id
GROUP BY c.nom;

-- 3. Ajout de l'index sur la clé étrangère
CREATE INDEX idx_commandes_client_id ON commandes (client_id);

-- 4. Ré-exécution et comparaison (méthode d'accès, jointure, temps)
EXPLAIN ANALYSE
SELECT c.nom, SUM(o.montant)
FROM clients c
JOIN commandes o ON o.client_id = c.id
GROUP BY c.nom;
```

---

## ⚠️ 7. Pièges de Commandes à Éviter

> [!warning] 5 réflexes essentiels en TP et à l'examen
> 1. **Protéger `EXPLAIN ANALYSE` sur écriture :** `EXPLAIN ANALYSE` exécute réellement la requête ; pour tester un `UPDATE` ou `DELETE` sans modifier les données, l'encadrer par `BEGIN; EXPLAIN ANALYSE ...; ROLLBACK;`.
> 2. **`LIKE '%mot%'` désactive le B-Tree :** un joker `%` en début de motif empêche l'utilisation d'un index B-Tree (utiliser un préfixe `LIKE 'mot%'` ou un index Full-Text `GIN`).
> 3. **Ne pas oublier `RECONFIGURE;` sous SQL Server :** après `EXEC sp_configure 'max server memory', ...;`, la modification n'est appliquée qu'après `RECONFIGURE;`.
> 4. **Index `Hash` inutilisable pour tri et plages :** réserver `USING hash` à l'égalité stricte (`=`) ; il ne sert ni pour `<, >, BETWEEN` ni pour `ORDER BY`.
> 5. **Toujours indexer les clés étrangères (`FK`) :** sans index sur la colonne enfant, les jointures et suppressions parentes déclenchent des scans complets et des verrous longs.

---

## 🧠 8. Active Recall — Drill Commandes

- [ ] **Q1 : Comment configurer le Buffer Pool sur un serveur dédié MySQL de 16 Go vs PostgreSQL de 16 Go ?**
  - *Commande :* MySQL (`my.ini`) : `innodb_buffer_pool_size = 12G` (70–80 % RAM) ; PostgreSQL (`postgresql.conf`) : `shared_buffers = 4GB` (25 % RAM) et `effective_cache_size = 12GB` (50–75 % RAM).
- [ ] **Q2 : Quelle commande T-SQL limite la mémoire de SQL Server à 26 Go (sur un serveur de 32 Go) ?**
  - *Commande :* `EXEC sp_configure 'max server memory', 26000; RECONFIGURE;` (en MB, en réservant 4–6 Go à l'OS).
- [ ] **Q3 : Comment créer en PostgreSQL un index `Hash` puis un index `Full-Text` ?**
  - *Commande :* `CREATE INDEX idx_hash ON t USING hash (col);` et `CREATE INDEX idx_ft ON t USING gin (col);`.
- [ ] **Q4 : Comment déclarer une table `commandes` partitionnée par `RANGE (dateCmde)` et créer la partition 2025 ?**
  - *Commande :* `CREATE TABLE commandes (...) PARTITION BY RANGE (dateCmde);` puis `CREATE TABLE commandes2025 PARTITION OF commandes FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');`.
- [ ] **Q5 : Comment détacher ou supprimer quasi instantanément une ancienne partition sans `DELETE` massif ?**
  - *Commande :* `ALTER TABLE commandes DETACH PARTITION commandes2024;` ou `DROP TABLE commandes2024;`.
- [ ] **Q6 : Quelle commande affiche le plan estimé sans exécuter la requête, et laquelle l'exécute avec les temps réels ?**
  - *Commande :* `EXPLAIN <requête>;` (estimé) vs `EXPLAIN ANALYSE <requête>;` (exécute réellement).
- [ ] **Q7 : Quelle commande PostgreSQL nettoie les tuples morts dus au MVCC pour éviter le *bloat* ?**
  - *Commande :* `VACUUM nom_table;` (ou `VACUUM ANALYZE nom_table;`).
- [ ] **Q8 : Comment réécrire une sous-requête corrélée `WHERE salaire > (SELECT AVG(salaire) FROM employe WHERE service_id = e.service_id)` et quel opérateur privilégier pour les tests d'existence ?**
  - *Commande :* Joindre `employe e` avec une sous-requête agrégée `SELECT service_id, AVG(salaire) avg_sal FROM employe GROUP BY service_id` sur `service_id`, et privilégier `EXISTS` à `IN`.
