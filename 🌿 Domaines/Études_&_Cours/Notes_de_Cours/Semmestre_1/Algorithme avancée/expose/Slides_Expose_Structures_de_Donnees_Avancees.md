# SUPPORT DE PRÉSENTATION — STRUCTURES DE DONNÉES AVANCÉES

**Unité d'enseignement :** Algorithmique avancée (M1021) — Master IT (ASCENCIA KEYCE, Lomé)  
**Enseignant :** M. Elom A. AJAVON  
**Durée totale estimée :** 16 à 18 minutes (+ questions)

## Découpage en binôme

| Intervenant | Diapositives | Thèmes couverts | Durée |
| :--- | :--- | :--- | :---: |
| **Binôme 1** | Slides 1 à 6 | Titre, Problématique & Plan, Listes chaînées avancées, Piles & Files optimisées | ~8–9 min |
| **Binôme 2** | Slides 7 à 12 | Tas & Files de priorité, Tables de hachage, Synthèse comparative & Conclusion | ~8–9 min |

---

## Slide 1 — Page de titre

### Les structures de données avancées
*Listes chaînées avancées, piles et files optimisées, tas et files de priorité, tables de hachage*

- **UE :** Algorithmique avancée (M1021)
- **Présenté par :** `[Nom Prénom 1]` & `[Nom Prénom 2]`
- **Date :** `[Jour / Mois / Année]`

> **Notes orateur (Binôme 1 — ~30 s) :** Saluer le jury et la classe, présenter le sujet et annoncer la répartition de la parole entre les deux membres du binôme.

---

## Slide 2 — Problématique et plan

### Pourquoi dépasser les structures de base ?

- **Tableaux classiques** : accès par indice en `O(1)`, mais insertions/suppressions au milieu en `O(n)` et taille figée ou réallocations coûteuses.
- **Listes simplement chaînées** : taille dynamique, mais parcours unidirectionnel en `O(n)` et dispersion en RAM.
- **Enjeu** : maîtriser la complexité pour des domaines clés du cours (graphes, optimisation, bases de données).
- *Problématique : comment organiser les données en mémoire pour maintenir un coût réduit sur les opérations critiques quand le volume de données augmente fortement ?*

**Plan de l'exposé :**
1. Listes chaînées avancées
2. Piles et files optimisées
3. Tas et files de priorité
4. Tables de hachage

> **Notes orateur (Binôme 1 — ~1 min) :** Rappeler en deux phrases pourquoi le choix d'une structure conditionne directement la performance d'un algorithme, puis annoncer les quatre familles abordées.

---

## Slide 3 — Listes doublement chaînées et listes circulaires

### Lever le blocage du sens unique

- **Liste doublement chaînée** : deux pointeurs (`precedent`, `suivant`) -> parcours aller-retour et suppression d'un nœud connu en `O(1)`.
- **Application clé** : caches **LRU** (déplacement en tête et éviction en queue en `O(1)`).

```mermaid
graph LR
    subgraph DC["Liste doublement chaînée"]
        N1["Nœud A"] <--> N2["Nœud B"] <--> N3["Nœud C"]
    end
```

- **Liste circulaire** : le dernier nœud pointe sur le premier -> boucle continue sans `NULL`, idéale pour l'ordonnancement *Round-Robin*.

```mermaid
graph LR
    subgraph LC["Liste circulaire"]
        C1["Nœud A"] --> C2["Nœud B"] --> C3["Nœud C"]
        C3 -. "retour tête" .-> C1
    end
```

> **Notes orateur (Binôme 1 — ~1 min 30) :** Expliquer à l'écran qu'un simple lien `precedent` suffit à éviter de reparcourir toute la liste lors d'une suppression, et relier la liste circulaire au partage de temps processeur.

---

## Slide 4 — Listes à sauts et Listes déroulées

### Accélérer la recherche et exploiter le cache CPU

