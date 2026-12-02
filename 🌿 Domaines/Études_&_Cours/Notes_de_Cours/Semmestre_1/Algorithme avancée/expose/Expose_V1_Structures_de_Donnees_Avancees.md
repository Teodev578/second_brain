<div align="center">

**ASCENCIA KEYCE — CAMPUS DE LOMÉ**  
*Master IT — Année académique 2026-2027*

---

# EXPOSÉ — ALGORITHMIQUE AVANCÉE

## Les structures de données avancées

*Listes chaînées avancées, piles et files optimisées, tas et files de priorité, tables de hachage*

---

**Unité d'enseignement :** Algorithmique avancée (M1021)  
**Enseignant responsable :** M. Elom A. AJAVON  

**Membres du binôme :**
- `[Nom Prénom 1]`
- `[Nom Prénom 2]`

**Date de présentation :** `[Jour / Mois / Année]`

</div>

---

## Table des matières

- [1. Introduction](#1-introduction)
- [2. Listes chaînées avancées](#2-listes-chaînées-avancées)
  - [2.1 Listes doublement chaînées et listes circulaires](#21-listes-doublement-chaînées-et-listes-circulaires)
  - [2.2 Listes à sauts (*Skip Lists*) : recherche probabiliste en `O(log n)`](#22-listes-à-sauts-skip-lists--recherche-probabiliste-en-olog-n)
  - [2.3 Listes déroulées (*Unrolled Linked Lists*) et optimisation du cache CPU](#23-listes-déroulées-unrolled-linked-lists-et-optimisation-du-cache-cpu)
  - [2.4 Analyse comparative des complexités et cas d'usage](#24-analyse-comparative-des-complexités-et-cas-dusage)
- [3. Piles et files optimisées](#3-piles-et-files-optimisées)
  - [3.1 Rappels LIFO / FIFO et limites des implémentations naïves](#31-rappels-lifo--fifo-et-limites-des-implémentations-naïves)
  - [3.2 Buffer circulaire (*Ring Buffer*) : file bornée en `O(1)` sans réallocation](#32-buffer-circulaire-ring-buffer--file-bornée-en-o1-sans-réallocation)
  - [3.3 File à double extrémité (*Deque*)](#33-file-à-double-extrémité-deque)
  - [3.4 Optimisations algorithmiques : pile avec `min`/`max` en `O(1)` et file à deux piles](#34-optimisations-algorithmiques--pile-avec-minmax-en-o1-et-file-à-deux-piles)
- [4. Tas et files de priorité](#4-tas-et-files-de-priorité)
  - [4.1 Concept de file de priorité vs file classique](#41-concept-de-file-de-priorité-vs-file-classique)
  - [4.2 Tas binaire (*Min-Heap* / *Max-Heap*) : représentation implicite en tableau](#42-tas-binaire-min-heap--max-heap--représentation-implicite-en-tableau)
  - [4.3 Opérations fondamentales : insertion, extraction (`O(log n)`) et construction *Heapify* (`O(n)`)](#43-opérations-fondamentales--insertion-extraction-olog-n-et-construction-heapify-on)
  - [4.4 Applications : tri par tas (*Heapsort*), ordonnancement système, algorithme de Dijkstra](#44-applications--tri-par-tas-heapsort-ordonnancement-système-algorithme-de-dijkstra)
- [5. Tables de hachage](#5-tables-de-hachage)
  - [5.1 Principe du hachage et propriétés d'une bonne fonction de hachage](#51-principe-du-hachage-et-propriétés-dune-bonne-fonction-de-hachage)
  - [5.2 Gestion des collisions : chaînage séparé vs adressage ouvert](#52-gestion-des-collisions--chaînage-séparé-vs-adressage-ouvert)
  - [5.3 Facteur de charge, dégradation des performances et redimensionnement dynamique (*Rehashing*)](#53-facteur-de-charge-dégradation-des-performances-et-redimensionnement-dynamique-rehashing)
  - [5.4 Applications pratiques (indexation, caches, dictionnaires)](#54-applications-pratiques-indexation-caches-dictionnaires)
- [6. Synthèse comparative](#6-synthèse-comparative)
  - [6.1 Tableau récapitulatif des complexités](#61-tableau-récapitulatif-des-complexités)
  - [6.2 Critères de choix d'une structure selon le problème](#62-critères-de-choix-dune-structure-selon-le-problème)
- [7. Conclusion](#7-conclusion)
- [8. Références bibliographiques](#8-références-bibliographiques)

---

## 1. Introduction

En algorithmique, la performance d'un programme ne dépend pas uniquement de la logique de calcul, mais aussi de la manière dont les données sont organisées en mémoire. Si les structures de base — tableaux et listes simplement chaînées — suffisent pour des traitements élémentaires, elles montrent vite leurs limites en temps de calcul et en mémoire dès que les volumes augmentent ou que certaines opérations (recherche rapide, extraction de priorité, parcours bidirectionnel) deviennent critiques. Dès lors, une question centrale se pose : *comment structurer les données en mémoire afin de maintenir un coût réduit sur les opérations critiques lorsque le volume de données augmente fortement ?*

Les **structures de données avancées** répondent à cet enjeu en optimisant ces opérations clés, qui constituent le socle de domaines étudiés dans ce cours comme les algorithmes de graphes, l'optimisation et les bases de données [4]. Cet exposé présente quatre familles essentielles : les **listes chaînées avancées**, les **piles et files optimisées**, les **tas et files de priorité**, et les **tables de hachage**.

---

## 2. Listes chaînées avancées

### 2.1 Listes doublement chaînées et listes circulaires

Dans une liste simplement chaînée, chaque élément appelé **nœud** (une unité stockant une donnée et un lien) ne référence que le suivant, ce qui impose un parcours à sens unique : pour accéder au nœud précédent, il faut reparcourir la liste depuis le début en `O(n)` (coût proportionnel au nombre d'éléments `n`). Deux variantes corrigent cette limite :

**La liste doublement chaînée** : chaque nœud contient deux **pointeurs** (des adresses mémoire vers d'autres nœuds) : `precedent` et `suivant`. Ce double lien autorise le parcours dans les deux sens et rend la suppression d'un nœud déjà repéré possible en `O(1)` (temps constant, indépendant de `n`) : il suffit de relier directement `precedent.suivant` à `suivant` et `suivant.precedent` à `precedent`, sans reparcourir la liste depuis la tête, au prix d'un pointeur supplémentaire en mémoire par nœud. Elle est très utilisée dans les caches **LRU** (*Least Recently Used*), où l'élément récemment consulté est déplacé en tête en `O(1)` tandis que le plus ancien (en queue) est retiré en `O(1)`.

```mermaid
graph LR
    subgraph DC["Liste doublement chaînée"]
        N1["Nœud A"] <--> N2["Nœud B"] <--> N3["Nœud C"]
    end
```

**La liste circulaire** : le dernier nœud pointe vers le premier au lieu de `NULL` (absence d'élément suivant). L'absence de fin permet de passer continuellement d'un élément au suivant en boucle en `O(1)`. Cette organisation convient aux traitements cycliques, comme l'ordonnancement *Round-Robin* d'un système d'exploitation où chaque processus reçoit à tour de rôle une courte tranche de temps processeur.

```mermaid
graph LR
    subgraph LC["Liste circulaire"]
        C1["Nœud A"] --> C2["Nœud B"] --> C3["Nœud C"]
        C3 -. "retour tête" .-> C1
    end
```

*Figure 1 : Principe d'une liste doublement chaînée et d'une liste circulaire.*

---

### 2.2 Listes à sauts (*Skip Lists*) : recherche probabiliste en `O(log n)`

Même lorsque ses éléments sont triés, une liste chaînée impose une recherche linéaire en `O(n)`, car on ne peut pas accéder directement au milieu comme dans un tableau. La **liste à sauts** (*Skip List*), introduite par William Pugh en 1990 [3], résout ce problème en ajoutant plusieurs niveaux de raccourcis au-dessus de la liste triée :

**Niveau 0** : la liste triée complète contenant tous les éléments.

**Niveaux supérieurs** : des sous-listes ne contenant qu'une partie des nœuds, qui permettent de sauter plusieurs éléments à la fois.

```mermaid
flowchart TB
    subgraph N2["Niveau 2 (raccourcis rapides)"]
        direction LR
        H2["TETE"] --> N2_19["19"] --> NIL2["NIL"]
    end
    subgraph N1["Niveau 1"]
        direction LR
        H1["TETE"] --> N1_7["7"] --> N1_19["19"] --> N1_25["25"] --> NIL1["NIL"]
    end
    subgraph N0["Niveau 0 (liste triée complète)"]
        direction LR
        H0["TETE"] --> N0_3["3"] --> N0_7["7"] --> N0_12["12"] --> N0_19["19"] --> N0_21["21"] --> N0_25["25"] --> NIL0["NIL"]
    end
    N2 ~~~ N1 ~~~ N0
```

*Figure 2 : Exemple d'une liste à sauts à 3 niveaux.*

**Recherche.** On part toujours de la tête au niveau le plus haut. Tant que le nœud suivant est inférieur ou égal à la valeur cherchée, on avance ; dès qu'il la dépasse, on descend d'un niveau. Sur la **Figure 2**, `19` est trouvé en un saut au niveau 2. Pour chercher `12` : au niveau 2, `19 > 12`, donc on descend au niveau 1 ; au niveau 1, `7 <= 12` permet d'avancer jusqu'à `7`, puis `19 > 12` fait descendre au niveau 0, où l'on atteint `12` en un seul pas.

**Construction.** À chaque insertion, le nœud est placé au niveau 0, puis recopié au niveau supérieur avec une probabilité de `1/2` (et ainsi de suite). En divisant en moyenne par deux le nombre de nœuds à chaque étage, le nombre de niveaux s'établit autour de `log₂(n)` (environ 20 niveaux pour un million d'éléments), ce qui permet, comme dans un tableau trié, de diviser la zone de recherche par deux à chaque étape. Cette approche probabiliste évite les rééquilibrages complexes des arbres binaires tout en offrant une recherche, une insertion et une suppression en `O(log n)` en moyenne (pire cas théorique `O(n)`). Elle est notamment utilisée par **Redis** pour ses ensembles triés (*Sorted Sets*).

---

### 2.3 Listes déroulées (*Unrolled Linked Lists*) et optimisation du cache CPU

Une liste chaînée classique consomme beaucoup de mémoire en pointeurs (un par élément) et ralentit le processeur car ses nœuds sont dispersés en RAM, ce qui limite l'efficacité du **cache CPU** (la petite mémoire très rapide intégrée au processeur). En effet, le processeur ne charge pas un octet isolé depuis la RAM, mais un bloc d'octets voisins appelé *ligne de cache* (souvent 64 octets) : lorsque les nœuds sont éparpillés, chaque saut risque de provoquer un nouveau chargement lent.

La **liste déroulée** (*Unrolled Linked List*) répond à ce problème en stockant dans chaque nœud un petit tableau dont les cases se suivent en mémoire, de capacité fixe `B` (par exemple 4 à 16 éléments), accompagné du nombre d'éléments présents `nb`.

```mermaid
flowchart LR
    B1["Nœud 1 | nb = 3 | 4 , 8 , 11 , _"] --> B2["Nœud 2 | nb = 2 | 15 , 20 , _ , _"] --> B3["Nœud 3 | nb = 3 | 23 , 30 , 34 , _"] --> NIL["NIL"]
```

*Figure 3 : Liste déroulée avec des blocs de capacité `B = 4`.*

Cette structure apporte deux avantages :

**Moins de mémoire utilisée** : un seul pointeur suffit pour tout un bloc de `B` éléments.

**Parcours plus rapide** : comme les éléments d'un bloc sont rangés côte à côte en mémoire, un seul chargement de ligne de cache amène plusieurs valeurs consécutives au processeur.

Lorsqu'un bloc devient plein au moment d'une insertion, on le **découpe en deux (*split*)** : la moitié de ses éléments est transférée dans un nouveau nœud voisin, ce qui laisse deux blocs à moitié remplis et évite des découpages en chaîne lors des ajouts suivants. Le parcours reste en `O(n)` mais beaucoup plus rapide en pratique, et l'insertion ou la suppression locale reste en `O(1)` pour une taille de bloc `B` fixée. On l'utilise notamment dans les éditeurs de texte et la gestion de gros tampons séquentiels.

---

### 2.4 Analyse comparative des complexités et cas d'usage

Le **Tableau 1** résume les performances et les usages des différentes variantes de listes chaînées.

| Structure | Recherche | Insertion | Suppression (nœud connu) | Mémoire et cache CPU | Cas d'usage |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Liste simple** | `O(n)` | `O(1)` (en tête) | `O(n)` (précédent à chercher) | 1 pointeur/nœud, cache faible | Piles simples, listes d'adjacence |
| **Liste doublement chaînée** | `O(n)` | `O(1)` | `O(1)` | 2 pointeurs/nœud, cache faible | Caches LRU, historiques |
| **Liste circulaire** | `O(n)` | `O(1)` | `O(1)` (si double lien) | Sans `NIL`, cache faible | Ordonnancement *Round-Robin* |
| **Liste à sauts** | `O(log n)` (moy.) | `O(log n)` (moy.) | `O(log n)` (moy.) | Plusieurs pointeurs/nœud | Index triés en mémoire (Redis) |
| **Liste déroulée** | `O(n)` (plus rapide) | `O(1)` (à `B` fixé) | `O(1)` (à `B` fixé) | Peu de pointeurs, **bon cache** | Éditeurs de texte, gros tampons |

*Tableau 1 : Comparaison des listes chaînées classiques et avancées.*

---

## 3. Piles et files optimisées

### 3.1 Rappels LIFO / FIFO et limites des implémentations naïves

Les piles et les files sont des structures linéaires à accès restreint :

**La pile (LIFO, *Last-In, First-Out*)** : le dernier élément inséré est le premier retiré. Sur un tableau, l'empilement et le dépilement s'effectuent en fin de tableau en `O(1)`.

**La file (FIFO, *First-In, First-Out*)** : le premier élément inséré est le premier retiré.

Sur un tableau classique, une implémentation naïve de la file mène à deux limites :

**Décalage en `O(n)`** : retirer l'élément à l'indice `0` oblige à décaler tous les éléments suivants d'une case vers la gauche.

**Perte d'espace mémoire** : si l'on se contente d'avancer l'indice de début sans décaler les données, après plusieurs ajouts et retraits les premières cases du tableau deviennent libres mais restent inutilisables, et la fin du tableau est vite atteinte.

---

### 3.2 Buffer circulaire (*Ring Buffer*) : file bornée en `O(1)` sans réallocation

Pour éviter à la fois les décalages en `O(n)` et le gaspillage mémoire, le **buffer circulaire** (*Ring Buffer*) relie logiquement la fin d'un tableau de capacité fixe `N` à son début à l'aide de l'opérateur **modulo** (reste de la division euclidienne) : `(indice + 1) mod N`. Sur un tableau de taille `N = 5`, lorsque l'indice atteint `4`, le calcul `(4 + 1) mod 5 = 0` ramène automatiquement l'écriture ou la lecture au début du tableau.

La structure s'appuie sur trois variables : `tete` (indice du prochain élément à lire), `queue` (indice de la prochaine case libre) et `taille` (nombre d'éléments stockés). Ce compteur `taille` est indispensable : sans lui, la condition `tete == queue` serait ambiguë, car elle est vraie aussi bien lorsque le buffer est vide que lorsqu'il est plein.

```mermaid
flowchart LR
    subgraph BUF["Buffer circulaire (N = 5, taille = 3) — Ordre FIFO : B, C, D"]
        C0["idx 0 : D"] --> C1["idx 1 : _ (queue)"] --> C2["idx 2 : _"] --> C3["idx 3 : B (tete)"] --> C4["idx 4 : C"]
        C4 -. "(4 + 1) mod 5 = 0" .-> C0
    end
```

*Figure 4 : Représentation d'un buffer circulaire après plusieurs ajouts et retraits.*

Les opérations élémentaires sont directes :

**Enfiler `x`** : si `taille < N`, on écrit `x` à l'indice `queue`, puis on met à jour `queue = (queue + 1) mod N` et on augmente `taille` de `1`. Sur la **Figure 4**, l'ajout suivant s'effectue en case `1`.

**Défiler** : si `taille > 0`, on lit l'élément en `tete`, puis on met à jour `tete = (tete + 1) mod N` et on diminue `taille` de `1`. Sur la **Figure 4**, on extrait `B` en case `3` (et lorsque `tete` quittera la case `4`, le modulo le ramènera en case `0` pour lire `D`).

```pseudocode
Procédure Enfiler(B, x)
Début
    Si B.taille < B.N Alors
        B.tab[B.queue] <- x
        B.queue <- (B.queue + 1) mod B.N
        B.taille <- B.taille + 1
    FinSi
Fin

Fonction Defiler(B)
Début
    Si B.taille > 0 Alors
        x <- B.tab[B.tete]
        B.tete <- (B.tete + 1) mod B.N
        B.taille <- B.taille - 1
        Retourner x
    FinSi
Fin
```

Toutes les opérations s'exécutent en `O(1)` strict, sans recopier ni agrandir le tableau. Le buffer circulaire est largement utilisé pour les flux continus : tampons audio/vidéo, interfaces réseau et buffers d'entrées/sorties.

---

### 3.3 File à double extrémité (*Deque*)

Une **file à double extrémité**, couramment appelée **Deque** (*Double-Ended Queue*), généralise la pile et la file en autorisant l'insertion et la suppression **aux deux extrémités** (tête et queue) en `O(1)`. Elle est généralement implémentée à l'aide d'un buffer circulaire redimensionnable — où l'insertion en tête recule simplement l'indice via `(tete - 1 + N) mod N` — ou de blocs chaînés (comme `collections.deque` en Python).

Ses principaux cas d'usage incluent :

**Historique d'annulation limité (`Ctrl+Z`)** : les nouvelles actions sont ajoutées à une extrémité ; lorsque la capacité maximale est atteinte, l'action la plus ancienne est supprimée à l'extrémité opposée en `O(1)`.

**Fenêtre glissante (*Sliding Window*)** : suivi du minimum ou du maximum sur les `k` dernières valeurs d'un flux en ajoutant les nouvelles mesures d'un côté et en retirant les plus anciennes de l'autre.

**Vol de tâches (*Work Stealing*)** : dans un ordonnanceur multi-cœur, chaque processeur traite ses tâches récentes en LIFO à une extrémité de sa Deque (données encore présentes dans le cache), tandis qu'un cœur inactif prélève la tâche la plus ancienne à l'extrémité opposée, ce qui limite les conflits entre cœurs.

---

### 3.4 Optimisations algorithmiques : pile avec `min`/`max` en `O(1)` et file à deux piles

Deux constructions classiques permettent d'enrichir des piles standards tout en conservant une complexité en `O(1)` [2] :

**Pile avec accès au minimum (ou maximum) en `O(1)`** : rechercher le minimum d'une pile par parcours coûte `O(n)`. Pour y accéder en `O(1)`, on maintient une **pile secondaire** mise à jour en même temps qui mémorise le minimum courant à chaque niveau : à chaque `empiler(x)`, on empile `min(x, sommet_sec)` dans la pile secondaire, et à chaque `depiler()`, on dépile les deux piles simultanément (au prix d'un espace supplémentaire en `O(n)`). Par exemple, empiler `5`, `3`, `7`, `2` produit la pile secondaire `[5, 3, 3, 2]` ; après un `depiler()` qui retire `2`, le sommet secondaire redonne immédiatement `3` comme nouveau minimum.

**File FIFO simulée par deux piles (`Entree` et `Sortie`)** : pour **enfiler**, chaque nouvel élément est empilé dans `Entree` en `O(1)` ; pour **défiler**, on dépile depuis `Sortie`, et lorsque `Sortie` est vide, on transfère l'ensemble des éléments de `Entree` vers `Sortie`, ce qui inverse leur ordre et place l'élément le plus ancien au sommet.

Par exemple, enfiler `A`, `B`, `C` place `[A, B, C]` dans `Entree` ; au premier `defiler()`, le transfert remplit `Sortie = [C, B, A]` et extrait `A`, puis les retraits suivants de `B` et `C` deviennent directs en `O(1)`. Bien qu'un transfert ponctuel coûte `O(n)`, chaque élément ne subit au plus que **trois opérations** durant son cycle de vie (empilement dans `Entree`, transfert vers `Sortie`, dépilement de `Sortie`). La complexité moyenne de chaque opération reste donc en **`O(1)` amorti** (coût moyen lissé sur une suite d'opérations).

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

*Figure 5 : Simulation d'une file FIFO à l'aide de deux piles (`Entree` et `Sortie`).*

---

## 4. Tas et files de priorité

### 4.1 Concept de file de priorité vs file classique

Contrairement à une file FIFO qui traite les éléments par ordre d'arrivée, une **file de priorité** extrait systématiquement l'élément possédant la priorité la plus élevée (ou la plus faible selon la convention choisie). Il faut distinguer la **file de priorité** — le comportement attendu — du **tas binaire**, qui est la structure concrète la plus courante pour l'implémenter efficacement.

Les implémentations sur tableau classique présentent un déséquilibre de complexité :

**Tableau non trié** : l'insertion en fin de tableau s'effectue en `O(1)`, mais la recherche de l'élément prioritaire impose un parcours complet en `O(n)`.

**Tableau trié** : la lecture et l'extraction du sommet s'effectuent en `O(1)`, mais chaque insertion nécessite de décaler les éléments en `O(n)`.

Le **tas binaire** fournit un compromis efficace : l'élément le plus prioritaire reste accessible en `O(1)`, tandis que l'insertion et l'extraction s'exécutent en `O(log n)`.

---

### 4.2 Tas binaire (*Min-Heap* / *Max-Heap*) : représentation implicite en tableau

Un **tas binaire** (*Binary Heap*) est un **arbre binaire** (structure hiérarchique où chaque nœud possède au plus deux enfants) respectant deux règles permanentes :

**Arbre binaire presque complet** : tous les niveaux sont entièrement remplis, à l'exception éventuelle du dernier qui est rempli de gauche à droite sans espace vide.

**Propriété d'ordre du tas** : dans un **Max-Heap**, chaque parent est supérieur ou égal à ses enfants (le maximum se trouve à la **racine**, le nœud situé au sommet) ; dans un **Min-Heap**, chaque parent est inférieur ou égal à ses enfants (le minimum se trouve à la racine). Aucun ordre n'est imposé entre l'enfant gauche et l'enfant droit.

```mermaid
graph TD
    N0["50 (idx 0)"] --> N1["30 (idx 1)"]
    N0 --> N2["40 (idx 2)"]
    N1 --> N3["15 (idx 3)"]
    N1 --> N4["10 (idx 4)"]
    N2 --> N5["20 (idx 5)"]
```

Parce que l'arbre est presque complet, un parcours niveau par niveau remplit le tableau (à partir de l'indice `0`) sans aucun vide, ce qui évite tout pointeur et garantit l'exactitude des formules d'indices. Pour un nœud à l'indice `i`, son parent se trouve à `(i - 1) // 2`, son enfant gauche à `2 * i + 1` et son enfant droit à `2 * i + 2`. Sur la **Figure 6**, le nœud `30` (indice `1`) a ainsi pour parent `(1 - 1) // 2 = 0` (`50`), pour enfant gauche `2 * 1 + 1 = 3` (`15`) et pour enfant droit `2 * 1 + 2 = 4` (`10`).

```mermaid
flowchart LR
    subgraph TAB["Représentation implicite en tableau (indices 0 à 5)"]
        T0["idx 0 : 50"] --- T1["idx 1 : 30"] --- T2["idx 2 : 40"] --- T3["idx 3 : 15"] --- T4["idx 4 : 10"] --- T5["idx 5 : 20"]
    end
```

*Figure 6 : Exemple d'un Max-Heap et sa représentation implicite en tableau.*

---

### 4.3 Opérations fondamentales : insertion, extraction (`O(log n)`) et construction *Heapify* (`O(n)`)

Les opérations sur un tas s'appuient sur deux réajustements locaux le long d'une branche de l'arbre.

**Insertion (*Sift-Up*).** La nouvelle valeur est d'abord ajoutée à la fin du tableau afin de préserver la forme presque complète, puis elle remonte par échanges successifs avec son parent tant qu'elle est plus prioritaire que lui. Sur la **Figure 6**, insérer `45` à l'indice `6` (enfant droit de `40`) entraîne un échange avec `40` (indice `2`), puis l'arrêt sous `50` (indice `0`). Le nombre d'échanges étant limité par la hauteur de l'arbre, le coût est en `O(log n)`.

```pseudocode
Procédure SiftUp(T, i)
Début
    TantQue i > 0 et T[i] > T[(i - 1) // 2] Faire
        Échanger T[i] et T[(i - 1) // 2]
        i <- (i - 1) // 2
    FinTantQue
Fin
```

**Extraction du sommet (*Sift-Down*).** Après récupération de la racine (indice `0`), le dernier élément du tableau est déplacé à l'indice `0` pour conserver la structure compacte, puis il redescend par échanges successifs avec le plus prioritaire de ses deux enfants jusqu'à rétablir la propriété du tas. Choisir le plus prioritaire est indispensable : dans un Max-Heap, faire remonter le plus petit des deux enfants casserait aussitôt la règle du tas par rapport à l'autre enfant. Sur la **Figure 6**, extraire `50` place `20` (indice `5`) à la racine ; `20` s'échange alors avec `40` (le plus grand entre `30` et `40`) pour retrouver une position valide. La complexité est également en `O(log n)`.

```pseudocode
Procédure SiftDown(T, i, n)
Début
    TantQue 2 * i + 1 < n Faire
        g <- 2 * i + 1 ; d <- 2 * i + 2
        max_idx <- g
        Si d < n et T[d] > T[g] Alors max_idx <- d FinSi
        Si T[i] >= T[max_idx] Alors Arrêter FinSi
        Échanger T[i] et T[max_idx]
        i <- max_idx
    FinTantQue
Fin
```

**Construction sur place (*Heapify*).**
Construire un tas à partir d'un tableau quelconque par `n` insertions successives coûte `O(n log n)`. L'algorithme de Floyd (**Heapify**) construit le tas sur place en `O(n)` [1] : il parcourt, de la fin vers le début, les nœuds qui ont au moins un enfant, du dernier parent (`n // 2 - 1`) jusqu'à la racine (`0`), en appliquant *Sift-Down* à chacun. On démarre à `n // 2 - 1` parce que les éléments situés aux indices `n // 2` à `n - 1` sont des **feuilles** (nœuds sans enfant), qui forment déjà des sous-tas valides d'un seul élément. La complexité reste linéaire car la moitié des nœuds sont des feuilles (aucune descente), un quart ne descendent au plus que d'un niveau, et seule la racine peut parcourir toute la hauteur.

---

### 4.4 Applications : tri par tas (*Heapsort*), ordonnancement système, algorithme de Dijkstra

Le tas binaire intervient dans plusieurs algorithmes fondamentaux :

**Tri par tas (*Heapsort*)** : le tableau est d'abord transformé en Max-Heap en `O(n)`. À chaque étape, le maximum en `0` est échangé avec le dernier élément de la zone non triée, puis la taille active du tas est réduite de `1` avant d'appliquer un *Sift-Down* à la racine. Ce tri garantit une complexité en `O(n log n)` même dans le pire cas, directement dans le tableau d'origine, sans mémoire supplémentaire (`O(1)`).

**Ordonnancement système** : le noyau d'un système d'exploitation utilise des files de priorité pour allouer le processeur en priorité aux processus critiques ou temps réel avant les tâches d'arrière-plan.

**Algorithme de Dijkstra** : pour calculer le plus court chemin dans un graphe pondéré à poids positifs comptant `V` sommets et `E` arêtes, l'algorithme extrait à chaque étape le sommet non visité le plus proche de la source. L'usage d'un **Min-Heap** réduit chaque extraction et chaque mise à jour de distance à `O(log V)`, ramenant la complexité globale de `O(V²)` (avec un tableau classique) à `O((V + E) log V)` [1, 2], un gain décisif sur les graphes où chaque sommet a peu de liaisons, comme les réseaux routiers.

---

## 5. Tables de hachage

### 5.1 Principe du hachage et propriétés d'une bonne fonction de hachage

Une **table de hachage** associe des **clés** à des **valeurs** (un identifiant unique associé à une donnée, comme un matricule associé à un dossier) afin d'offrir une recherche, une insertion et une suppression en `O(1)` en moyenne, sans nécessiter de tri ni de parcours linéaire.

Son principe consiste à convertir chaque clé en un indice de tableau à l'aide d'une **fonction de hachage** `h(cle)` suivie d'un modulo sur la taille `m` du tableau : `indice = h(cle) mod m`. Par exemple, une clé textuelle comme `"Alice"` est d'abord transformée en entier à partir des codes de ses caractères, puis réduite par `mod m` pour obtenir sa case. Le choix de `m` — souvent un nombre premier ou une puissance de `2` associée à une fonction qui disperse bien les valeurs — aide aussi à éviter que les clés se concentrent sur les mêmes cases.

Une fonction de hachage efficace doit respecter trois propriétés :

**Stable** : une même clé produit toujours le même indice.

**Rapide à calculer** : l'évaluation de `h(cle)` doit rester négligeable devant un parcours linéaire.

**Répartition uniforme** : les clés doivent être réparties équitablement entre les cases pour éviter qu'elles s'entassent au même endroit.

---

### 5.2 Gestion des collisions : chaînage séparé vs adressage ouvert

Comme il existe bien plus de clés possibles que de cases `m` dans le tableau, deux clés distinctes peuvent produire le même indice : c'est une **collision**. Par exemple, avec `m = 7` et `h(k) = k mod 7`, les clés `10` et `17` mènent toutes deux à l'indice `3`.

Deux stratégies principales permettent de résoudre les collisions [1] :

**Le chaînage séparé (*Separate Chaining*)** : chaque case du tableau pointe vers une courte liste chaînée regroupant les éléments ayant le même indice. Les clés `10` et `17` sont ainsi stockées dans la liste associée à la case `3`.

```mermaid
flowchart LR
    subgraph CS["Chaînage séparé — m = 7, h(k) = k mod 7 (clés : 14, 10, 17)"]
        S0["idx 0"] --> V14["14"]
        S1["idx 1"] --> SN1["NIL"]
        S2["idx 2"] --> SN2["NIL"]
        S3["idx 3"] --> V10["10"] --> V17["17"]
        S4["idx 4"] --> SN4["NIL"]
        S5["idx 5"] --> SN5["NIL"]
        S6["idx 6"] --> SN6["NIL"]
    end
```

**L'adressage ouvert (*Open Addressing*)** : toutes les paires clé-valeur sont stockées directement dans le tableau, sans liste chaînée. Si la case cible est occupée, une autre case libre est recherchée selon l'une des trois règles de sondage classiques : le **sondage linéaire** (`+1, +2, +3...`), favorable au cache CPU car les accès restent proches en mémoire mais sujet au regroupement en blocs compacts (*clustering*, où une zone occupée capte de nouvelles clés et allonge les recherches suivantes) ; le **sondage quadratique** (`+1², +2², +3²...`), qui espace progressivement les sauts pour limiter ce regroupement local ; et le **double hachage**, qui calcule un pas propre à chaque clé via une seconde fonction `h2(cle)` afin de réduire fortement le *clustering*.

```mermaid
flowchart LR
    subgraph AO["Adressage ouvert (sondage linéaire) — m = 7, h(k) = k mod 7"]
        O0["idx 0 : 14"] --- O1["idx 1 : _"] --- O2["idx 2 : _"] --- O3["idx 3 : 10"] --- O4["idx 4 : 17"] --- O5["idx 5 : _"] --- O6["idx 6 : _"]
        O3 -. "collision : +1" .-> O4
    end
```

*Figure 7 : Gestion d'une collision (`10` et `17`) par chaînage séparé et par sondage linéaire.*

En adressage ouvert, la suppression est plus délicate qu'en chaînage séparé : sur la **Figure 7**, si l'on effaçait `10` en laissant la case `3` vide, une recherche ultérieure de `17` (pourtant présent en case `4`) s'arrêterait en case `3` et conclurait à tort que `17` est absent. On remplace donc la valeur retirée par un marqueur « supprimé » (*tombstone*) qui indique au sondage de poursuivre sa recherche.

```pseudocode
Fonction Rechercher(T, cle, m)
Début
    idx <- h(cle) mod m
    Pour k de 0 à m - 1 Faire
        pos <- (idx + k) mod m
        Si T[pos] = VIDE Alors Retourner NonTrouvé FinSi
        Si T[pos] != SUPPRIME et T[pos].cle = cle Alors Retourner T[pos].valeur FinSi
    FinPour
    Retourner NonTrouvé
Fin
```

Le **Tableau 2** compare ces deux stratégies.

| Critère | Chaînage séparé | Adressage ouvert |
| :--- | :--- | :--- |
| **Mémoire utilisée** | Surcoût des pointeurs des listes | Stockage intégral dans le tableau (sans pointeur) |
| **Cache CPU** | Moyen (nœuds dispersés en mémoire) | **Très bon** (notamment en sondage linéaire) |
| **Suppression d'une clé** | Directe (retrait d'un nœud) | Délicate (nécessite un marqueur « supprimé » pour préserver le sondage) |
| **Tolérance au remplissage** | Supporte un facteur de charge `> 1` | Doit rester inférieur à ~`0,7` |

*Tableau 2 : Comparaison entre chaînage séparé et adressage ouvert.*

---

### 5.3 Facteur de charge, dégradation des performances et redimensionnement dynamique (*Rehashing*)

Les performances d'une table de hachage dépendent de son **facteur de charge** `α = n / m`, où `n` est le nombre d'éléments stockés et `m` la taille du tableau. En chaînage séparé, chaque case contient en moyenne `α` éléments, ce qui donne un temps de recherche moyen en `O(1 + α)` [1]. Tant que `α` reste limité, les collisions sont rares et les opérations s'exécutent en `O(1)`. Lorsque `α` devient trop élevé (ou si la fonction de hachage répartit mal les clés), les chaînes s'allongent et la complexité se dégrade jusqu'à `O(n)` dans le pire cas.

Pour maintenir des accès en `O(1)`, la table recourt au **redimensionnement dynamique** (*Rehashing*) :

**Détection du seuil critique** : dès que `α` dépasse une limite fixée (par exemple `0,75` pour `HashMap` en Java ou `2/3` pour `dict` en Python), un nouveau tableau deux fois plus grand est alloué.

**Recalcul des indices** : chaque élément existant doit être réinséré selon son nouvel indice `h(cle) mod nouvelle_taille`. Une copie directe aux mêmes indices casserait en effet les recherches, puisque doubler `m` modifie le résultat du modulo.

Même si un redimensionnement coûte ponctuellement `O(n)`, le doublement de capacité rend cette opération de plus en plus rare. Sur l'ensemble des insertions, le coût moyen reste donc en **`O(1)` amorti**.

---

### 5.4 Applications pratiques (indexation, caches, dictionnaires)

La table de hachage est l'une des structures les plus utilisées en développement logiciel et dans les systèmes de gestion de données :

**Dictionnaires et ensembles natifs** : `dict` et `set` en Python, `Map` et `Set` en JavaScript ou `HashMap` en Java reposent sur des tables de hachage.

**Index de hachage en bases de données** : ils accélèrent les requêtes d'égalité exacte (`WHERE matricule = 'ETU-4092'`), tandis que les requêtes par intervalle (`BETWEEN`) restent confiées à des arbres B (*B-Trees*), car le hachage ne conserve pas l'ordre des clés (deux clés proches comme `100` et `101` étant envoyées vers des indices sans rapport d'ordre).

**Caches mémoire et suppression des doublons** : conservation des résultats déjà calculés pour ne pas les refaire (*memoization*), comptage de fréquences et élimination de doublons en un seul passage `O(n)`.

---

## 6. Synthèse comparative

### 6.1 Tableau récapitulatif des complexités

Le **Tableau 3** récapitule les complexités en temps et en espace des structures étudiées, avec le tableau dynamique comme référence.

| Structure | Recherche ou accès | Insertion | Suppression | Espace mémoire | Point fort principal |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Tableau dynamique** (rappel) | Accès : `O(1)` <br> Recherche : `O(n)` | Fin : `O(1)` amorti <br> Milieu : `O(n)` | Fin : `O(1)` <br> Milieu : `O(n)` | `O(n)` | Accès direct par indice et bon cache CPU |
| **Liste doublement chaînée** | `O(n)` | Extrémités : `O(1)` | Nœud connu : `O(1)` | `O(n)` (+2 pointeurs) | Ajout et retrait en `O(1)` aux extrémités ou sur référence |
| **Liste à sauts** | `O(log n)` en moyenne <br> (`O(n)` au pire) | `O(log n)` en moyenne | `O(log n)` en moyenne | `O(n)` | Données triées sans réorganiser d'arbre |
| **Liste déroulée** | `O(n)` (constante réduite) | `O(1)` (à `B` fixé) | `O(1)` (à `B` fixé) | `O(n)` (1 pointeur / `B` éléments) | Parcours séquentiel rapide et bonne exploitation du cache CPU |
| **Buffer circulaire / Deque** | Extrémités : `O(1)` | Extrémités : `O(1)` | Extrémités : `O(1)` | `O(n)` (fixe si buffer) | Flux continu sans décalage ni réallocation |
| **Tas binaire (File de priorité)** | Sommet : `O(1)` <br> Autre valeur : `O(n)` | `O(log n)` | Extraction sommet : `O(log n)` | `O(n)` (sans pointeur) | Accès immédiat et extraction rapide de l'élément prioritaire |
| **Table de hachage** | `O(1)` en moyenne <br> (`O(n)` au pire) | `O(1)` amorti <br> (`O(n)` au pire) | `O(1)` en moyenne <br> (`O(n)` au pire) | `O(n)` | Accès quasi instantané par clé |

*Tableau 3 : Synthèse comparative des complexités en temps et en mémoire.*

### 6.2 Critères de choix d'une structure selon le problème

Le **Tableau 4** synthétise la structure à privilégier selon la contrainte dominante du problème étudié.

| Besoin principal | Structure recommandée | Justification |
| :--- | :--- | :--- |
| Accéder à une donnée par sa clé sans besoin d'ordre | **Table de hachage** | Recherche, insertion et suppression en `O(1)` en moyenne |
| Maintenir des données triées avec mises à jour fréquentes | **Liste à sauts** | Opérations en `O(log n)` en moyenne et parcours dans l'ordre sans réorganiser d'arbre |
| Extraire systématiquement le minimum ou le maximum | **Tas binaire** (file de priorité) | Lecture du sommet en `O(1)` et extraction/insertion en `O(log n)` sans pointeur |
| Gérer un flux FIFO de taille fixe ou des accès aux deux extrémités | **Buffer circulaire** ou **Deque** | Opérations en `O(1)` aux extrémités sans décalage ni agrandissement |
| Insérer ou supprimer fréquemment sur un nœud déjà repéré | **Liste doublement chaînée** ou **Liste déroulée** | Mise à jour locale en `O(1)` ; préférer la liste déroulée si le cache CPU est critique |

*Tableau 4 : Guide de choix d'une structure de données selon le problème.*

---

## 7. Conclusion

À la question posée en introduction, l'étude de ces quatre familles apporte une réponse claire : maintenir des opérations efficaces à grande échelle ne repose pas sur une structure universelle, mais sur le bon accord entre l'organisation des données en mémoire et les opérations les plus fréquentes du problème. Chaque structure fait ainsi un compromis entre vitesse des opérations, place occupée en mémoire et usage du cache CPU.

Remplacer une file naïve par un buffer circulaire, un tableau trié par un tas binaire ou une recherche linéaire par une table de hachage permet souvent de réduire la complexité d'un algorithme de `O(n²)` à `O(n log n)` ou `O(n)`. Ces structures constituent ainsi le socle direct des algorithmes sur les graphes (pile pour DFS, file pour BFS, tas binaire pour Dijkstra), de l'optimisation et des systèmes de bases de données.

---

## 8. Références bibliographiques

1. **Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C.** (2022). *Introduction to Algorithms* (4e éd., Chapitres 6, 10 et 11 : tas binaires, listes et tables de hachage). MIT Press. *(Édition française de la 3e éd. : Algorithmique, Dunod).*
2. **Sedgewick, R., & Wayne, K.** (2011). *Algorithms* (4e éd., Chapitres 1, 2 et 3 : piles/files, files de priorité et tables de symboles). Addison-Wesley Professional.
3. **Pugh, W.** (1990). Skip Lists: A Probabilistic Alternative to Balanced Trees. *Communications of the ACM*, 33(6), 668–676.
4. **Ajavon, E. A.** (2026). *Algorithmique avancée (M1021) — Support de cours (Master IT)*. ASCENCIA KEYCE, Campus de Lomé.
