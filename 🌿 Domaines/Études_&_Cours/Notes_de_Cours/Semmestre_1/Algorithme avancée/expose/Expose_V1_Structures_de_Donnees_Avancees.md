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

En algorithmique, la performance d'un programme ne dépend pas uniquement de la logique de calcul, mais aussi de la manière dont les données sont organisées en mémoire. Si les structures de base tableaux et listes simplement chaînées suffisent pour des traitements élémentaires, elles montrent vite leurs limites en complexité temporelle et spatiale dès que les volumes augmentent ou que certaines opérations (recherche rapide, extraction de priorité, parcours bidirectionnel) deviennent critiques.

Les **structures de données avancées** répondent à cet enjeu en optimisant ces opérations clés, qui constituent la base des domaines comme les algorithmes de graphes, l'optimisation et les bases de données. Cet exposé présente quatre familles essentielles : les **listes chaînées avancées**, les **piles et files optimisées**, les **tas et files de priorité**, et les **tables de hachage**.

---

## 2. Listes chaînées avancées

### 2.1 Listes doublement chaînées et listes circulaires

Les listes simplement chaînées manquent de souplesse : leur parcours linéaire et à sens unique oblige à avancer maillon par maillon depuis le début, sans jamais pouvoir sauter d'étapes ni revenir en arrière. Pour contourner cette limite, on utilise souvent deux variantes plus flexibles :
**La liste doublement chaînée** : Chaque maillon possède deux pointeurs au lieu d'un — un vers le `suivant` et un vers le `precedent`. Ce double lien permet de naviguer librement dans les deux sens, comme avec les boutons _Précédent_ et _Suivant_ d'un navigateur web. Surtout, si l'on se trouve déjà sur un maillon, on peut le supprimer instantanément en **O(1)** en reliant directement son voisin de gauche à celui de droite, sans reparcourir toute la liste. C'est pourquoi les caches mémoire l'utilisent pour éjecter rapidement les données les moins récentes.
**La liste circulaire** : Ici, le dernier maillon ne pointe pas vers le vide (`NULL`), mais boucle directement sur le premier. La chaîne forme ainsi un anneau continu, idéal dès qu'un programme doit faire défiler des éléments en boucle : une playlist en mode répétition, le tour de jeu dans un jeu de plateau ou un système d'exploitation qui partage le temps processeur à tour de rôle entre les applications.

---
```mermaid
graph LR
    subgraph "Liste doublement chaînée"
        N1["Maillon A"] <--> N2["Maillon B"] <--> N3["Maillon C"]
    end
```

*Figure 1 : Principe d'une liste doublement chaînée avec liens aller et retour.*

### 2.2 Listes à sauts (*Skip Lists*) : recherche probabiliste en `O(log n)`

Même lorsque les éléments d'une liste chaînée sont triés, la recherche reste lente : sans index comme dans un tableau, il est impossible de sauter directement au milieu pour faire une recherche dichotomique, ce qui impose un parcours linéaire en **O(n)**. La **liste à sauts** (_Skip List_), inventée par William Pugh en 1990, contourne cette limite en superposant des « voies rapides » au-dessus de la liste de base.

On peut la comparer à un réseau ferroviaire reliant plusieurs villes :

- **Le niveau 0 (train omnibus)** : situé tout en bas, il contient l'intégralité des maillons triés et s'arrête à chaque valeur.
- **Les niveaux supérieurs (trains express)** : ils ne desservent que certains maillons clés et permettent de franchir plusieurs éléments d'un seul bond.

```text
Niveau 2 :  TETE ------------------------------------------> [ 19 ] -----------------> NIL
Niveau 1 :  TETE -------------> [ 7 ] ---------------------> [ 19 ] ---------> [ 25 ] -> NIL
Niveau 0 :  TETE -> [ 3 ] ----> [ 7 ] ----> [ 12 ] --------> [ 19 ] -> [ 21 ] -> [ 25 ] -> NIL
```

*Figure 2 : Exemple d'une Skip List à 3 niveaux pour chercher la valeur 19.*


Comment fonctionne la recherche ?

On démarre toujours tout à gauche, sur la ligne express la plus haute :

- **Pour trouver `19`** : depuis la `TETE` au niveau 2, le premier arrêt est directement `19`. La valeur est trouvée en un seul saut.
- **Pour trouver `12`** : au niveau 2, on voit que `19` dépasse la cible. On descend alors d'un étage (niveau 1) pour avancer jusqu'à `7`. Comme l'arrêt suivant (`19`) est encore trop grand, on redescend au niveau 0 et l'on avance d'un seul pas jusqu'à `12`.

