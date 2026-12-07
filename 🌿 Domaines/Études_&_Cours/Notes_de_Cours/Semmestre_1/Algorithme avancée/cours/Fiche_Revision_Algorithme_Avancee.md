---
type: fiche-revision
created: 2026-12-07
matiere: "Algorithmique Avancée"
chapitre: "Synthèse Complète — Ch. 01 à 07 (M1021)"
enseignant: "M. AJAVON A. Elom"
tags:
  - etudes
  - fiche-revision
  - algorithmique-avancee
  - complexite
  - np-completude
  - tris
  - arbres
  - abr
  - graphes
  - active-recall
parent: "[[MOC_Etudes_&_Cours]]"
---

# 🧠 Fiche de Révision — Algorithmique Avancée (M1021)

> ↖ [[MOC_Etudes_&_Cours|Études & Cours]] • 📄 [[Expose_V1_Structures_de_Donnees_Avancees|Exposé : Structures de Données Avancées]] • 🌐 [[MOC_Theorie_des_Graphes|Théorie des Graphes]]

---

## ⚙️ 1. Fondamentaux & Structures de Contrôle (Ch. 01 & 02)

- **Définition (Al-Khwarizmi) :** séquence finie d'opérations élémentaires visant à résoudre un problème en un temps fini, **indépendante du langage de programmation**. Cycle de développement : `Analyse → Programmation → Exécution`.
- **Anatomie d'un algorithme :**
  1. **En-tête :** `Algorithme Nom`
  2. **Partie déclarative :** `Variables` (identificateur commençant par une lettre, sans espace) et `Constantes`
  3. **Corps :** délimité par `Début ... Fin`
- **Types de base & opérateurs clés :** `Entier` (`DIV` division entière, `MOD` reste, `^` puissance), `Réel`, `Caractère`, `Chaîne` (`&` concaténation), `Booléen` (`ET`, `OU`, `NON`, `OUex`).
- **Lois de De Morgan :** $\neg(P \land Q) \equiv \neg P \lor \neg Q$ et $\neg(P \lor Q) \equiv \neg P \land \neg Q$.
- **Instructions de base :** affectation (`←`), entrée (`Lire(var)`), sortie (`Ecrire(expr)`).

| Structure | Formes / Types | Règle d'exécution | Cas d'usage typique |
| :--- | :--- | :--- | :--- |
| **Alternative** | `Si ... FinSi`, `Si ... Sinon ... FinSi`, imbriquées, `Cas où` | Évalue la condition booléenne (ou la valeur pour `Cas où`) et exécute la branche correspondante | Choix conditionnel sans répétition |
| **Boucle `Pour`** | `Pour i de init à fin faire` | Compteur incrémenté automatiquement (pas = 1) | Nombre d'itérations **connu à l'avance** |
| **Boucle `Tant que`** | `Tant que (cond) faire` | Test **avant** chaque tour ($0$ à $N$ itérations) | Nombre d'itérations inconnu ; s'arrête dès que `cond` est fausse |
| **Boucle `Répéter`** | `Répéter ... Jusqu'à (cond)` | Test **après** chaque tour ($\ge 1$ itération) | S'exécute au moins 1 fois ; s'arrête dès que `cond` devient **vraie** |

---

## 🧩 2. Classes de Problèmes & NP-Complétude (Ch. 03)

- **Déterministe vs Non-déterministe :** un algorithme *déterministe* n'a qu'une seule transition possible à chaque étape ; un algorithme *non-déterministe* devine une solution (certificat) parmi plusieurs choix puis la vérifie.
- **Algorithme efficace (facile) :** complexité temporelle polynomiale $\mathcal{O}(n^k)$ pour un entier $k$.

```mermaid
flowchart LR
    P["Classe P : résolution déterministe en O(n^k)"] --> NP["Classe NP : vérification de certificat en O(n^k)"]
    NP --> NPC["NP-Complet : plus durs de NP, tout B de NP s'y réduit"]
    NPC --> NPD["NP-Difficile : au moins aussi dur que NPC, pas forcément dans NP"]
    A["Problème A"] -- "Réduction polynomiale A <= B" --> B["Problème B : au moins aussi difficile que A"]
```

