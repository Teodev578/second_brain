"""Moteur de simulation et de trace structurée (JSON) pour les annexes A.1 à A.11."""

from __future__ import annotations

import contextlib
import heapq
import io
import math
import random
import sys
from collections import deque
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from a1_cache_lru_mobile_money import ContactsRecents
from a2_liste_circulaire_tontine import construire_tontine
from a3_skip_list_route_n1 import ListeASauts
from a4_liste_deroulee_minibus import B, Bloc, ListeDeroulee
from a5_buffer_circulaire_guichet import BufferCirculaire
from a6_deque_fenetre_glissante import maximum_glissant
from a7_pile_min_et_file_deux_piles import FileDeuxPiles, PileMin
from a8_tas_urgences import heapify, heapsort
from a9_dijkstra_routes_togo import ROUTES, chemin, dijkstra
from a10_hachage_collisions import SUPPRIME, VIDE, AdressageOuvert, chainage, h, m


def _read_source(filename: str) -> str:
    return (BASE_DIR / filename).read_text(encoding="utf-8")


def _build_a1() -> dict:
    cache = ContactsRecents(capacite=3)
    sequence = [
        ("90112233", "Kodjo"),
        ("99445566", "Afi"),
        ("70778899", "Yawa"),
        ("90112233", "Kodjo"),
        ("91002244", "Komi"),
    ]

    def snapshot() -> list[dict]:
        items = []
        n = cache.tete.suivant
        while n is not cache.queue:
            items.append({"numero": n.numero, "nom": n.nom})
            n = n.suivant
        return items

    steps = [
        {
            "title": "État initial (cache vide)",
            "action": "Le cache LRU possède une capacité de 3 contacts entre deux sentinelles TÊTE et QUEUE.",
            "insight": "La table de hachage `index` donne l'adresse d'un nœud en O(1) ; la liste doublement chaînée gère l'ordre récent/ancien en O(1).",
            "code_call": "c = ContactsRecents(capacite=3)",
            "code_lines": [17, 18, 19, 20, 21, 22],
            "vars": {"capacite": "3", "len(index)": "0/3"},
            "state": {
                "items": [],
                "highlight_num": None,
                "evicted": None,
                "is_hit": False,
                "capacite": 3,
            },
        }
    ]

    for idx, (numero, nom) in enumerate(sequence, start=1):
        is_hit = numero in cache.index
        evicted = None
        if not is_hit and len(cache.index) == cache.capacite:
            old = cache.queue.precedent
            evicted = {"numero": old.numero, "nom": old.nom}

        with contextlib.redirect_stdout(io.StringIO()):
            cache.utiliser(numero, nom)

        if is_hit:
            action = f"Envoi à {nom} ({numero}) : déjà dans `index`, donc détaché et remonté en tête en O(1)."
            insight = "Aucun nœud créé ni supprimé : on met juste à jour 4 pointeurs."
            code_call = f'c.utiliser("{numero}", "{nom}")  # déjà présent → remonté'
            code_lines = [25, 26, 29, 30, 31, 34, 35, 36, 45]
            step_vars = {"numero": numero, "tête": nom, "hit": "True"}
        elif evicted:
            action = f"Envoi à {nom} ({numero}) : capacité 3 atteinte -> {evicted['nom']} (le plus ancien en queue) est évincé et {nom} passe en tête."
            insight = "Éviction sans parcours : le candidat à retirer est toujours `queue.precedent`."
            code_call = f'c.utiliser("{numero}", "{nom}")  # éviction {evicted["nom"]}'
            code_lines = [38, 39, 40, 41, 43, 44, 45]
            step_vars = {"évincé": evicted["nom"], "tête": nom, "len(index)": f"{len(cache.index)}/3"}
        else:
            action = f"Envoi à {nom} ({numero}) : nouveau contact inséré directement juste après TÊTE en O(1)."
            insight = f"Occupation : {len(cache.index)} / 3 places utilisées."
            code_call = f'c.utiliser("{numero}", "{nom}")  # ajout en tête'
            code_lines = [29, 30, 31, 37, 43, 44, 45]
            step_vars = {"nouveau": nom, "tête": nom, "len(index)": f"{len(cache.index)}/3"}

        steps.append(
            {
                "title": f"Envoi #{idx} · {nom}",
                "action": action,
                "insight": insight,
                "code_call": code_call,
                "code_lines": code_lines,
                "vars": step_vars,
                "state": {
                    "items": snapshot(),
                    "highlight_num": numero,
                    "evicted": evicted,
                    "is_hit": is_hit,
                    "capacite": 3,
                },
            }
        )

    return {
        "id": "a1",
        "code": "A.1",
        "chapter": "1. Listes chaînées avancées",
        "title": "Cache LRU · Contacts récents Mobile Money",
        "analogy": "Dans Flooz ou Mixx by Yas, on garde les 3 derniers contacts utilisés : le plus ancien sort dès qu'un 4e arrive.",
        "complexity": ["Accès : O(1)", "Promotion : O(1)", "Éviction : O(1)"],
        "script_file": "a1_cache_lru_mobile_money.py",
        "source_code": _read_source("a1_cache_lru_mobile_money.py"),
        "legend": [
            {"color": "green", "label": "Nouveau / promu en tête (MRU)"},
            {"color": "blue", "label": "Contact conservé"},
            {"color": "red", "label": "Évincé en queue (LRU)"},
        ],
        "steps": steps,
    }