Comment sont créées les voies express ?

Plutôt que d'appliquer des règles complexes de rééquilibrage (comme dans les arbres binaires), la liste à sauts s'appuie sur le hasard :

1. Tout nouveau maillon est d'abord inséré au **niveau 0**.
2. On lance ensuite une pièce virtuelle à **pile ou face** : tant qu'elle tombe sur « pile », on ajoute un étage supérieur au maillon.

En moyenne, la moitié des maillons monte au niveau 1, un quart au niveau 2, un huitième au niveau 3, et ainsi de suite. Cette approche probabiliste garantit une recherche, une insertion et une suppression en **O(log n)** en moyenne, tout en restant très simple à programmer. C'est d'ailleurs pour cette efficacité que la base de données **Redis** l'utilise pour gérer ses ensembles triés (_Sorted Sets_).

---
### 2.3 Listes déroulées (*Unrolled Linked Lists*) et optimisation du cache CPU

Les listes chaînées classiques posent deux problèmes matériels importants : chaque élément exige son propre pointeur en mémoire, et les maillons dispersés partout en RAM pénalisent le cache du processeur. La **liste déroulée** (_Unrolled Linked List_) résout cette contrainte en logeant un **petit tableau** (par exemple de 4 à 16 éléments) à l'intérieur de chaque maillon.

```text
+--------------------+      +--------------------+      +--------------------+
| nb: 3              |      | nb: 2              |      | nb: 3              |
| [ 4 | 8 | 11 | _ ] | ---> | [ 15 | 20 | _ | _ ]| ---> | [ 23 | 30 | 34 | _ ]| ---> NIL
+--------------------+      +--------------------+      +--------------------+
```

*Figure 3 : Liste déroulée où chaque maillon stocke un petit tableau de capacité 4.*

Quels sont les avantages concrets ?

- **Réduction de l'empreinte mémoire** : on ne stocke qu'un seul pointeur pour tout un bloc d'éléments au lieu d'un pointeur par valeur.
- **Exploitation du cache CPU** : dès que le processeur lit la première case d'un maillon, il charge d'un seul coup les valeurs voisines du petit tableau dans sa mémoire cache rapide, ce qui accélère nettement le parcours.

Si un petit tableau vient à déborder lors d'une insertion, on le coupe simplement en deux maillons voisins pour garder des ajouts locaux en **O(1)**. C'est une approche très efficace pour gérer de gros tampons séquentiels, comme le texte dans un éditeur ou des flux de données.

---

### 2.4 Analyse comparative des complexités et cas d'usage

Le **Tableau 1** résume les performances et les cas d'usage des différentes variantes de listes chaînées.

| Structure | Recherche d'une valeur | Ajout en tête | Suppression (maillon déjà trouvé) | Mémoire et cache CPU | Cas d'usage typique |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Liste simple** | **O(n)** | **O(1)** | **O(n)** (il faut retrouver le précédent) | 1 pointeur par maillon, cache faible | Piles simples, listes de voisins |
| **Liste doublement chaînée** | **O(n)** | **O(1)** | **O(1)** | 2 pointeurs par maillon, cache faible | Historique navigation, cache LRU |
| **Liste circulaire** | **O(n)** | **O(1)** | **O(1)** (si double lien) | Identique sans fin `NIL` | Partage de temps CPU, boucles |
| **Skip List** | **O(log n)** en moyenne | **O(log n)** en moyenne | **O(log n)** en moyenne | Plusieurs étages de pointeurs | Index triés en mémoire (Redis) |
| **Unrolled Linked List** | **O(n)** (constante bien plus faible) | **O(1)** | **O(1)** dans le bloc | **Peu de pointeurs, très bon cache** | Éditeurs de texte, gros blocs |

*Tableau 1 : Comparaison des listes chaînées classiques et avancées.*

---

## 3. Piles et files optimisées

### 3.1 Rappels LIFO / FIFO et limites des implémentations naïves

Avant d'optimiser ces deux structures, rappelons leur règle d'accès :

- **La pile (LIFO, _Last-In, First-Out_)** : dernier entré, premier sorti, comme une pile d'assiettes. Sur un tableau, tout se passe à droite (en fin de tableau), donc empiler et dépiler prennent **O(1)**.
- **La file (FIFO, _First-In, First-Out_)** : premier entré, premier sorti, comme une file d'attente devant un guichet.