- **Liste à sauts (*Skip List*, Pugh, 1990)** : superpose des niveaux de raccourcis probabilistes (`p = 1/2`) -> `log₂(n)` niveaux et opérations en **`O(log n)` en moyenne** (ex. *Sorted Sets* de Redis).
- **Liste déroulée (*Unrolled Linked List*)** : chaque nœud stocke un petit tableau (cases qui se suivent en mémoire) de capacité `B` -> moins de pointeurs et chargement groupé en **ligne de cache CPU**.

```mermaid
flowchart TB
    subgraph N2["Skip List — Niveau 2"]
        direction LR
        H2["TETE"] --> N2_19["19"] --> NIL2["NIL"]
    end
    subgraph N1["Niveau 1"]
        direction LR
        H1["TETE"] --> N1_7["7"] --> N1_19["19"] --> N1_25["25"] --> NIL1["NIL"]
    end
    subgraph N0["Niveau 0 (liste triée)"]
        direction LR
        H0["TETE"] --> N0_3["3"] --> N0_7["7"] --> N0_12["12"] --> N0_19["19"] --> N0_21["21"] --> N0_25["25"] --> NIL0["NIL"]
    end
    N2 ~~~ N1 ~~~ N0
```

```mermaid
flowchart LR
    B1["Nœud 1 | nb = 3 | 4 , 8 , 11 , _"] --> B2["Nœud 2 | nb = 2 | 15 , 20 , _ , _"] --> B3["Nœud 3 | nb = 3 | 23 , 30 , 34 , _"] --> NIL["NIL"]
```

> **Notes orateur (Binôme 1 — ~2 min) :** Tracer rapidement la recherche de `12` du niveau 2 vers le niveau 0 sur le schéma, puis souligner l'apport matériel de la liste déroulée (cache CPU + découpage de bloc).

---

## Slide 5 — Piles, files naïves et Buffer circulaire

### Éliminer les décalages en `O(n)` dans une file