| Classe | Définition formelle | Méthode de preuve | Exemples du cours |
| :--- | :--- | :--- | :--- |
| **P** | Problèmes de décision résolus par un algorithme déterministe en temps polynomial | Exhiber un algorithme polynomial | *Être premier*, *Être pair*, *Être trié* |
| **NP** | Problèmes de décision dont une solution (certificat) est **vérifiable** en temps polynomial | Exhiber un algorithme de validation polynomial | *Chemin de longueur $\le k$*, *Cycle hamiltonien* |
| **NP-Complet** | Problèmes de **NP** auxquels tout problème de NP est polynomialement réductible | 1) $B \in \text{NP}$ et 2) $A \le B$ avec $A$ NP-complet connu | *CLIQUE*, *CYCLE-HAMILTONIEN*, *3-COLORIAGE* |
| **NP-Difficile** | Vérifie la condition 2 ($A \le B$), mais pas nécessairement $B \in \text{NP}$ (souvent optimisation) | Réduire un problème NP-complet connu vers $B$ | *Voyageur de commerce (TSP)* en optimisation |

- **Réductibilité ($A \le B$) :** une instance de $A$ se reformule en temps polynomial en une instance de $B$ $\implies$ $A$ est *au plus aussi difficile* que $B$ (si $B \in \text{P}$, alors $A \in \text{P}$).
- **Question ouverte $\text{P} \stackrel{?}{=} \text{NP}$ :** on sait que $\text{P} \subseteq \text{NP}$. Si **un seul** problème NP-complet admet un algorithme polynomial, alors **$\text{P} = \text{NP}$** (conjecture dominante : $\text{P} \neq \text{NP}$).

---

## ⏱️ 3. Calcul de Complexité & Notation de Landau (Ch. 04)

- **Critères d'évaluation :** *correction* (résout le problème) et *efficacité* (temps d'exécution et espace mémoire, **indépendants de la machine et du langage**).
- **Trois régimes :** meilleur cas, moyenne, **pire cas asymptotique** (référence standard : garantit une borne maximale pour de grandes entrées $n$).
- **Notation de Landau $\mathcal{O}(\cdot)$ :** exprime une borne asymptotique supérieure à une constante près :
  $$f(n) \in \mathcal{O}(g(n)) \iff \exists\, c > 0,\ \exists\, n_0 \in \mathbb{N},\ \forall\, n \ge n_0,\ f(n) \le c \cdot g(n)$$
- **Règles algébriques de calcul :**
  - Terme constant : $\mathcal{O}(c) = \mathcal{O}(1)$ (instruction simple : affectation, lecture, écriture, comparaison).
  - Constante multiplicative omise : $\mathcal{O}(c \cdot T) = \mathcal{O}(T)$ ; termes additifs de degré inférieur négligés.
  - Séquence ou branche conditionnelle (`Si / Sinon`) : **règle de la somme** $\to \mathcal{O}(T_1) + \mathcal{O}(T_2) = \max(\mathcal{O}(T_1),\, \mathcal{O}(T_2))$.
  - Boucles imbriquées : **règle du produit** $\to \mathcal{O}(T_1) \cdot \mathcal{O}(T_2) = \mathcal{O}(T_1 \cdot T_2)$.
- **Hiérarchie des classes de complexité :**
  $$\mathcal{O}(1) < \mathcal{O}(\log n) < \mathcal{O}(n) < \mathcal{O}(n \log n) < \mathcal{O}(n^2) < \mathcal{O}(n^3) < \mathcal{O}(2^n) < \mathcal{O}(n!)$$
- **Repères du cours :** factorielle itérative ($5n - 2$ opérations $\in \mathcal{O}(n)$) ; initialisation d'un tableau ($\mathcal{O}(n)$) ; produit de deux matrices carrées $n \times n$ (3 boucles imbriquées $\implies \mathcal{O}(n^3)$).

---

## 📊 4. Analyse des Algorithmes de Tri (Ch. 05)