Pourquoi une file naïve sur tableau pose-t-elle problème ?

Lorsque les nouveaux arrivants s'ajoutent à droite et que l'élément tout à gauche (en case `0`) sort, deux impasses apparaissent :

- **Décalage coûteux en O(n)** : si l'on fait avancer tous les éléments restants d'une case vers la gauche pour boucher le trou en `0`, chaque retrait oblige à recopier toute la file.
- **Gaspillage des cases libérées** : si l'on se contente de déplacer l'indice de départ vers la droite sans rien décaler, les cases libérées à gauche restent inutilisables et l'on bute vite sur la fin du tableau.

---

### 3.2 Buffer circulaire (*Ring Buffer*) : file bornée en `O(1)` sans réallocation

Pour supprimer ces décalages en **O(n)** sans gaspiller de mémoire, le **buffer circulaire** (_Ring Buffer_) replie logiquement un tableau de capacité fixe `N` sur lui-même : la dernière case `N - 1` rejoint directement la case `0` grâce au modulo (`(indice + 1) mod N`).

On pilote l'anneau avec trois variables : `tete` (prochaine case à lire), `queue` (prochaine case libre où écrire) et `taille` (nombre d'éléments présents pour distinguer une file pleine d'une file vide).

```text
Tableau de capacité N = 5 (tete = 3, queue = 1, taille = 3) :
Indices :    [ 0 ]   [ 1 ]   [ 2 ]   [ 3 ]   [ 4 ]
Contenu :    [ D ]   [ _ ]   [ _ ]   [ B ]   [ C ]
                       ^               ^
                     queue            tete
Ordre FIFO : B (case 3) -> C (case 4) -> D (case 0)
```

*Figure 4 : Représentation d'un buffer circulaire après plusieurs ajouts et retraits.*

Comment fonctionnent l'insertion et l'extraction ?

1. **Enfiler une valeur `x`** : si `taille < N`, on écrit `x` à l'indice `queue`, puis on avance `queue = (queue + 1) mod N` et on incrémente `taille`. Sur la **Figure 4**, le prochain ajout s'écrit en case `1`, et `queue` passe en case `2`.
2. **Défiler une valeur** : si `taille > 0`, on lit l'élément en `tete`, puis on avance `tete = (tete + 1) mod N` et on décrémente `taille`. Sur la **Figure 4**, on lit `B` en case `3`, et `tete` passe en case `4`.

Toutes les opérations restent garanties en **O(1)** strict, sans aucune copie ni réallocation mémoire. C'est la structure de référence pour les flux continus comme les tampons audio/vidéo, les cartes réseau ou les buffers clavier.

---

### 3.3 File à double extrémité (*Deque*)

Une **Deque** (_Double-Ended Queue_) étend le principe de la file en autorisant l'ajout et le retrait **aux deux extrémités** (début et fin) en **O(1)**. Elle réunit ainsi les usages d'une pile et d'une file dans une même structure, implémentée soit par un buffer circulaire capable de reculer `tete`, soit par des blocs chaînés comme `collections.deque` en Python.

On l'utilise notamment dans trois cas concrets :

- **Historique d'annulation borné (Ctrl+Z)** : on empile les nouvelles actions à droite ; dès que la limite est atteinte, on jette la plus ancienne à gauche en **O(1)**.
- **Fenêtre glissante** : pour suivre un maximum ou une moyenne sur les `k` dernières mesures d'un capteur, on ajoute les nouvelles valeurs d'un côté et l'on retire les plus vieilles de l'autre.
- **Vol de tâches (_Work Stealing_) entre processeurs** : chaque cœur travaille sur le bout de sa propre Deque, tandis qu'un cœur disponible vient prendre une tâche en attente à l'extrémité opposée sans conflit.

---

### 3.4 Optimisations algorithmiques : pile avec `min`/`max` en `O(1)` et file à deux piles

Deux astuces simples permettent d'ajouter des capacités en **O(1)** à partir de piles ordinaires :