- **Limite d'une file naïve sur tableau** : retirer en `0` force un décalage en `O(n)` ou gaspille les cases libérées.
- **Buffer circulaire (*Ring Buffer*)** : reboucle les indices via `(indice + 1) mod N`.
- **Trois variables** : `tete`, `queue` et `taille` (lève l'ambiguïté entre buffer vide et plein lorsque `tete == queue`).
- **Complexité** : `enfiler` et `defiler` garantis en **`O(1)` strict** sans réallocation (audio, réseau).

```mermaid
flowchart LR
    subgraph BUF["Buffer circulaire (N = 5, taille = 3) — FIFO : B, C, D"]
        C0["idx 0 : D"] --> C1["idx 1 : _ (queue)"] --> C2["idx 2 : _"] --> C3["idx 3 : B (tete)"] --> C4["idx 4 : C"]
        C4 -. "(4 + 1) mod 5 = 0" .-> C0
    end
```

> **Notes orateur (Binôme 1 — ~1 min 30) :** Montrer comment l'indice `4` reboucle en `0` grâce au modulo, et insister sur le rôle du compteur `taille`.

---

## Slide 6 — Deque et astuces algorithmiques en `O(1)`

### Étendre piles et files sans perte de performance

- **File à double extrémité (*Deque*)** : ajout/retrait aux deux extrémités en `O(1)` (historique `Ctrl+Z`, fenêtre glissante, *Work Stealing* multi-cœur).
- **Pile avec `min` en `O(1)`** : une pile secondaire mémorise le minimum courant à chaque étage (`[5, 3, 7, 2]` -> `[5, 3, 3, 2]`).
- **File simulée par deux piles (`Entree` / `Sortie`)** : transfert seulement quand `Sortie` est vide -> **au plus 3 opérations par élément**, soit **`O(1)` amorti**.

```mermaid
flowchart LR
    subgraph E["Pile Entree (ajouts)"]
        EA["fond : A"] --- EB["B"] --- EC["sommet : C"]
    end
    subgraph S["Pile Sortie (retraits FIFO)"]
        SC["fond : C"] --- SB["B"] --- SA["sommet : A"]
    end
    E -. "transfert si Sortie vide" .-> S
```

> **Notes orateur (Binôme 1 — ~1 min 30) :** Donner l'exemple chiffré rapide des deux piles (`A, B, C` transférés en `C, B, A`), puis passer la parole au Binôme 2 pour la partie tas et hachage.

---

## Slide 7 — Files de priorité et Tas binaire

### Extraire l'élément prioritaire en `O(log n)`

- **File de priorité (type abstrait)** vs **Tas binaire (structure concrète)**.
- **Règles du tas** : arbre binaire presque complet + ordre parent/enfants (**Max-Heap** : racine max ; **Min-Heap** : racine min).
- **Stockage sans pointeurs en tableau** : parent `(i - 1) // 2`, gauche `2i + 1`, droite `2i + 2`.

```mermaid
graph TD
    N0["50 (idx 0)"] --> N1["30 (idx 1)"]
    N0 --> N2["40 (idx 2)"]
    N1 --> N3["15 (idx 3)"]
    N1 --> N4["10 (idx 4)"]
    N2 --> N5["20 (idx 5)"]
```

```mermaid
flowchart LR
    subgraph TAB["Tableau implicite (indices 0 à 5)"]
        T0["idx 0 : 50"] --- T1["idx 1 : 30"] --- T2["idx 2 : 40"] --- T3["idx 3 : 15"] --- T4["idx 4 : 10"] --- T5["idx 5 : 20"]
    end
```

> **Notes orateur (Binôme 2 — ~1 min 30) :** Vérifier à voix haute les formules sur le nœud `30` (indice `1` : parent `0`, enfants `3` et `4`) pour montrer pourquoi aucun pointeur n'est nécessaire.

---

## Slide 8 — Opérations sur le tas et applications

### Réajustements locaux et algorithmes majeurs

- **Insertion (*Sift-Up*) — `O(log n)`** : ajout en fin de tableau puis remontée tant que l'élément dépasse son parent.
- **Extraction (*Sift-Down*) — `O(log n)`** : remplacement de la racine par le dernier élément puis descente vers le plus prioritaire des deux enfants.
- **Construction *Heapify* — `O(n)`** : descente appliquée uniquement aux nœuds qui ont au moins un enfant (`n // 2 - 1` jusqu'à `0`).
- **Applications** : **Heapsort** (`O(n log n)` en place), ordonnanceur système, **Dijkstra** (`O((V + E) log V)` au lieu de `O(V²)`).

> **Notes orateur (Binôme 2 — ~1 min 30) :** Insister sur deux points clés : pourquoi *Sift-Down* choisit le plus grand enfant en Max-Heap, et pourquoi *Heapify* est linéaire en `O(n)` plutôt qu'en `O(n log n)`.

---

## Slide 9 — Tables de hachage : principe et collisions

### Accéder à une clé en `O(1)` en moyenne

- **Principe** : `indice = h(cle) mod m` (fonction stable, rapide, uniforme).
- **Collisions** inévitables : deux stratégies de résolution :
  - **Chaînage séparé** : une liste chaînée par case.
  - **Adressage ouvert** : sondage dans le tableau (linéaire, quadratique, double hachage) + marqueur *tombstone* à la suppression.

```mermaid
flowchart LR
    subgraph CS["Chaînage séparé (m = 7, h(k) = k mod 7)"]
        S0["idx 0"] --> V14["14"]
        S3["idx 3"] --> V10["10"] --> V17["17"]
    end
```

```mermaid
flowchart LR
    subgraph AO["Adressage ouvert (sondage linéaire)"]
        O0["idx 0 : 14"] --- O1["idx 1 : _"] --- O2["idx 2 : _"] --- O3["idx 3 : 10"] --- O4["idx 4 : 17"]
        O3 -. "collision : +1" .-> O4
    end
```

> **Notes orateur (Binôme 2 — ~2 min) :** Illustrer la collision entre `10` et `17` sur `mod 7`, puis expliquer pourquoi effacer `10` sans marqueur « supprimé » empêcherait de retrouver `17`.

---

## Slide 10 — Facteur de charge, Rehashing et usages

### Préserver le `O(1)` lorsque la table grandit

- **Facteur de charge `α = n / m`** : recherche moyenne en `O(1 + α)` (se dégrade vers `O(n)` si `α` explose).
- **Rehashing dynamique** : au-delà d'un seuil (`0,75` en Java, `2/3` en Python), allocation d'un tableau `2×` plus grand et **recalcul des indices** `h(cle) mod nouvelle_taille` -> **`O(1)` amorti**.
- **Usages réels** : `dict`/`set` (Python), `HashMap` (Java), caches/*memoization*, index d'égalité en bases de données (vs *B-Trees* pour `BETWEEN`).

> **Notes orateur (Binôme 2 — ~1 min 30) :** Rappeler pourquoi on ne peut pas simplement recopier les éléments aux mêmes indices lors du doublement de taille, et contraster égalité exacte vs requête par intervalle.

---

## Slide 11 — Synthèse comparative

### Complexités et critères de choix

| Structure | Recherche / Accès | Insertion | Suppression | Point fort |
| :--- | :---: | :---: | :---: | :--- |
| **Liste doublement chaînée** | `O(n)` | Extrémités : `O(1)` | Nœud connu : `O(1)` | Retrait rapide sur référence |
| **Liste à sauts** | `O(log n)` moy. | `O(log n)` moy. | `O(log n)` moy. | Données triées sans réorganiser d'arbre |
| **Liste déroulée** | `O(n)` (rapide) | `O(1)` (à `B` fixé) | `O(1)` (à `B` fixé) | Cache CPU et peu de pointeurs |
| **Buffer circulaire / Deque** | Bouts : `O(1)` | Bouts : `O(1)` | Bouts : `O(1)` | Flux continu sans décalage |
| **Tas binaire** | Sommet : `O(1)` | `O(log n)` | Sommet : `O(log n)` | Extraction immédiate de priorité |
| **Table de hachage** | `O(1)` moy. | `O(1)` amorti | `O(1)` moy. | Accès direct par clé |

- **Clé sans ordre** -> Table de hachage | **Tri dynamique** -> Liste à sauts | **Priorité** -> Tas | **Flux FIFO** -> Buffer circulaire / Deque.

> **Notes orateur (Binôme 2 — ~1 min 30) :** Ne pas lire chaque case du tableau : dégager les 4 règles de décision en bas de slide pour montrer quel outil choisir face à un problème donné.

---

## Slide 12 — Conclusion

### Ce qu'il faut retenir

- Aucune structure n'est la meilleure partout : tout repose sur un **compromis** entre vitesse des opérations critiques, mémoire et cache CPU.
- Bien choisir sa structure fait passer un algorithme de `O(n²)` à `O(n log n)` ou `O(n)`.
- **Ouverture vers la suite du cours** : ces briques forment le socle direct des **algorithmes de graphes** (pile -> DFS, file -> BFS, tas -> Dijkstra) et de l'**optimisation**.

> **Notes orateur (Binôme 2 — ~1 min) :** Conclure sur le lien direct avec la suite du programme (graphes et optimisation), remercier l'auditoire et ouvrir la séance de questions.

---

## Slide Bonus — Questions probables (Q&A)

1. **Pourquoi utiliser une liste à sauts (*Skip List*) plutôt qu'une table de hachage si le hachage est en `O(1)` ?**
   - *Réponse :* Une table de hachage ne conserve pas l'ordre des clés (`O(n)` pour trouver le min/max ou une plage de valeurs), alors qu'une liste à sauts garde les données triées et répond aux requêtes d'intervalle en `O(log n + k)`.
2. **Pourquoi `Heapify` coûte-t-il `O(n)` et non `O(n log n)` ?**
   - *Réponse :* La moitié des éléments sont des feuilles (0 descente), un quart ne descendent au plus que d'un niveau, et seule la racine parcourt toute la hauteur `log n` ; au total, le nombre de descentes ne dépasse pas `2n`, soit `O(n)`.
3. **Quelle est la différence entre `O(1)` strict et `O(1)` amorti ?**
   - *Réponse :* En `O(1)` strict (comme le buffer circulaire), chaque opération individuelle prend un temps constant ; en `O(1)` amorti (comme le *Rehashing* ou la file à deux piles), une opération isolée peut coûter `O(n)`, mais elle reste suffisamment rare pour que le coût moyen sur toute la séquence reste constant.