| Algorithme | Principe | Meilleur cas (comp.) | Moyenne (comp.) | Pire cas (comp.) | Affectations | Mémoire |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Tri par sélection** | Cherche le minimum du reste et le place en tête | $\mathcal{O}(N^2)$ | $\mathcal{O}(N^2)$ | $\frac{N(N-1)}{2} \in \mathcal{O}(N^2)$ | $\mathcal{O}(N^2)$ (dont $3N$ pour échanges) | $\mathcal{O}(1)$ (sur place) |
| **Tri à bulles** | Échange les éléments contigus mal ordonnés *(version du cours sans arrêt anticipé)* | $\Theta(N^2)$ | $\Theta(N^2)$ | $\Theta(N^2)$ | $\mathcal{O}(N^2)$ | $\mathcal{O}(1)$ (sur place) |
| **Tri par insertion** | Insère `T[i]` à sa place dans la portion `T[0:i]` déjà triée | $\mathcal{O}(N)$ ($2(N-1)$, déjà trié) | $\approx N^2/2 \in \mathcal{O}(N^2)$ | $\mathcal{O}(N^2)$ (ordre décroissant) | $\mathcal{O}(N)$ à $\mathcal{O}(N^2)$ | $\mathcal{O}(1)$ (sur place) |
| **Tri fusion** | Diviser pour régner : coupe en 2 moitiés égales puis fusionne | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $\Theta(N \log_2 N)$ | $\approx 2N \log_2 N$ | $\mathcal{O}(N)$ |
| **Tri rapide** | Diviser pour régner : partitionne autour d'un **pivot** (aléatoire) | $\mathcal{O}(N \log_2 N)$ | $2N \log_2 N$ | $\mathcal{O}(N^2)$ (pivot min ou max) | Voir ci-dessous | Sur place *(pile récursive)* |

- **Asymétrie du Tri Rapide (tableau du cours) :**
  - Si le pivot est le **minimum** : meilleur cas en affectations ($2N$) mais **pire cas en comparaisons** ($\mathcal{O}(N^2)$, partition $0$ vs $N-1$).
  - Si le pivot est la **médiane** : meilleur cas en comparaisons ($N \log_2 N$) et $N \log_2 N$ en affectations.
  - Si le pivot est le **maximum** : pire cas pour les **deux** ($\mathcal{O}(N^2)$).
  - Limite pratique : dépassement de la pile de récursion (1000 appels en Python sur entrées très grandes/défavorables).
- **Borne inférieure théorique :** tout tri par comparaisons correspond à un arbre de décision binaire à $N!$ feuilles, de hauteur au moins $\log_2(N!) = \Omega(N \log_2 N)$. Le **tri fusion** atteint cette borne asymptotique optimale.

---

## 🌳 5. Algorithmique des Arbres & ABR (Ch. 06 & TDs)

### Terminologie & Types d'arbres
- **Vocabulaire :** *racine* (sans père, niveau $0$), *feuille / nœud externe* (sans fils), *nœud interne* ($\ge 1$ fils), *branche* (chemin racine $\to$ feuille), *taille* (nombre total de nœuds ; arbre vide $= 0$), *degré d'un nœud* (nb de fils), *degré d'un arbre* (max des degrés), *niveau* ($\text{niveau}(\text{fils}) = \text{niveau}(\text{père}) + 1$).
- **Typologie :**
  - **Arbre $m$-aire :** degré maximum $m$ (arbre binaire si $m = 2$, fils gauche `FG` et fils droit `FD`).
  - **Arbre strictement binaire :** chaque nœud interne possède exactement $2$ fils différents de `Nil`.
  - **Arbre binaire complet :** strictement binaire et toutes les feuilles au même niveau.
  - **B-arbre d'ordre $n$ :** la racine a $\ge 2$ fils, chaque nœud interne non-racine a entre $n/2$ et $n$ fils, toutes les feuilles sont au même niveau.
  - **Arbre d'expression arithmétique :** opérateurs en nœuds internes (priorité faible plus haut vers la racine), opérandes en feuilles.