- **Pile avec lecture du minimum en O(1)** : chercher la plus petite valeur d'une pile en la parcourant coûte **O(n)**. Pour l'obtenir en **O(1)**, on maintient en parallèle une **pile auxiliaire** synchronisée qui enregistre le minimum courant à chaque étage : à chaque `empiler(x)`, on empile `min(x, sommet_aux)` dans la pile auxiliaire, et à chaque `depiler()`, on dépile les deux piles ensemble.
- **File FIFO simulée avec deux piles (`Entree` et `Sortie`)** : si l'on ne dispose que de piles, on peut reproduire une file efficace en deux étapes :
  1. **Enfiler** : on empile chaque nouvel élément dans `Entree` en **O(1)**.
  2. **Défiler** : on dépile depuis `Sortie`. Si `Sortie` est vide, on transfère tous les éléments de `Entree` vers `Sortie`, ce qui inverse leur ordre et replace le plus ancien au sommet.

Même si le transvasement ponctuel coûte **O(n)** quand `Sortie` se vide, chaque élément n'est transféré d'une pile à l'autre qu'une seule fois dans toute sa durée de vie. Le coût moyen reste donc en **O(1) amorti**.

---

## 4. Tas et files de priorité

### 4.1 Concept de file de priorité vs file classique

Contrairement à une file FIFO classique qui sert les éléments par ordre d'arrivée, une **file de priorité** fait toujours sortir l'élément ayant la priorité la plus élevée (ou la plus faible selon le besoin). C'est exactement le fonctionnement du tri aux urgences d'un hôpital : un patient en urgence vitale passe avant une personne arrivée plus tôt pour une blessure légère.

Pourquoi un tableau classique ne suffit-il pas ?

- **Tableau non trié** : l'insertion en fin de tableau est immédiate en **O(1)**, mais retrouver le plus prioritaire impose un balayage complet en **O(n)**.
- **Tableau maintenu trié** : lire et extraire l'élément le plus prioritaire en bout de tableau prend **O(1)**, mais chaque insertion oblige à décaler les éléments pour préserver le tri en **O(n)**.

Le **tas binaire** offre le meilleur compromis : l'élément le plus prioritaire reste lisible en **O(1)**, tandis que l'insertion et l'extraction descendent à **O(log n)**.

---

### 4.2 Tas binaire (*Min-Heap* / *Max-Heap*) : représentation implicite en tableau

Un **tas binaire** (_Binary Heap_) est un arbre binaire soumis à deux règles strictes :

- **Arbre binaire presque complet** : tous les niveaux sont remplis, et le dernier niveau se remplit toujours de gauche à droite sans laisser aucun trou.
- **Propriété d'ordre du tas** : dans un **Max-Heap**, chaque parent est supérieur ou égal à ses deux enfants (le maximum est toujours à la racine). Dans un **Min-Heap**, chaque parent est inférieur ou égal à ses enfants (le minimum est à la racine). Contrairement à un arbre binaire de recherche, aucun ordre n'est imposé entre l'enfant de gauche et l'enfant de droite.

Parce que l'arbre ne comporte aucun trou, il n'a besoin d'aucun pointeur : on le stocke directement à plat dans un tableau en partant de l'indice `0`. Pour un nœud à l'indice `i`, ses voisins se calculent instantanément :

- **Parent** : `(i - 1) // 2`
- **Enfant gauche** : `2 * i + 1`
- **Enfant droit** : `2 * i + 2`

```mermaid
graph TD
    N0["50 (idx 0)"] --> N1["30 (idx 1)"]
    N0 --> N2["40 (idx 2)"]
    N1 --> N3["15 (idx 3)"]
    N1 --> N4["10 (idx 4)"]
    N2 --> N5["20 (idx 5)"]
```

```text
Tableau correspondant :  [ 50 | 30 | 40 | 15 | 10 | 20 ]
Indices :                   0    1    2    3    4    5
```

*Figure 5 : Exemple d'un Max-Heap et son stockage exact en tableau sans pointeurs.*

---

### 4.3 Opérations fondamentales : insertion, extraction (`O(log n)`) et construction *Heapify* (`O(n)`)

Toutes les manipulations du tas reposent sur deux mouvements locaux le long d'une branche de l'arbre.

Comment insérer un élément ? (Remontée / _Sift-Up_)

1. On ajoute la nouvelle valeur à la toute fin du tableau pour conserver l'arbre sans trou.
2. On la fait ensuite **remonter** en l'échangeant avec son parent tant qu'elle est plus prioritaire que lui.