def _build_a2() -> dict:
    noms = ["Ama", "Kossi", "Akossiwa", "Edem", "Mawuli"]
    mois_liste = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil"]
    cotisation = 20_000
    cagnotte = f"{cotisation * len(noms):,} FCFA".replace(",", " ")

    courant = construire_tontine(noms)
    steps = []
    for idx, mois in enumerate(mois_liste):
        active_idx = idx % len(noms)
        tour = (idx // len(noms)) + 1
        wrapped = idx == len(noms)
        assert courant.nom == noms[active_idx]

        action = (
            f"{mois} (Tour {tour}) : après Mawuli, le pointeur `suivant` reboucle sur {courant.nom} qui reçoit {cagnotte}."
            if wrapped
            else f"{mois} (Tour {tour}) : {courant.nom} reçoit {cagnotte}, puis on avance d'un lien `membre = membre.suivant`."
        )
        if idx == 0:
            code_call = 'membre = construire_tontine(["Ama", ..., "Mawuli"])'
            code_lines = [14, 15, 20, 26, 29]
        elif wrapped:
            code_call = f"membre = membre.suivant  # rebouclage → {courant.nom}"
            code_lines = [20, 28, 29, 30]
        else:
            code_call = f"membre = membre.suivant  # → {courant.nom}"
            code_lines = [28, 29, 30]
        steps.append(
            {
                "title": f"{mois} · Tour {tour} ({courant.nom})",
                "action": action,
                "insight": "Aucun test `if courant is None` : le dernier nœud pointe sur le premier (passage au suivant en O(1)).",
                "code_call": code_call,
                "code_lines": code_lines,
                "vars": {"mois": mois, "tour": str(tour), "membre.nom": courant.nom},
                "state": {
                    "members": noms,
                    "active_idx": active_idx,
                    "mois": mois,
                    "tour": tour,
                    "cagnotte": cagnotte,
                    "wrapped": wrapped,
                },
            }
        )
        courant = courant.suivant

    return {
        "id": "a2",
        "code": "A.2",
        "chapter": "1. Listes chaînées avancées",
        "title": "Liste circulaire · Tour de tontine",
        "analogy": "Chaque mois un membre perçoit la cagnotte ; après le dernier membre, la liste reboucle sans fin vers le premier.",
        "complexity": ["Suivant : O(1)", "Pas de NIL", "Cycle infini"],
        "script_file": "a2_liste_circulaire_tontine.py",
        "source_code": _read_source("a2_liste_circulaire_tontine.py"),
        "legend": [
            {"color": "amber", "label": "Bénéficiaire du mois"},
            {"color": "blue", "label": "Cotisant"},
            {"color": "purple", "label": "Lien de rebouclage (Mawuli -> Ama)"},
        ],
        "steps": steps,
    }


def _build_a3() -> dict:
    sl = ListeASauts()
    keys = [3, 7, 12, 19, 21, 25]
    for v, niv in [(3, 0), (7, 1), (12, 0), (19, 2), (21, 0), (25, 1)]:
        sl.inserer(v, niv)

    levels = {}
    for niv in range(sl.niveau, -1, -1):
        arr = []
        node = sl.tete.suivants[niv]
        while node:
            arr.append(node.valeur)
            node = node.suivants[niv]
        levels[str(niv)] = arr

    steps = [
        {
            "title": "Structure à 3 niveaux (Figure 2)",
            "action": "Le niveau 0 contient tous les arrêts ; les niveaux 1 et 2 jouent le rôle de voies express.",
            "insight": "Plus le niveau est haut, plus les sauts sont longs (probabilité 1/2 d'être promu d'un étage).",
            "code_call": "sl.inserer(v, niv)  # construction Figure 2",
            "code_lines": [19, 20, 21, 61, 63, 64],
            "vars": {"niveaux": "3", "clés": "6"},
            "state": {
                "mode": "search",
                "keys": keys,
                "levels": levels,
                "target": None,
                "cur_level": 2,
                "cur_val": "-inf",
                "path": [],
                "move": "start",
                "result": None,
            },
        }
    ]

    for cible in (19, 12, 20):
        x = sl.tete
        path = [{"level": sl.niveau, "val": "-inf"}]
        found = False
        hops = 0

        for i in range(sl.niveau, -1, -1):
            if path[-1] != {"level": i, "val": "-inf" if x.valeur == float("-inf") else x.valeur}:
                path.append({"level": i, "val": "-inf" if x.valeur == float("-inf") else x.valeur})
            while x.suivants[i] and x.suivants[i].valeur <= cible:
                x = x.suivants[i]
                hops += 1
                path.append({"level": i, "val": x.valeur})
                steps.append(
                    {
                        "title": f"Recherche de {cible} · Pas {hops}",
                        "action": f"Au niveau {i}, le suivant ({x.valeur}) <= {cible} : on saute en avant jusqu'à {x.valeur}.",
                        "insight": "On progresse horizontalement tant qu'on ne dépasse pas la cible.",
                        "code_call": f"x = x.suivants[{i}]  # {x.valeur} <= {cible}",
                        "code_lines": [47, 48, 49],
                        "vars": {"cible": str(cible), "niveau": str(i), "x.valeur": str(x.valeur)},
                        "state": {
                            "mode": "search",
                            "keys": keys,
                            "levels": levels,
                            "target": cible,
                            "cur_level": i,
                            "cur_val": x.valeur,
                            "path": list(path),
                            "move": "right",
                            "result": None,
                        },
                    }
                )
            if x.valeur == cible:
                found = True
                break
            if i > 0:
                suiv = x.suivants[i].valeur if x.suivants[i] else "NIL"
                hops += 1
                path.append({"level": i - 1, "val": "-inf" if x.valeur == float("-inf") else x.valeur})
                steps.append(
                    {
                        "title": f"Recherche de {cible} · Descente",
                        "action": f"Au niveau {i}, le suivant ({suiv}) dépasse {cible} : on descend au niveau {i - 1}.",
                        "insight": "Chaque descente réduit finement la zone restante, comme une dichotomie.",
                        "code_call": f"i = {i - 1}  # suivant ({suiv}) > {cible}",
                        "code_lines": [47, 54, 55, 56],
                        "vars": {"cible": str(cible), "niveau": f"{i} → {i - 1}", "suivant": str(suiv)},
                        "state": {
                            "mode": "search",
                            "keys": keys,
                            "levels": levels,
                            "target": cible,
                            "cur_level": i - 1,
                            "cur_val": "-inf" if x.valeur == float("-inf") else x.valeur,
                            "path": list(path),
                            "move": "down",
                            "result": None,
                        },
                    }
                )

        steps.append(
            {
                "title": f"Résultat pour {cible} : {'trouvé' if found else 'absent'}",
                "action": f"{cible} trouvé en {hops} saut(s)." if found else f"Arrivé au niveau 0 sans trouver {cible} -> absent en {hops} pas.",
                "insight": "Complexité moyenne O(log n) en recherche, insertion et suppression.",
                "code_call": f"x.valeur == {cible} → return True" if found else "return False  # absent au niveau 0",
                "code_lines": [52, 53] if found else [57],
                "vars": {"cible": str(cible), "résultat": "True" if found else "False", "pas": str(hops)},
                "state": {
                    "mode": "search",
                    "keys": keys,
                    "levels": levels,
                    "target": cible,
                    "cur_level": path[-1]["level"],
                    "cur_val": path[-1]["val"],
                    "path": list(path),
                    "move": "found" if found else "missing",
                    "result": found,
                },
            }
        )

    rng_state = random.getstate()
    random.seed(42)
    sample = ListeASauts()
    for v in random.sample(range(100_000), 4_000):
        sample.inserer(v)
    random.setstate(rng_state)

    steps.append(
        {
            "title": "Passage à l'échelle O(log n)",
            "action": "Mesure sur 4 000 éléments en direct et comparaison avec 1 000 000 d'éléments.",
            "insight": "Avec p = 1/2, multiplier n par 1 000 n'ajoute qu'environ 10 étages.",
            "code_call": "grande.inserer(v)  # test O(log n)",
            "code_lines": [24, 25, 26, 27, 70, 71, 72, 73],
            "vars": {"p": "1/2", "n": "1 000 000", "niveaux": "≈ 20"},
            "state": {
                "mode": "scale",
                "rows": [
                    {"label": "Figure 2 (démo)", "n": 6, "levels": 3, "log2": round(math.log2(6), 2)},
                    {"label": "Test live (seed=42)", "n": 4000, "levels": sample.niveau + 1, "log2": round(math.log2(4000), 2)},
                    {"label": "Référence script a3", "n": 1000000, "levels": 20, "log2": round(math.log2(1000000), 2)},
                ],
            },
        }
    )

    return {
        "id": "a3",
        "code": "A.3",
        "chapter": "1. Listes chaînées avancées",
        "title": "Liste à sauts (Skip List) · RN1 Lomé -> Kara",
        "analogy": "Le car express ne s'arrête que dans les grandes villes ; on descend dans l'omnibus seulement à l'approche du village.",
        "complexity": ["Recherche : O(log n)", "Insertion : O(log n)", "Probabiliste p=1/2"],
        "script_file": "a3_skip_list_route_n1.py",
        "source_code": _read_source("a3_skip_list_route_n1.py"),
        "legend": [
            {"color": "amber", "label": "Curseur actif"},
            {"color": "green", "label": "Chemin parcouru / trouvé"},
            {"color": "red", "label": "Valeur absente"},
        ],
        "steps": steps,
    }


def _build_a4() -> dict:
    L = ListeDeroulee()
    L.tete = Bloc([4, 8, 11])
    L.tete.suivant = Bloc([15, 20])
    L.tete.suivant.suivant = Bloc([23, 30, 34])

    def snap() -> list[list[int]]:
        out = []
        b = L.tete
        while b:
            out.append(list(b.valeurs))
            b = b.suivant
        return out

    steps = [
        {
            "title": "Figure 3 · État initial (B = 4)",
            "action": "3 blocs contigus portent 8 valeurs avec seulement 3 pointeurs (au lieu de 8).",
            "insight": "Les valeurs d'un bloc tiennent sur une même ligne de cache CPU : parcours séquentiel bien plus rapide.",
            "code_call": "L.tete = Bloc([4, 8, 11]) → Bloc([15, 20]) → ...",
            "code_lines": [8, 12, 13, 47, 48, 49, 50],
            "vars": {"B": "4", "blocs": "3", "valeurs": "8"},
            "state": {
                "blocks": snap(),
                "B": B,
                "inserted": None,
                "highlight_blocks": [],
                "did_split": False,
            },
        }
    ]

    for x in (9, 10):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            L.inserer_trie(x)
        did_split = bool(buf.getvalue().strip())
        if did_split:
            action = f"Insertion de {x} dans Nœud 1 : capacité 4 dépassée -> découpage (split) en [4, 8] et [9, 10, 11]."
            insight = "Le découpage laisse deux blocs partiellement libres pour éviter des splits en cascade."
            hi = [0, 1]
            code_call = f"L.inserer_trie({x})  # len > 4 → split en deux"
            code_lines = [36, 37, 38, 39, 40, 41, 42]
        else:
            action = f"Insertion de {x} dans Nœud 1 : tri local dans le mini-tableau -> Nœud 1 passe à 4/4."
            insight = "Aucune allocation mémoire ni nouveau pointeur n'a été nécessaire."
            hi = [0]
            code_call = f"L.inserer_trie({x})  # tri local dans Bloc #1"
            code_lines = [33, 34, 36, 37]

        cur_blocks = snap()
        steps.append(
            {
                "title": f"Insertion triée de {x}" + (" (split !)" if did_split else ""),
                "action": action,
                "insight": insight,
                "code_call": code_call,
                "code_lines": code_lines,
                "vars": {"x": str(x), "split": str(did_split), "blocs": str(len(cur_blocks))},
                "state": {
                    "blocks": cur_blocks,
                    "B": B,
                    "inserted": x,
                    "highlight_blocks": hi,
                    "did_split": did_split,
                },
            }
        )

    return {
        "id": "a4",
        "code": "A.4",
        "chapter": "1. Listes chaînées avancées",
        "title": "Liste déroulée (Unrolled) · Minibus 4 places",
        "analogy": "Transporter des passagers dans quelques minibus de 4 places plutôt que 12 zémidjans séparés réduit le nombre de pointeurs.",
        "complexity": ["Insertion locale : O(1) à B fixé", "Moins de pointeurs", "Bon cache CPU"],
        "script_file": "a4_liste_deroulee_minibus.py",
        "source_code": _read_source("a4_liste_deroulee_minibus.py"),
        "legend": [
            {"color": "blue", "label": "Bloc stable"},
            {"color": "amber", "label": "Bloc modifié / découpé"},
            {"color": "green", "label": "Nouvelle valeur insérée"},
        ],
        "steps": steps,
    }


def _build_a5() -> dict:
    salle = BufferCirculaire(5)
    scenario = [
        ("Enfiler X, Y, Z", "enfiler_batch", ("X", "Y", "Z"), "3 premiers clients assis aux chaises 0, 1, 2 ; `queue` avance à 3."),
        ("Servir X, Y, Z", "defiler_batch", 3, "`tete` avance à 3 : personne ne change de chaise, 0 décalage en O(n)."),
        ("Enfiler B, C, D (Figure 4)", "enfiler_batch", ("B", "C", "D"), "Après la chaise 4 (C), D reboucle en (4 + 1) mod 5 = 0 : c'est la Figure 4."),
        ("Servir B", "defiler_one", None, "B est servi en chaise 3 ; `tete` passe à 4 (client C)."),
        ("Enfiler E, F, G", "enfiler_batch", ("E", "F", "G"), "Les 5 chaises sont occupées : `tete == queue == 4` et `taille == 5`."),
        ("Arrivée de H (salle pleine)", "enfiler_one", "H", "Refus immédiat (`OverflowError`) grâce au compteur `taille == 5`."),
    ]

    steps = [
        {
            "title": "Salle vide (N = 5 chaises)",
            "action": "tete = 0, queue = 0, taille = 0. Aucune réallocation ne sera jamais faite.",
            "insight": "Le compteur `taille` lève l'ambiguïté entre buffer vide et buffer plein quand `tete == queue`.",
            "code_call": "salle = BufferCirculaire(5)",
            "code_lines": [11, 12, 13, 36],
            "vars": {"tete": "0", "queue": "0", "taille": "0/5"},
            "state": {
                "tab": list(salle.tab),
                "N": salle.N,
                "tete": salle.tete,
                "queue": salle.queue,
                "taille": salle.taille,
                "active_idx": None,
                "error": None,
                "last_op": "init",
            },
        }
    ]

    for titre, op, arg, action in scenario:
        active_idx = None
        err = None
        if op == "enfiler_batch":
            for c in arg:
                active_idx = salle.queue
                salle.enfiler(c)
            code_call = f"for c in {arg}: salle.enfiler(c)"
            code_lines = [15, 18, 19, 20]
        elif op == "defiler_batch":
            for _ in range(arg):
                active_idx = salle.tete
                salle.defiler()
            code_call = f"for _ in range({arg}): salle.defiler()"
            code_lines = [22, 25, 26, 27, 28]
        elif op == "defiler_one":
            active_idx = salle.tete
            salle.defiler()
            code_call = "salle.defiler()  # avance tete modulo 5"
            code_lines = [22, 25, 26, 27, 28, 44]
        elif op == "enfiler_one":
            try:
                active_idx = salle.queue
                salle.enfiler(arg)
            except OverflowError as exc:
                err = str(exc)
            code_call = 'salle.enfiler("H")  # raise OverflowError'
            code_lines = [15, 16, 17, 49, 50]

        steps.append(
            {
                "title": titre,
                "action": action,
                "insight": "Enfiler et défiler restent strictement en O(1) grâce au modulo `(indice + 1) mod N`.",
                "code_call": code_call,
                "code_lines": code_lines,
                "vars": {"tete": str(salle.tete), "queue": str(salle.queue), "taille": f"{salle.taille}/{salle.N}"},
                "state": {
                    "tab": list(salle.tab),
                    "N": salle.N,
                    "tete": salle.tete,
                    "queue": salle.queue,
                    "taille": salle.taille,
                    "active_idx": active_idx,
                    "error": err,
                    "last_op": op,
                },
            }
        )

    return {
        "id": "a5",
        "code": "A.5",
        "chapter": "2. Piles et files optimisées",
        "title": "Buffer circulaire · Salle d'attente du guichet",
        "analogy": "Les clients restent assis sur 5 chaises numérotées 0 à 4 : seul l'indice « prochain servi » avance en cercle.",
        "complexity": ["Enfiler : O(1) strict", "Défiler : O(1) strict", "Mémoire fixe O(N)"],
        "script_file": "a5_buffer_circulaire_guichet.py",
        "source_code": _read_source("a5_buffer_circulaire_guichet.py"),
        "legend": [
            {"color": "green", "label": "TÊTE (prochain servi)"},
            {"color": "purple", "label": "QUEUE (prochaine place libre)"},
            {"color": "red", "label": "Salle pleine (OverflowError)"},
        ],
        "steps": steps,
    }


def _build_a6() -> dict:
    prix = [450, 500, 475, 425, 550, 525, 400, 375]
    k = 3
    attendu = maximum_glissant(prix, k)

    d: deque[int] = deque()
    results: list[int] = []
    steps = []

    for i, p in enumerate(prix):
        popped_back = []
        while d and prix[d[-1]] <= p:
            popped_back.append(d.pop())
        d.append(i)
        popped_front = None
        if d[0] <= i - k:
            popped_front = d.popleft()
        if i >= k - 1:
            results.append(prix[d[0]])

        win_start = max(0, i - k + 1)
        cur_max_idx = d[0] if i >= k - 1 else None

        details = []
        if popped_back:
            details.append("retire à l'arrière " + ", ".join(f"J{idx + 1}({prix[idx]})" for idx in popped_back) + f" <= {p}")
        if popped_front is not None:
            details.append(f"sort de fenêtre à l'avant J{popped_front + 1}")
        action = f"Jour {i + 1} ({p} FCFA) : " + ("; ".join(details) if details else "ajouté à l'arrière sans éviction") + "."

        code_lines = [16]
        if popped_back:
            code_lines.extend([17, 18])
        code_lines.append(19)
        if popped_front is not None:
            code_lines.extend([20, 21])
        if i >= k - 1:
            code_lines.extend([22, 23])
        code_call = f"i={i}, p={p} → d.append({i})" + (f" · max={prix[d[0]]}" if i >= k - 1 else "")

        steps.append(
            {
                "title": f"Jour {i + 1}/{len(prix)} · {p} FCFA",
                "action": action,
                "insight": (
                    f"Maximum sur les jours {win_start + 1}–{i + 1} = {prix[d[0]]} FCFA (lu en O(1) à l'avant)."
                    if i >= k - 1
                    else "Fenêtre incomplète (< 3 jours), la deque prépare déjà les meilleurs candidats."
                ),
                "code_call": code_call,
                "code_lines": code_lines,
                "vars": {
                    "jour": f"J{i + 1}",
                    "prix": f"{p} FCFA",
                    "max": f"{prix[d[0]]} FCFA" if i >= k - 1 else "—",
                },
                "state": {
                    "prix": prix,
                    "k": k,
                    "day_idx": i,
                    "win_start": win_start,
                    "deque": list(d),
                    "popped_back": popped_back,
                    "popped_front": popped_front,
                    "results": list(results),
                    "cur_max_idx": cur_max_idx,
                },
            }
        )

    assert results == attendu

    return {
        "id": "a6",
        "code": "A.6",
        "chapter": "2. Piles et files optimisées",
        "title": "Deque monotone · Prix du maïs (fenêtre k = 3)",
        "analogy": "Pour suivre le prix maximal des 3 derniers jours sans tout relire, la deque écarte les anciens jours moins chers.",
        "complexity": ["Total : O(n)", "Max fenêtre : O(1)", "1 entrée / 1 sortie max"],
        "script_file": "a6_deque_fenetre_glissante.py",
        "source_code": _read_source("a6_deque_fenetre_glissante.py"),
        "legend": [
            {"color": "green", "label": "Maximum de la fenêtre (avant deque)"},
            {"color": "amber", "label": "Jour courant"},
            {"color": "blue", "label": "Dans la fenêtre [k=3]"},
        ],
        "steps": steps,
    }


def _build_a7() -> dict:
    steps = []

    pm = PileMin()
    for val in (5, 3, 7, 2):
        pm.empiler(val)
        steps.append(
            {
                "title": f"PileMin · empiler({val})",
                "action": f"On empile {val} dans `pile` et `min({val}, sommet)` = {pm.minimum()} dans `mins`.",
                "insight": "Lecture du devis le moins cher toujours en O(1) au sommet de `mins`.",
                "code_call": f"p.empiler({val})  # mins.append({pm.minimum()})",
                "code_lines": [15, 16, 17, 23, 24],
                "vars": {"x": str(val), "minimum()": str(pm.minimum()), "len(pile)": str(len(pm.pile))},
                "state": {
                    "kind": "pile_min",
                    "pile": list(pm.pile),
                    "mins": list(pm.mins),
                    "current_min": pm.minimum(),
                    "op_label": f"empiler({val})",
                },
            }
        )

    ret = pm.depiler()
    steps.append(
        {
            "title": f"PileMin · depiler() -> {ret}",
            "action": f"Retirer {ret} dépile aussi le sommet de `mins` : le minimum redevient aussitôt {pm.minimum()} en O(1).",
            "insight": "Aucune recherche linéaire : l'historique des minimums suit exactement la hauteur de la pile.",
            "code_call": f"p.depiler() → {ret}  # min = {pm.minimum()}",
            "code_lines": [19, 20, 21, 23, 24],
            "vars": {"dépilé": str(ret), "minimum()": str(pm.minimum()), "len(pile)": str(len(pm.pile))},
            "state": {
                "kind": "pile_min",
                "pile": list(pm.pile),
                "mins": list(pm.mins),
                "current_min": pm.minimum(),
                "op_label": f"depiler() -> {ret}",
            },
        }
    )

    f = FileDeuxPiles()
    for sac in ("A", "B", "C"):
        f.enfiler(sac)
    steps.append(
        {
            "title": "FileDeuxPiles · Enfiler A, B, C (Figure 5)",
            "action": "Les 3 sacs sont empilés dans `Entrée` en O(1) ; `Sortie` est encore vide.",
            "insight": "A est au fond d'Entrée : pour le sortir en premier, il faudra retourner le tas une seule fois.",
            "code_call": 'for sac in ("A", "B", "C"): f.enfiler(sac)',
            "code_lines": [31, 32, 55, 56],
            "vars": {"entree": str(f.entree), "sortie": str(f.sortie)},
            "state": {
                "kind": "file_deux_piles",
                "entree": list(f.entree),
                "sortie": list(f.sortie),
                "transferred": False,
                "delivered": None,
            },
        }
    )

    for _ in range(3):
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            sac = f.defiler()
        transferred = bool(buf.getvalue().strip())
        action = (
            f"Sortie était vide : transfert complet Entrée -> Sortie (ordre inversé), puis livraison de {sac}."
            if transferred
            else f"Sortie contient déjà les éléments inversés : livraison directe de {sac} en O(1)."
        )
        steps.append(
            {
                "title": f"FileDeuxPiles · defiler() -> {sac}",
                "action": action,
                "insight": "Chaque sac est empilé, transféré puis dépilé au plus une fois -> O(1) amorti.",
                "code_call": f'f.defiler() → "{sac}"' + ("  # transfert Entrée → Sortie" if transferred else "  # direct Sortie"),
                "code_lines": [34, 35, 36, 37, 41] if transferred else [34, 41],
                "vars": {"livré": sac, "entree": str(len(f.entree)), "sortie": str(len(f.sortie))},
                "state": {
                    "kind": "file_deux_piles",
                    "entree": list(f.entree),
                    "sortie": list(f.sortie),
                    "transferred": transferred,
                    "delivered": sac,
                },
            }
        )

    return {
        "id": "a7",
        "code": "A.7",
        "chapter": "2. Piles et files optimisées",
        "title": "Pile min O(1) & File à deux piles",
        "analogy": "Comparer des devis de chantier sans tout relire (Pile min), puis retourner un tas de sacs de maïs pour livrer le plus ancien.",
        "complexity": ["Min : O(1) strict", "File 2 piles : O(1) amorti", "Espace : O(n)"],
        "script_file": "a7_pile_min_et_file_deux_piles.py",
        "source_code": _read_source("a7_pile_min_et_file_deux_piles.py"),
        "legend": [
            {"color": "blue", "label": "Pile principale / Entrée"},
            {"color": "green", "label": "Minimum O(1) / Sortie FIFO"},
            {"color": "purple", "label": "Transfert d'inversion"},
        ],
        "steps": steps,
    }


def _build_a8() -> dict:
    steps = []

    tas = [50, 30, 40, 15, 10, 20]
    steps.append(
        {
            "title": "Figure 6 · Max-Heap initial",
            "action": "Le patient le plus grave (50) est à la racine (idx 0) ; aucun pointeur n'est stocké.",
            "insight": "Formules d'indices : parent = (i - 1)//2, gauche = 2i + 1, droite = 2i + 2.",
            "code_call": "tas = [50, 30, 40, 15, 10, 20]",
            "code_lines": [55],
            "vars": {"sommet": "50", "n": "6"},
            "state": {
                "heap": list(tas),
                "active_n": len(tas),
                "sorted_from": None,
                "hi_a": 0,
                "hi_b": None,
                "swap_pair": None,
                "phase": "Figure 6",
            },
        }
    )

    tas.append(45)
    steps.append(
        {
            "title": "Insertion de 45 · Ajout en queue",
            "action": "45 est ajouté à la fin du tableau (idx 6), enfant droit de 40 (idx 2).",
            "insight": "45 > parent 40 : la propriété du Max-Heap est violée localement -> Sift-Up.",
            "code_call": "inserer(tas, 45)  # T.append(45) puis sift_up",
            "code_lines": [9, 10, 11, 29, 30, 31],
            "vars": {"x": "45", "i": "6", "parent": "2 (40)"},
            "state": {
                "heap": list(tas),
                "active_n": len(tas),
                "sorted_from": None,
                "hi_a": 6,
                "hi_b": 2,
                "swap_pair": [6, 2],
                "phase": "Sift-Up",
            },
        }
    )

    tas[6], tas[2] = tas[2], tas[6]
    steps.append(
        {
            "title": "Insertion de 45 · Après échange",
            "action": "Échange idx 6 <-> idx 2 : 45 monte sous 50 et s'arrête (45 < 50).",
            "insight": "Insertion garantie en O(log n) échanges au maximum.",
            "code_call": "T[6], T[2] = T[2], T[6]  # 45 < 50 → stop",
            "code_lines": [10, 13, 14],
            "vars": {"échange": "45 ↔ 40", "i": "2", "sommet": "50"},
            "state": {
                "heap": list(tas),
                "active_n": len(tas),
                "sorted_from": None,
                "hi_a": 2,
                "hi_b": 0,
                "swap_pair": None,
                "phase": "Sift-Up terminé",
            },
        }
    )

    tas2 = [50, 30, 40, 15, 10, 20]
    sommet = tas2[0]
    tas2[0] = tas2.pop()
    steps.append(
        {
            "title": f"Extraction du max ({sommet}) · Sift-Down",
            "action": f"{sommet} sort aux urgences ; le dernier élément ({tas2[0]}) le remplace à la racine (idx 0).",
            "insight": "Entre ses deux enfants 30 et 40, on compare avec le plus grand (40, idx 2).",
            "code_call": "extraire_max(tas)  # T[0] = T.pop() puis sift_down",
            "code_lines": [18, 19, 20, 34, 35, 36, 37, 38],
            "vars": {"extrait": str(sommet), "nouveau T[0]": str(tas2[0]), "max_enfant": "40"},
            "state": {
                "heap": list(tas2),
                "active_n": len(tas2),
                "sorted_from": None,
                "hi_a": 0,
                "hi_b": 2,
                "swap_pair": [0, 2],
                "phase": "Sift-Down",
            },
        }
    )

    tas2[0], tas2[2] = tas2[2], tas2[0]
    steps.append(
        {
            "title": "Extraction · Nouveau sommet = 40",
            "action": "Échange idx 0 <-> idx 2 : 40 devient le prochain patient prioritaire (20 > 10/15 si feuilles).",
            "insight": "Extraction et réajustement en O(log n).",
            "code_call": "T[0], T[2] = T[2], T[0]  # 40 en racine",
            "code_lines": [25, 26],
            "vars": {"échange": "20 ↔ 40", "sommet": "40"},
            "state": {
                "heap": list(tas2),
                "active_n": len(tas2),
                "sorted_from": None,
                "hi_a": 0,
                "hi_b": 2,
                "swap_pair": None,
                "phase": "Sift-Down terminé",
            },
        }
    )

    arrivees = [12, 70, 35, 90, 5, 60, 25]
    steps.append(
        {
            "title": "Floyd Heapify · Arrivées brutes",
            "action": "7 patients arrivent dans le désordre : [12, 70, 35, 90, 5, 60, 25].",
            "insight": "Heapify ne descend que les nœuds internes (indices 2, 1, 0) : coût total O(n).",
            "code_call": "arrivees = [12, 70, 35, 90, 5, 60, 25]",
            "code_lines": [63],
            "vars": {"n": "7", "T[0]": "12"},
            "state": {
                "heap": list(arrivees),
                "active_n": len(arrivees),
                "sorted_from": None,
                "hi_a": None,
                "hi_b": None,
                "swap_pair": None,
                "phase": "Avant Heapify",
            },
        }
    )

    heapify(arrivees)
    steps.append(
        {
            "title": "Floyd Heapify · Tas valide en O(n)",
            "action": f"Après 3 descentes seulement, le max {arrivees[0]} est en idx 0.",
            "insight": "Moitié des nœuds sont des feuilles (0 travail) -> O(n) au lieu de O(n log n).",
            "code_call": "heapify(arrivees)  # Floyd O(n)",
            "code_lines": [42, 43, 44, 64],
            "vars": {"T[0]": str(arrivees[0]), "coût": "O(n)"},
            "state": {
                "heap": list(arrivees),
                "active_n": len(arrivees),
                "sorted_from": None,
                "hi_a": 0,
                "hi_b": None,
                "swap_pair": None,
                "phase": "Après Heapify",
            },
        }
    )

    scores = [12, 70, 35, 90, 5, 60, 25]
    heapify(scores)
    for fin in range(len(scores) - 1, 0, -1):
        mx = scores[0]
        scores[0], scores[fin] = scores[fin], scores[0]
        # Sift-down sur scores[:fin]
        i = 0
        while 2 * i + 1 < fin:
            g, d = 2 * i + 1, 2 * i + 2
            m_idx = d if d < fin and scores[d] > scores[g] else g
            if scores[i] >= scores[m_idx]:
                break
            scores[i], scores[m_idx] = scores[m_idx], scores[i]
            i = m_idx
        steps.append(
            {
                "title": f"Heapsort · Fixe {mx} en idx {fin}",
                "action": f"Le maximum {mx} est échangé vers la zone triée (idx {fin}), puis le tas réduit à {fin} élément(s).",
                "insight": "Tri sur place en O(n log n) dans le pire cas avec O(1) mémoire supplémentaire.",
                "code_call": f"T[0], T[{fin}] = T[{fin}], T[0]; sift_down(T, 0, {fin})",
                "code_lines": [49, 50, 51],
                "vars": {"fixé": f"{mx} → idx {fin}", "tas_actif": str(fin)},
                "state": {
                    "heap": list(scores),
                    "active_n": fin,
                    "sorted_from": fin,
                    "hi_a": 0 if fin > 1 else None,
                    "hi_b": fin,
                    "swap_pair": None,
                    "phase": f"Heapsort ({fin} restant(s))",
                },
            }
        )

    ref_scores = [12, 70, 35, 90, 5, 60, 25]
    heapsort(ref_scores)
    assert scores == ref_scores

    steps[-1]["state"]["active_n"] = 0
    steps[-1]["state"]["sorted_from"] = 0
    steps[-1]["state"]["hi_a"] = None
    steps[-1]["title"] = "Heapsort · Tableau entièrement trié"
    steps[-1]["action"] = f"Tous les éléments sont triés sur place : {scores}."
    steps[-1]["code_call"] = "heapsort(scores)  # tri sur place terminé"
    steps[-1]["code_lines"] = [47, 48, 49, 50, 51, 67]
    steps[-1]["vars"] = {"résultat": str(scores), "mémoire": "O(1)"}

    return {
        "id": "a8",
        "code": "A.8",
        "chapter": "3. Tas et files de priorité",
        "title": "Tas binaire (Max-Heap) · Urgences CHU",
        "analogy": "Aux urgences du CHU Sylvanus Olympio, on ne trie pas toute la salle : on maintient le patient le plus grave au sommet.",
        "complexity": ["Sommet : O(1)", "Sift-Up/Down : O(log n)", "Heapify : O(n)"],
        "script_file": "a8_tas_urgences.py",
        "source_code": _read_source("a8_tas_urgences.py"),
        "legend": [
            {"color": "amber", "label": "Nœud actif / déplacé"},
            {"color": "blue", "label": "Parent / enfant comparé"},
            {"color": "green", "label": "Racine max / zone triée"},
        ],
        "steps": steps,
    }


def _build_a9() -> dict:
    ref_dist, ref_prec = dijkstra(ROUTES, "Lomé")

    edges = []
    seen_e = set()
    for u, nbrs in ROUTES.items():
        for v, w in nbrs.items():
            key = tuple(sorted((u, v)))
            if key not in seen_e:
                seen_e.add(key)
                edges.append({"u": u, "v": v, "w": w})

    cities = list(ROUTES.keys())
    dist = {v: float("inf") for v in ROUTES}
    prec: dict[str, str | None] = {v: None for v in ROUTES}
    dist["Lomé"] = 0
    tas: list[tuple[int, str]] = [(0, "Lomé")]
    settled: set[str] = set()
    steps = []
    etape = 0

    while tas:
        d, u = heapq.heappop(tas)
        if d > dist[u]:
            continue
        etape += 1
        relaxed = []
        for v, poids in ROUTES[u].items():
            if d + poids < dist[v]:
                dist[v], prec[v] = d + poids, u
                heapq.heappush(tas, (dist[v], v))
                relaxed.append({"city": v, "dist": dist[v]})

        settled.add(u)
        frontier = sorted({ville for dv, ville in tas if ville not in settled and dv == dist[ville]})
        heap_view = sorted(
            [{"d": dv, "city": ville} for dv, ville in tas if ville not in settled and dv == dist[ville]],
            key=lambda item: (item["d"], item["city"]),
        )

        maj_txt = ", ".join(f"{r['city']}={r['dist']} km" for r in relaxed) if relaxed else "aucun raccourci"
        steps.append(
            {
                "title": f"Extraction #{etape} · {u} ({d} km)",
                "action": f"Le Min-Heap extrait {u} ({d} km). Relâchement des voisins : {maj_txt}.",
                "insight": "Une fois extraite du Min-Heap, la distance minimale vers cette ville est définitive.",
                "code_call": f'd, u = heapq.heappop(tas)  # ({d}, "{u}")',
                "code_lines": [26, 27, 30, 31, 32, 33] if relaxed else [26, 27, 30, 31],
                "vars": {"u": u, "dist[u]": f"{d} km", "relâchés": str(len(relaxed))},
                "state": {
                    "cities": cities,
                    "edges": edges,
                    "active": u,
                    "settled": sorted(settled),
                    "frontier": frontier,
                    "dist": {k: (None if val == float("inf") else val) for k, val in dist.items()},
                    "prec": dict(prec),
                    "heap": heap_view,
                    "relaxed": relaxed,
                    "final_routes": None,
                },
            }
        )

    assert dist == ref_dist and prec == ref_prec

    final_routes = [
        {"target": ville, "dist": dist[ville], "path": chemin(prec, ville)}
        for ville in ("Atakpamé", "Kara", "Tabligbo")
    ]
    steps.append(
        {
            "title": "Plus courts chemins finaux depuis Lomé",
            "action": "Toutes les villes sont fixées : Lomé->Tabligbo (85 km via Aného), Atakpamé (160 km), Kara (420 km).",
            "insight": "Avec un Min-Heap, la complexité passe de O(V²) à O((V + E) log V).",
            "code_call": "chemin(prec, ville)  # reconstruction",
            "code_lines": [37, 38, 39, 40, 41, 42, 47, 48],
            "vars": {"fixées": "9/9", "Kara": "420 km"},
            "state": {
                "cities": cities,
                "edges": edges,
                "active": None,
                "settled": sorted(settled),
                "frontier": [],
                "dist": {k: int(val) for k, val in dist.items()},
                "prec": dict(prec),
                "heap": [],
                "relaxed": [],
                "final_routes": final_routes,
            },
        }
    )

    return {
        "id": "a9",
        "code": "A.9",
        "chapter": "3. Tas et files de priorité",
        "title": "Dijkstra avec Min-Heap · Réseau routier Togo",
        "analogy": "Calculer les plus courts trajets depuis Lomé : le Min-Heap extrait toujours en priorité la ville atteignable la plus proche.",
        "complexity": ["Complexité : O((V + E) log V)", "Min-Heap : heapq", "Poids positifs"],
        "script_file": "a9_dijkstra_routes_togo.py",
        "source_code": _read_source("a9_dijkstra_routes_togo.py"),
        "legend": [
            {"color": "amber", "label": "Ville extraite (active)"},
            {"color": "green", "label": "Distance définitive (fixée)"},
            {"color": "blue", "label": "Dans le Min-Heap (frontière)"},
        ],
        "steps": steps,
    }


def _build_a10() -> dict:
    cles = [14, 10, 17]
    chained = chainage(cles)

    steps = [
        {
            "title": "Chaînage séparé (Figure 7)",
            "action": "14 mod 7 = 0 ; 10 mod 7 = 3 ; 17 mod 7 = 3 -> collision en case 3, les deux clés sont chaînées.",
            "insight": "Tolère un facteur de charge > 1, au prix de pointeurs supplémentaires en mémoire.",
            "code_call": "chainage([14, 10, 17])  # h(k) = k % 7",
            "code_lines": [10, 14, 15, 16, 17, 18],
            "vars": {"m": "7", "collision": "idx 3 (10, 17)"},
            "state": {
                "kind": "chaining",
                "m": m,
                "buckets": chained,
            },
        }
    ]

    ao = AdressageOuvert()
    for idx_k, k in enumerate(cles, start=1):
        h_idx = h(k)
        probed = []
        for i in range(m):
            pos = (h_idx + i) % m
            probed.append(pos)
            if ao.T[pos] in (VIDE, SUPPRIME):
                break
        with contextlib.redirect_stdout(io.StringIO()):
            ao.inserer(k)
        placed = probed[-1]
        has_col = len(probed) > 1
        steps.append(
            {
                "title": f"Sondage linéaire · Insertion de {k}",
                "action": (
                    f"h({k}) = {h_idx} déjà occupée par 10 -> sondage (+1) -> {k} est placé en case {placed}."
                    if has_col
                    else f"h({k}) = {h_idx} est libre -> {k} est placé directement en case {placed}."
                ),
                "insight": "Toutes les données restent dans le tableau : excellent pour le cache CPU.",
                "code_call": f"t.inserer({k})  # h({k})={h_idx} → case {placed}",
                "code_lines": [25, 26, 27, 28, 29] + ([30, 31] if has_col else []),
                "vars": {"clé": str(k), "h(k)": str(h_idx), "placé": f"idx {placed}"},
                "state": {
                    "kind": "open_insert",
                    "table": [("VIDE" if x is VIDE else x) for x in ao.T],
                    "key": k,
                    "hash_idx": h_idx,
                    "placed_idx": placed,
                    "probed": probed,
                },
            }
        )

    for with_tomb in (False, True):
        t = AdressageOuvert()
        with contextlib.redirect_stdout(io.StringIO()):
            for k in cles:
                t.inserer(k)
        t.supprimer(10, avec_tombstone=with_tomb)
        found = t.rechercher(17)
        probe_path = [3] if not with_tomb else [3, 4]
        steps.append(
            {
                "title": f"Suppression de 10 {'AVEC' if with_tomb else 'SANS'} tombstone",
                "action": (
                    "La case 3 contient `<supprimé>` : la recherche de 17 saute par-dessus et le retrouve en case 4 !"
                    if with_tomb
                    else "La case 3 est remise à VIDE : la recherche de 17 s'arrête en case 3 et conclut à tort qu'il est absent !"
                ),
                "insight": "Un marqueur `tombstone` est indispensable en adressage ouvert pour ne pas casser la chaîne de sondage.",
                "code_call": f"t.supprimer(10, avec_tombstone={with_tomb}); t.rechercher(17) → {found}",
                "code_lines": [35, 36, 37, 40, 41, 44, 45, 47] if with_tomb else [35, 36, 37, 38, 39, 44, 45, 47],
                "vars": {"tombstone": str(with_tomb), "rechercher(17)": str(found)},
                "state": {
                    "kind": "open_delete",
                    "table": [("VIDE" if x is VIDE else ("SUPP" if x == SUPPRIME else x)) for x in t.T],
                    "with_tombstone": with_tomb,
                    "probe_path": probe_path,
                    "found_idx": found,
                },
            }
        )

    return {
        "id": "a10",
        "code": "A.10",
        "chapter": "4. Tables de hachage",
        "title": "Collisions · Chaînage, sondage & Tombstone",
        "analogy": "Au vestiaire à casiers numérotés, si deux tickets donnent le même casier : on accroche ensemble (chaînage) ou on prend le suivant (sondage).",
        "complexity": ["Moyenne : O(1)", "Collision : h(10)=h(17)=3", "Tombstone requis"],
        "script_file": "a10_hachage_collisions.py",
        "source_code": _read_source("a10_hachage_collisions.py"),
        "legend": [
            {"color": "amber", "label": "Collision / case sondée"},
            {"color": "green", "label": "Placé / retrouvé"},
            {"color": "red", "label": "SUPP (tombstone) / erreur"},
        ],
        "steps": steps,
    }


def _build_a11() -> dict:
    with contextlib.redirect_stdout(io.StringIO()):
        import a11_dict_rehashing_annuaire as a11

    m_cur, n_cur, agrandissements, recopies = 8, 0, 0, 0
    events = []
    for _ in range(100_000):
        n_cur += 1
        if n_cur / m_cur > 0.75:
            m_before = m_cur
            alpha_before = round(n_cur / m_before, 3)
            m_cur *= 2
            alpha_after = round(n_cur / m_cur, 3)
            agrandissements += 1
            recopies += n_cur
            events.append(
                {
                    "step": agrandissements,
                    "n": n_cur,
                    "m_before": m_before,
                    "m_after": m_cur,
                    "alpha_before": alpha_before,
                    "alpha_after": alpha_after,
                    "total_copies": recopies,
                }
            )

    steps = [
        {
            "title": "Annuaire `dict` & doublons `set` en O(n)",
            "action": "Accès direct à `99445566 -> Afi M.` via `dict` en O(1), puis repérage des 2 doublons en un seul passage via `set`.",
            "insight": "Les tests d'appartenance dans `dict` et `set` s'appuient sur des tables de hachage.",
            "code_call": 'annuaire.get("99445566") + doublons via set',
            "code_lines": [9, 10, 12, 13, 14, 15, 16],
            "vars": {"titulaire": "Afi M.", "doublons": "2"},
            "state": {
                "kind": "dict_set",
                "annuaire": dict(a11.annuaire),
                "query_key": "99445566",
                "query_val": a11.annuaire.get("99445566"),
                "inscrits": list(a11.inscrits),
                "doublons": sorted(a11.doublons),
            },
        },
        {
            "title": "Rehashing dynamique sur 100 000 insertions",
            "action": f"Quand α = n/m dépasse 0,75, la table double de taille (8 -> 262 144 en {agrandissements} fois) et recalcule `h(cle) mod m`.",
            "insight": f"{recopies:,} réinsertions au total -> {recopies / n_cur:.2f} recopie/insertion : le coût reste en O(1) amorti.".replace(",", " "),
            "code_call": "if n / m > 0.75: m *= 2; recopies += n",
            "code_lines": [18, 19, 20, 21, 22, 23, 24],
            "vars": {"n": "100 000", "agrandissements": str(agrandissements), "ratio": str(round(recopies / n_cur, 2))},
            "state": {
                "kind": "rehashing",
                "events": events,
                "summary": {
                    "n": n_cur,
                    "agrandissements": agrandissements,
                    "recopies": recopies,
                    "ratio": round(recopies / n_cur, 2),
                    "final_m": m_cur,
                },
            },
        },
    ]

    return {
        "id": "a11",
        "code": "A.11",
        "chapter": "4. Tables de hachage",
        "title": "Tables en pratique · dict, set & Rehashing",
        "analogy": "Doubler la capacité dès que 75 % des casiers sont pleins rend les déménagements de plus en plus rares.",
        "complexity": ["dict/set : O(1) moy.", "Rehashing : O(1) amorti", "Seuil α > 0,75"],
        "script_file": "a11_dict_rehashing_annuaire.py",
        "source_code": _read_source("a11_dict_rehashing_annuaire.py"),
        "legend": [
            {"color": "green", "label": "Clé trouvée / α après doublage"},
            {"color": "red", "label": "Doublon / seuil α = 0,75"},
            {"color": "blue", "label": "Capacité m"},
        ],
        "steps": steps,
    }


def build_all_demos() -> list[dict]:
    """Construit la liste ordonnée des 11 démonstrations visuelles A.1 à A.11."""
    return [
        _build_a1(),
        _build_a2(),
        _build_a3(),
        _build_a4(),
        _build_a5(),
        _build_a6(),
        _build_a7(),
        _build_a8(),
        _build_a9(),
        _build_a10(),
        _build_a11(),
    ]