### Représentation & Primitives récursives
- Nœud chaîné : `val`, `FG` (pointeur gauche), `FD` (pointeur droit).
- **Taille :** `1 + taille(A->FG) + taille(A->FD)` (`0` si `Nil`).
- **Nombre de feuilles :** `1` si `FG = Nil` et `FD = Nil`, sinon `nombre_feuille(FG) + nombre_feuille(FD)`.
- **Destruction (`DetruireArbre`) :** impérativement en **postordre** (détruire `FG`, détruire `FD`, puis `Liberer(A)`).

### Parcours & Reconstruction (TD `td2_ABR` & `arbre-TD`)

| Parcours | Ordre de visite | Méthode | Propriété clé |
| :--- | :---: | :--- | :--- |
| **Préordre (Préfixe)** | `R → FG → FD` | Récursif | Donne la racine en **premier** ; exprime l'ordre préfixé |
| **Inordre (Infixe)** | `FG → R → FD` | Récursif | Sur un **ABR**, restitue les valeurs **triées par ordre croissant** |
| **Postordre (Postfixe)** | `FG → FD → R` | Récursif | Donne la racine en **dernier** ; utilisé pour libérer la mémoire |
| **Largeur (par niveaux)** | Niveau $0, 1, 2, \dots$ | **Itératif avec une File `F`** | **Non récursif** : `Enfiler(A)`, puis tant que `F` non vide, défiler `B`, traiter, enfiler `B->FG` puis `B->FD` |

- **Reconstruire un arbre depuis `Préordre + Infixe` :**
  1. Le **1er élément du Préordre** est la racine `R`.
  2. Localiser `R` dans l'**Infixe** : tout ce qui est à gauche forme le `SAG`, tout ce qui est à droite forme le `SAD`.
  3. Compter les tailles $|SAG|$ et $|SAD|$ pour découper le Préordre juste après `R`, puis répéter récursivement.

### Arbre Binaire de Recherche (ABR)
- **Invariant :** pour tout nœud $n$, $\text{clés}(SAG) \le \text{val}(n) \le \text{clés}(SAD)$ *(convention du cours en cas de doublon : insertion dans le `SAD`)*.
- **Recherche (récursive ou itérative) :** dichotomique — si $x = \text{val}$ trouvé ; si $x > \text{val}$ descendre dans `FD`, sinon dans `FG`.
- **Insertion :** descendre selon la comparaison jusqu'à un pointeur `Nil` et y allouer la nouvelle feuille.
- **Suppression d'un nœud $i$ (3 cas) :**
  1. **$i$ est une feuille :** supprimer $i$ et le remplacer par `Nil`.
  2. **$i$ a un seul fils :** supprimer $i$ et le remplacer directement par ce fils.
  3. **$i$ a deux fils :** remplacer sa valeur par son **plus proche successeur** (`minimum(i->FD)`, nœud le plus à gauche du SAD) ou son **plus proche prédécesseur** (`maximum(i->FG)`, nœud le plus à droite du SAG), puis supprimer ce remplaçant (qui a au plus un fils).

---

## 🌐 6. Algorithmique des Graphes (Ch. 07)