Sur la **Figure 5**, si l'on insère `45` en case `6` (enfant droit de `40`), `45` dépasse son parent `40` (case `2`) : ils s'échangent, puis `45` reste sous `50` (case `0`). Le coût maximal correspond à la hauteur de l'arbre, soit **O(log n)**.

Comment extraire le sommet ? (Descente / _Sift-Down_)

1. On récupère la racine en case `0` (le maximum ou le minimum).
2. On déplace le **dernier élément** du tableau en case `0` pour combler le vide sans casser la structure.
3. On le fait **redescendre** en l'échangeant avec le plus prioritaire de ses deux enfants jusqu'à rétablir l'ordre du tas.

Sur la **Figure 5**, si l'on retire `50`, on place `20` (case `5`) à la racine ; `20` est inférieur à ses enfants `30` et `40`, donc il s'échange avec `40` pour retrouver une position valide. Là encore, la descente ne dépasse pas la hauteur de l'arbre, soit **O(log n)**.

Comment construire un tas depuis un tableau quelconque ? (_Heapify_)

Insérer `n` valeurs une par une dans un tas vide prendrait **O(n log n)**. L'algorithme de Floyd (**Heapify**) construit le tas directement sur place en **O(n)** : on part du dernier nœud parent (au milieu du tableau) et l'on remonte jusqu'à la case `0` en appliquant une descente (_Sift-Down_) sur chacun. La complexité tombe à **O(n)** car la moitié des éléments sont tout en bas de l'arbre (aucune descente), un quart ne peuvent descendre que d'un niveau, et seule la racine peut traverser toute la hauteur.

---

### 4.4 Applications : tri par tas (*Heapsort*), ordonnancement système, algorithme de Dijkstra

Le tas binaire sert de socle à de nombreux algorithmes rapides :

- **Tri par tas (_Heapsort_)** : on transforme le tableau en Max-Heap en **O(n)**, puis on extrait le maximum `n` fois vers la fin du tableau. On obtient un tri en **O(n log n)** garanti même dans le pire cas, directement sur place (**O(1)** de mémoire supplémentaire).
- **Ordonnanceur du système d'exploitation** : une file de priorité permet au noyau de toujours confier le processeur aux tâches les plus critiques (audio temps réel, entrées clavier) avant les traitements de fond (mises à jour, indexation).
- **Algorithme de Dijkstra** : pour trouver le plus court chemin dans un graphe pondéré, Dijkstra sélectionne à chaque tour le sommet non visité le plus proche de la source. Avec un **Min-Heap**, cette sélection passe de **O(V)** à **O(log V)** par sommet extrait, ce qui rend le calcul d'itinéraires GPS viable sur des millions de routes.

---

## 5. Tables de hachage

### 5.1 Principe du hachage et propriétés d'une bonne fonction de hachage

Pour retrouver une fiche dans un annuaire de 100 000 contacts sans trier les données ni tout parcourir, la **table de hachage** associe chaque **clé** (ex. `"Alice"`) à une **valeur** et y accède en **O(1)** en moyenne.

Son principe consiste à transformer la clé en un indice de tableau à l'aide d'une **fonction de hachage** `h(cle)` suivie d'un modulo sur la taille `m` du tableau : `indice = h(cle) mod m`.

Pour garantir de bonnes performances, une fonction de hachage doit réunir trois propriétés :

- **Déterministe** : une même clé doit toujours produire exactement le même indice.
- **Rapide à calculer** : le calcul de `h(cle)` doit rester négligeable devant un parcours linéaire.
- **Répartition uniforme** : les clés doivent être dispersées équitablement sur toutes les cases du tableau pour éviter les accumulations au même endroit.

---

### 5.2 Gestion des collisions : chaînage séparé vs adressage ouvert

Comme l'ensemble des clés possibles dépasse largement le nombre de cases `m` du tableau, deux clés différentes finissent forcément par tomber sur le même indice : c'est une **collision**. Par exemple, dans un tableau de taille `7` avec `h(k) = k mod 7`, les clés `10` et `17` donnent toutes deux l'indice `3`.

Comment résoudre les collisions ?

Deux stratégies principales s'opposent :

