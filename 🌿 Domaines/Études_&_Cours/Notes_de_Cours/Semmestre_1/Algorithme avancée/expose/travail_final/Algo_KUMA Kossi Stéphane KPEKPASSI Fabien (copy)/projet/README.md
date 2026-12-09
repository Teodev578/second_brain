# Algorithmique avancée (M1021 · Master IT) — Structures de données avancées (Annexes A.1 à A.11)

Ce projet accompagne l'exposé sur les structures de données avancées. Il met à disposition un visualiseur web local interactif (sans dépendance externe) permettant de dérouler étape par étape les 11 annexes, ainsi que 11 scripts Python autonomes exécutables directement en console.

## Prérequis

- **Python 3.9 ou supérieur** (testé avec Python 3.14).
- **Aucune dépendance externe** : le projet repose exclusivement sur la bibliothèque standard de Python (`http.server`, `json`, `heapq`, `collections`, etc.). Aucune commande `pip install` n'est nécessaire, et le dossier `env/` éventuellement présent n'a pas besoin d'être activé.
- **Un navigateur web moderne** pour afficher l'interface interactive lancée par `web_app.py`.

## Démarrage rapide — Visualiseur web (recommandé)

Placez-vous dans le dossier du projet, puis lancez le serveur local :

- **Linux / macOS :**
  ```bash
  python3 web_app.py
  ```
- **Windows :**
  ```powershell
  python web_app.py
  # ou
  py web_app.py
  ```

Par défaut, le serveur écoute sur `http://127.0.0.1:8080/` et ouvre automatiquement votre navigateur. Si le port `8080` est déjà occupé, un port libre est sélectionné automatiquement entre `8080` et `8099`. Arrêtez le serveur à tout moment avec `Ctrl+C`.

Vous pouvez accéder directement à une annexe précise grâce à son ancre URL, de `http://127.0.0.1:8080/#a1` jusqu'à `http://127.0.0.1:8080/#a11`.

### Options CLI de `web_app.py`

| Option | Défaut | Description |
| --- | --- | --- |
| `--host` | `127.0.0.1` | Adresse d'écoute du serveur HTTP. |
| `--port` | `8080` | Port de départ (bascule automatiquement sur le premier port libre jusqu'à `port + 19`). |
| `--vitesse`, `--speed` | `normal` | Vitesse initiale de lecture : `lent` (`2,2 s`), `normal` (`1,1 s`), `rapide` (`0,45 s`), ou durée personnalisée en secondes (bornée entre `0,15 s` et `5,0 s`, ex. `1.5`). |
| `--no-open` | désactivé | Démarre le serveur sans ouvrir automatiquement le navigateur. |

Exemples combinés :

```bash
python3 web_app.py --vitesse lent --port 9000 --no-open
python3 web_app.py --speed 1.5
```

### Raccourcis clavier de l'interface web

- `Espace` : Lecture / Pause
- `←` / `→` : Étape précédente / suivante
- `Début` (`Home`) / `Fin` (`End`) : Première / dernière étape
- `+` (ou `=`) / `-` : Accélérer / ralentir la lecture
- `C` : Afficher / masquer le panneau de code Python synchronisé
- `F` : Ouvrir / fermer la barre latérale des annexes
- `Échap` : Fermer la barre latérale

## Exécution autonome des annexes en console

Chaque annexe peut être exécutée indépendamment pour observer sa trace dans le terminal. Exemple :

```bash
python3 a1_cache_lru_mobile_money.py
```

| Annexe | Script | Thème et contenu |
| --- | --- | --- |
| `A.1` | `a1_cache_lru_mobile_money.py` | **Listes chaînées avancées** — Cache LRU (contacts Mobile Money, capacité = 3) |
| `A.2` | `a2_liste_circulaire_tontine.py` | **Listes chaînées avancées** — Liste circulaire (tour de tontine) |
| `A.3` | `a3_skip_list_route_n1.py` | **Listes chaînées avancées** — Liste à sauts / Skip List (Route N1, Figure 2 + benchmark 1 000 000 d'éléments) |
| `A.4` | `a4_liste_deroulee_minibus.py` | **Listes chaînées avancées** — Liste déroulée / Unrolled Linked List (minibus, Figure 3 et découpage de bloc) |
| `A.5` | `a5_buffer_circulaire_guichet.py` | **Piles et files optimisées** — Buffer circulaire (salle d'attente, Figure 4) |
| `A.6` | `a6_deque_fenetre_glissante.py` | **Piles et files optimisées** — Deque monotone (maximum glissant sur le prix du maïs, fenêtre `k = 3`) |
| `A.7` | `a7_pile_min_et_file_deux_piles.py` | **Piles et files optimisées** — Pile avec minimum en $O(1)$ et file simulée par deux piles (Figure 5) |
| `A.8` | `a8_tas_urgences.py` | **Tas et files de priorité** — Tas binaire Max-Heap, `heapify` et `heapsort` (urgences, Figure 6) |
| `A.9` | `a9_dijkstra_routes_togo.py` | **Tas et files de priorité** — Algorithme de Dijkstra avec Min-Heap (réseau routier du Togo) |
| `A.10` | `a10_hachage_collisions.py` | **Tables de hachage** — Chaînage, sondage linéaire et marqueur `Tombstone` (Figure 7) |
| `A.11` | `a11_dict_rehashing_annuaire.py` | **Tables de hachage** — Annuaire `dict`, détection de doublons `set` et rehashing dynamique |

> **Note sur `a3_skip_list_route_n1.py` :** en fin d'exécution, ce script insère 1 000 000 d'éléments aléatoires pour illustrer la hauteur logarithmique ($\log_2(n) \approx 20$). Comptez quelques secondes de calcul avant la fin du programme.

## Structure du projet

```text
.
├── web_app.py                  # Serveur HTTP local et point d'entrée de l'interface web
├── web_engine.py               # Moteur de simulation et traces JSON des annexes A.1 à A.11
├── web/                        # Ressources front-end du visualiseur
│   ├── index.html              # Structure de la page et raccourcis
│   ├── app.js                  # Contrôleur d'état, lecture et synchronisation code/étapes
│   ├── renderers.js            # Moteurs de rendu visuel par annexe
│   └── style.css               # Feuille de styles
├── a1_*.py … a11_*.py          # Implémentations autonomes des 11 annexes (A.1 à A.11)
└── main.py                     # Ancien lanceur console (non fonctionnel sans le module visu)
```

## Remarque importante et dépannage

- **`main.py` échoue avec `ModuleNotFoundError: No module named 'visu'` :** `main.py` est un ancien lanceur en console qui dépend d'un package `visu` absent de ce dossier. Pour exécuter le projet, utilisez `web_app.py` (interface web interactive) ou lancez directement les scripts `a1_*.py` à `a11_*.py`.
- **Port déjà occupé :** aucune action requise ; `web_app.py` cherche automatiquement le premier port libre jusqu'à `port + 19`. Vous pouvez aussi imposer un autre port de départ avec `--port 9000`.
- **`python3` introuvable sous Windows :** remplacez `python3` par `python` ou `py` dans les commandes ci-dessus.