### Définitions & Représentations
- $G = (V, E)$ : ordre $n = |V|$, taille $m = |E|$. Un graphe est **simple** s'il n'a ni boucle ni arêtes parallèles.
- **Lemme des poignées de main :** $\displaystyle\sum_{v \in V(G)} \deg(v) = 2 \cdot |E(G)|$.
- **Représentations mémoire :** *Listes d'adjacence* (adaptée aux graphes creux, parcours en $\mathcal{O}(n + m)$), *Matrice d'adjacence* ($n \times n$, test d'arête en $\mathcal{O}(1)$), *Matrice d'incidence* ($n \times m$, relation sommets/arêtes).
- **Connexité & Arbre :** graphe connexe = existence d'une chaîne entre toute paire $(u, v)$ ; *arbre* = graphe connexe sans cycle ; *arbre couvrant* = sous-graphe couvrant tous les sommets qui est un arbre.

### Arbre de Décision Rapide (Quel algorithme choisir ?)

```mermaid
flowchart TD
    G["Problème sur graphe"] --> P1["Explorer / composantes connexes"]
    G --> P2["Ordonnancement DAG"]
    G --> P3["Plus court chemin"]
    G --> P4["Arbre couvrant minimal"]
    G --> P5["Flot max / Planarité / Tournées"]

    P1 --> BFS["BFS (File, distances non pondérées) ou DFS (récursif, cycles) : O(n + m)"]
    P2 --> TOPO["Tri topologique (degrés entrants d- = 0)"]
    P3 --> PCC{"Toutes paires ?"}
    PCC -- Non --> W{"Poids >= 0 ?"}
    W -- Oui --> DIJ["Dijkstra (glouton + relaxation)"]
    W -- Non --> BEL["Bellman (n-1 passes + détection circuit absorbant)"]
    PCC -- Oui --> FLO["Floyd : O(n^3), détecte circuit négatif sur diagonale"]
    P4 --> ACM["Kruskal (trier arêtes sans cycle) ou Prim (croissance depuis 1 sommet)"]
    P5 --> FF["Flot max : Ford-Fulkerson (chaîne améliorante dans G_f)"]
    P5 --> PL["Planarité : Demoucron (ponts, pieds, faces compatibles)"]
    P5 --> EU["Tournée arêtes : Cycle eulérien / Postier Chinois O(n^3)"]
    P5 --> TSP["Tournée sommets (NP-difficile) : TSP 2-approx ou 3/2-approx"]
```

### Fiche Synthèse des Algorithmes du Chapitre 07

- **Parcours (BFS & DFS) :** utilisent 3 états (`non_atteint`, `atteint`, `traité`), la numérotation $\sigma[x]$ et l'arborescence `pere[x]`. Complexité **$\mathcal{O}(n + m)$** sur listes de successeurs.
- **Tri topologique :** sur un **DAG** (graphe orienté sans circuit), maintient un ensemble `dispo` des sommets de degré entrant $d^-[x] = 0$, les numérote et décrémente $d^-[y]$ des successeurs.
- **Dijkstra :** plus courts chemins depuis une source $s$ avec coûts positifs ($w \ge 0$). Extrait le sommet $x$ de `A_Traiter` minimisant $d[x]$ et applique `Relaxation(x, y)` : si $d[y] > d[x] + w(x, y)$, alors $d[y] \leftarrow d[x] + w(x, y)$.
- **Bellman :** coûts arbitraires. À l'étape $K \in \{1, \dots, n-1\}$, $D^K[y] = \min\big(D^{K-1}[y],\, \min_{z \in \Gamma^-(y)} (D^{K-1}[z] + w(z, y))\big)$. Arrêt anticipé si $D^K = D^{K-1}$ ; si une mise à jour persiste à l'étape $n$, il existe un **circuit absorbant** (poids total strictement négatif).
- **Floyd :** toutes paires $(x, y)$, complexité **$\mathcal{O}(n^3)$**. Récurrence sur le sommet intermédiaire $x_k$ :
  $$\delta^k(x, y) = \min\big(\delta^{k-1}(x, y),\ \delta^{k-1}(x, x_k) + \delta^{k-1}(x_k, y)\big)$$
  Circuit de coût négatif ssi $\exists\, x \in X,\ \delta^n(x, x) < 0$.
- **Kruskal & Prim (Arbre Recouvrant de Poids Minimum) :**
  - *Kruskal :* trie toutes les arêtes par poids croissant et ajoute $e$ si $(X, A \cup \{e\})$ ne forme pas de cycle.
  - *Prim :* part d'un sommet initial marqué `atteint` et ajoute à chaque étape l'arête de poids minimum reliant un sommet `atteint` à un sommet `non_atteint` ($n-1$ itérations).
- **Flots & Réseaux de Transport (Ford-Fulkerson) :**
  - Contrainte de capacité : $0 \le f(x, y) \le c(x, y)$. Conservation en tout sommet $x \notin \{s, p\}$ : flot entrant $=$ flot sortant.
  - Pour toute coupe $(Y, \bar{Y})$ avec $s \in Y, p \in \bar{Y}$ : $|f| = f(Y, \bar{Y}) \le \text{cap}(Y, \bar{Y})$.
  - **Théorème Flot-Max / Coupe-Min :** lorsqu'il n'existe plus de chemin de $s$ à $p$ dans le graphe résiduel $G_f$, $|f|$ est maximum et égal à $\text{cap}(Y_f, \bar{Y}_f)$ (où $Y_f$ est l'ensemble des sommets accessibles depuis $s$ dans $G_f$).
- **Planarité (Demoucron, Malgrange, Pertuiset) :** pour $G$ 2-connexe, partir d'un cycle $G_0$ ($2$ faces). À chaque itération, calculer les **ponts** de $G$ par rapport à $G_0$, leurs **pieds** et leurs faces compatibles : si un pont n'a **aucune** face compatible $\implies$ non planaire (`FAUX`) ; sinon choisir en priorité un pont à une seule face compatible et tracer un chemin $\mu$ entre deux pieds pour scinder la face.
- **Graphes Eulériens & Postier Chinois :**
  - *Cycle eulérien :* passe exactement 1 fois par chaque **arête** $\iff$ graphe connexe dont **tous les sommets sont de degré pair** (`CycleEulerien` colle les cycles des composantes résiduelles).
  - *Postier Chinois ($\mathcal{O}(n^3)$) :* si non eulérien, former la clique $G'$ sur les sommets de degré impair avec les plus courts chemins $c'(x, y)$, trouver un **couplage parfait $M$ de coût minimum**, dupliquer ces chemins dans $G$ (multi-graphe eulérien), puis extraire un cycle eulérien.
- **Graphes Hamiltoniens & Voyageur de Commerce (TSP) :**
  - *Cycle hamiltonien :* passe exactement 1 fois par chaque **sommet** (problème NP-complet ; TSP est NP-difficile).
  - **Approximation 2-OPT (Algo 13) :** calculer un ACM $T$ de $G$ et effectuer un DFS sur $T$ $\implies c(\mu) = 2c(T) \le 2\, c(\mu_{\text{OPT}})$.
  - **Approximation $\frac{3}{2}$ (Algo 14 / Christofides) :** calculer un ACM $T$, prendre l'ensemble `Impairs` des sommets de degré impair dans $T$, calculer un couplage parfait minimum $M$ sur `Impairs` ($c'(M) \le \frac{1}{2} c(\mu_{\text{OPT}})$), former le multi-graphe eulérien $G'' = T \cup M$, puis extraire un cycle eulérien $\implies c(\mu) = c(T) + c'(M) \le \frac{3}{2}\, c(\mu_{\text{OPT}})$.

---

## ⚠️ 7. Pièges Classiques d'Examen

> [!warning] Les 8 erreurs à éviter absolument
> 1. **Sens de la réduction $A \le B$ :** $A \le B$ signifie que **$B$ est au moins aussi difficile que $A$** (on réduit un problème NP-complet connu $A$ vers le candidat $B$, jamais l'inverse).
> 2. **Confondre NP-Complet et NP-Difficile :** un problème NP-complet appartient obligatoirement à $\text{NP}$ (problème de décision vérifiable en temps polynomial) ; un problème NP-difficile (ex. TSP version optimisation) n'est pas forcément dans $\text{NP}$.
> 3. **Tri rapide ($N^2$ et asymétrie) :** Quicksort n'est pas $\mathcal{O}(N \log N)$ dans le pire cas ; avec le minimum comme pivot, il est optimal en affectations ($2N$) mais quadratique en comparaisons ($\mathcal{O}(N^2)$).
> 4. **Parcours en largeur d'un arbre :** contrairement aux trois parcours en profondeur (Préordre, Inordre, Postordre), il ne s'écrit pas récursivement dans le modèle du cours et exige une **File (`FIFO`)**.
> 5. **Suppression dans un ABR (cas à 2 fils) :** ne jamais supprimer brutalement le pointeur ; remplacer par `minimum(FD)` ou `maximum(FG)` puis supprimer ce nœud de remplacement.
> 6. **Dijkstra avec poids négatifs :** Dijkstra est glouton et fige définitivement un sommet à l'extraction ; en présence d'arcs négatifs, il peut renvoyer une distance fausse (utiliser **Bellman** ou **Floyd**).
> 7. **Oublier le test de circuit absorbant :** dans Bellman, vérifier à l'étape $n$ (si $D$ change encore) ; dans Floyd, vérifier si un élément diagonal $\delta^n(x, x) < 0$.
> 8. **Eulérien vs Hamiltonien :** Eulérien $=$ toutes les **arêtes** (caractérisation simple par degrés pairs, polynomial) ; Hamiltonien $=$ tous les **sommets** (NP-complet, pas de critère simple).

---

## 🧠 8. Active Recall

- [ ] **Q1 : Quelles sont les deux conditions pour prouver qu'un problème $B$ est NP-complet ?**
  - *Réponse flash :* Montrer que $B \in \text{NP}$ (certificat vérifiable en temps polynomial) et réduire un problème NP-complet connu $A$ vers $B$ en temps polynomial ($A \le B$).
- [ ] **Q2 : Que donne la règle de la somme et du produit en notation $\mathcal{O}(\cdot)$ ?**
  - *Réponse flash :* Pour une séquence ou conditionnelle, $\mathcal{O}(T_1) + \mathcal{O}(T_2) = \max(\mathcal{O}(T_1), \mathcal{O}(T_2))$ ; pour des boucles imbriquées, $\mathcal{O}(T_1) \cdot \mathcal{O}(T_2) = \mathcal{O}(T_1 \cdot T_2)$.
- [ ] **Q3 : Pourquoi aucun algorithme de tri par comparaisons ne peut-il battre $\Omega(N \log_2 N)$ dans le pire cas ?**
  - *Réponse flash :* Un arbre de décision binaire modélisant les $N!$ permutations possibles possède $N!$ feuilles, donc une hauteur minimale d'au moins $\log_2(N!) = \Omega(N \log_2 N)$.
- [ ] **Q4 : Quel est le meilleur cas et le pire cas du tri par insertion ?**
  - *Réponse flash :* $\mathcal{O}(N)$ ($2(N-1)$ comparaisons) si le tableau est déjà trié ; $\mathcal{O}(N^2)$ s'il est trié par ordre décroissant.
- [ ] **Q5 : Comment reconstruire un arbre binaire unique à partir de ses parcours Préordre et Infixe ?**
  - *Réponse flash :* La tête du Préordre donne la racine ; sa position dans l'Infixe sépare les éléments du sous-arbre gauche et du sous-arbre droit, puis on répète récursivement.
- [ ] **Q6 : Quel parcours d'un ABR affiche les clés triées, et lequel sert à libérer la mémoire ?**
  - *Réponse flash :* L'**infixe** (`FG, R, FD`) affiche les clés triées par ordre croissant ; le **postfixe** (`FG, FD, R`) détruit les fils avant de libérer le père.
- [ ] **Q7 : Comment traite-t-on la suppression d'un nœud ayant 2 fils dans un ABR ?**
  - *Réponse flash :* On remplace sa valeur par le `minimum` de son sous-arbre droit (ou le `maximum` de son sous-arbre gauche), puis on supprime ce nœud remplaçant.
- [ ] **Q8 : Comment choisir entre Dijkstra, Bellman et Floyd pour les plus courts chemins ?**
  - *Réponse flash :* Source unique et poids $\ge 0 \to$ Dijkstra ; source unique et poids négatifs possibles $\to$ Bellman ; toutes les paires de sommets $\to$ Floyd ($\mathcal{O}(n^3)$).
- [ ] **Q9 : Que garantit le théorème Flot-Max / Coupe-Min à l'arrêt de Ford-Fulkerson ?**
  - *Réponse flash :* Lorsqu'il n'existe plus de chemin de $s$ à $p$ dans le graphe résiduel $G_f$, le flot $f$ est maximal et égal à la capacité minimale de la coupe $(Y_f, \bar{Y}_f)$.
- [ ] **Q10 : Quelle différence de principe et de garantie sépare les algorithmes 13 et 14 pour le TSP ?**
  - *Réponse flash :* L'algo 13 fait un simple DFS sur un ACM $T$ (coût $\le 2\, c(\mu_{\text{OPT}})$) ; l'algo 14 ajoute à $T$ un couplage parfait minimum $M$ sur ses sommets impairs pour obtenir un graphe eulérien (coût $\le \frac{3}{2}\, c(\mu_{\text{OPT}})$).