- **Le chaînage séparé (_Separate Chaining_)** : chaque case du tableau pointe vers une courte liste chaînée regroupant les éléments tombés au même indice. Si `10` et `17` arrivent tous deux en case `3`, on les ajoute simplement dans la liste de la case `3`.
- **L'adressage ouvert (_Open Addressing_)** : toutes les paires restent stockées directement dans le tableau, sans liste chaînée. Si la case visée est occupée, on sonde d'autres cases libres selon une séquence fixe :
  - **Sondage linéaire** (`+1, +2, +3...`) : très favorable au cache CPU car les cases lues sont voisines, mais crée des blocs compacts d'occupation (_clustering_) qui ralentissent les recherches suivantes.
  - **Sondage quadratique** (`+1², +2², +3²...`) : espace les sauts pour limiter le regroupement local.
  - **Double hachage** : calcule un pas différent pour chaque clé grâce à une seconde fonction `h2(cle)`, éliminant presque tout effet de bouchon.

```text
Tableau taille m = 7, fonction h(k) = k mod 7, clés insérées : 10 (-> 3), 17 (-> 3), 14 (-> 0)

CHAÎNAGE SÉPARÉ                   ADRESSAGE OUVERT (Sondage linéaire)
[0] -> [ 14 ]                     [0] : 14
[1] -> NIL                        [1] : _
[2] -> NIL                        [2] : _
[3] -> [ 10 ] -> [ 17 ]           [3] : 10
[4] -> NIL                        [4] : 17  (case 3 prise -> décalé en 3+1)
[5] -> NIL                        [5] : _
[6] -> NIL                        [6] : _
```

*Figure 6 : Comparaison visuelle d'une collision (10 et 17) gérée par chaînage séparé et sondage linéaire.*

Le **Tableau 2** compare ces deux approches sur le plan pratique.

| Critère | Chaînage séparé | Adressage ouvert |
| :--- | :--- | :--- |
| **Mémoire utilisée** | Coût des pointeurs des petites listes | Tout tient dans le tableau (aucun pointeur) |
| **Cache CPU** | Moyen (listes chaînées dispersées) | **Très bon** (surtout en sondage linéaire) |
| **Suppression d'une clé** | Directe (retrait d'un maillon) | Délicate (nécessite un marqueur « supprimé » pour ne pas casser la chaîne de sondage) |
| **Tolérance au remplissage** | Supporte un taux supérieur à 100 % | Doit rester sous ~70 % d'occupation |

*Tableau 2 : Chaînage séparé contre adressage ouvert.*

---

### 5.3 Facteur de charge, dégradation des performances et redimensionnement dynamique (*Rehashing*)

L'efficacité d'une table de hachage dépend de son taux de remplissage, appelé **facteur de charge** : `α = n / m` (nombre d'éléments `n` divisé par le nombre de cases `m`). Tant que `α` reste faible, les collisions sont rares et les accès se font en **O(1)**. En revanche, si la table se remplit trop (ou si toutes les clés tombent dans la même case), les listes ou les chaînes de sondage s'allongent et la recherche chute à **O(n)** dans le pire cas.

Comment préserver des accès en **O(1)** ?

1. **Détection du seuil critique** : on fixe une limite de remplissage (souvent `0,75` comme dans `HashMap` en Java, ou `2/3` dans `dict` en Python). Dès qu'une insertion dépasse ce seuil, un nouveau tableau **deux fois plus grand** est alloué.
2. **Redimensionnement (_Rehashing_)** : chaque élément existant voit son indice recalculé avec la nouvelle taille (`h(cle) mod nouvelle_taille`) puis est replacé dans le nouveau tableau.

Bien que ce redimensionnement coûte ponctuellement **O(n)**, le doublement de capacité le rend de plus en plus rare à mesure que la table grandit. Lissé sur l'ensemble des insertions, le coût moyen reste donc garanti en **O(1) amorti**.

---

### 5.4 Applications pratiques (indexation, caches, dictionnaires)

La table de hachage est sans doute la structure avancée la plus répandue dans le développement logiciel :

- **Dictionnaires natifs des langages** : `dict` et `set` en Python, `Map` et `Set` en JavaScript ou `HashMap` en Java reposent tous sur des tables de hachage.
- **Index de hachage en bases de données** : permettent de répondre instantanément aux requêtes d'égalité exacte (`WHERE matricule = 'ETU-4092'`) sans parcourir la table, alors que les requêtes par intervalle (`BETWEEN`) restent confiées à des arbres triés (B-Trees) puisque le hachage ne conserve pas l'ordre.
- **Caches mémoire et déduplication** : mémoriser les résultats déjà calculés (_memoization_), compter la fréquence des mots d'un texte ou éliminer les doublons d'un grand fichier en un seul passage **O(n)**.

---

## 6. Synthèse comparative

### 6.1 Tableau récapitulatif des complexités

Le **Tableau 3** rassemble les complexités des structures présentées, avec le tableau dynamique en référence.

| Structure | Recherche ou accès | Insertion | Suppression | Espace mémoire | Point fort principal |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Tableau dynamique** (rappel) | Accès : **O(1)** <br> Recherche : **O(n)** | Fin : **O(1) amorti** <br> Milieu : **O(n)** | Fin : **O(1)** <br> Milieu : **O(n)** | **O(n)** | Accès direct par indice et très bon cache CPU |
| **Liste doublement chaînée** | **O(n)** | Bouts : **O(1)** | Maillon connu : **O(1)** | **O(n)** (+2 pointeurs) | Ajout et retrait en **O(1)** aux bouts ou sur curseur |
| **Skip List** | **O(log n)** en moyenne <br> (**O(n)** au pire) | **O(log n)** en moyenne | **O(log n)** en moyenne | **O(n)** | Données toujours triées sans rotations d'arbre |
| **Ring Buffer / Deque** | Bouts : **O(1)** | Bouts : **O(1)** | Bouts : **O(1)** | **O(n)** (fixe si buffer) | Flux continu sans décalage ni réallocation |
| **Tas binaire (File de priorité)** | Lire sommet : **O(1)** <br> Autre valeur : **O(n)** | **O(log n)** | Extraire sommet : **O(log n)** | **O(n)** (sans pointeur) | Extraction immédiate de l'élément le plus prioritaire |
| **Table de hachage** | **O(1)** en moyenne <br> (**O(n)** au pire) | **O(1) amorti** <br> (**O(n)** au pire) | **O(1)** en moyenne <br> (**O(n)** au pire) | **O(n)** | Accès quasi instantané par clé |

*Tableau 3 : Récapitulatif comparatif des complexités en temps et en mémoire.*

### 6.2 Critères de choix d'une structure selon le problème

Face à un problème réel, cinq critères simples guident le choix de la structure adaptée :

1. **Retrouver une donnée par sa clé sans besoin d'ordre** : privilégier une **table de hachage** (**O(1)** en moyenne).
2. **Maintenir des données triées avec insertions et recherches rapides** : choisir une **liste à sauts (_Skip List_)** plutôt qu'une table de hachage.
3. **Traiter systématiquement l'élément le plus prioritaire (min ou max)** : utiliser un **tas binaire** (file de priorité).
4. **Gérer un flux borné FIFO ou des ajouts/retraits aux deux extrémités** : opter pour un **buffer circulaire** ou une **Deque**.
5. **Insérer et supprimer fréquemment au milieu sur un curseur déjà positionné** : préférer une **liste doublement chaînée**, ou une **liste déroulée** si le parcours séquentiel et le cache CPU sont critiques.

---

## 7. Conclusion

À travers ces quatre familles de structures avancées, un principe constant se dégage : aucune structure n'est universellement supérieure aux autres. Chacune repose sur un compromis ciblé entre la vitesse des opérations critiques, l'empreinte mémoire et l'exploitation réelle du cache du processeur.

Savoir remplacer une file naïve par un buffer circulaire, un tableau trié par un tas binaire ou une recherche linéaire par une table de hachage suffit souvent à faire passer un algorithme de **O(n²)** à **O(n log n)** ou **O(n)**. Ces quatre briques constituent d'ailleurs la base directe des algorithmes de graphes (pile pour DFS, file pour BFS, tas binaire pour Dijkstra) et des moteurs logiciels utilisés au quotidien.

---

## 8. Références bibliographiques

1. **Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C.** (2022). *Introduction to Algorithms* (4e éd., Chapitres 6, 10 et 11 : tas binaires, listes et tables de hachage). MIT Press. *(Édition française de la 3e éd. : Algorithmique, Dunod).*
2. **Sedgewick, R., & Wayne, K.** (2011). *Algorithms* (4e éd., Chapitres 1, 2 et 3 : piles/files, files de priorité et tables de symboles). Addison-Wesley Professional.
3. **Pugh, W.** (1990). Skip Lists: A Probabilistic Alternative to Balanced Trees. *Communications of the ACM*, 33(6), 668–676.
4. **Ajavon, E. A.** (2026). *Algorithmique avancée (M1021) — Support de cours (Master IT)*. ASCENCIA KEYCE, Campus de Lomé.
