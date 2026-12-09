"""A.9 - Dijkstra avec un Min-Heap sur un petit réseau routier togolais.

Distances arrondies, données à titre d'illustration (ne pas utiliser comme
référence kilométrique). Le module heapq de Python est un Min-Heap.
"""
import heapq

ROUTES = {
    "Lomé":     {"Tsévié": 35, "Kpalimé": 120, "Aného": 45},
    "Aného":    {"Lomé": 45, "Tabligbo": 40},
    "Tabligbo": {"Aného": 40, "Notsè": 75},
    "Tsévié":   {"Lomé": 35, "Notsè": 60},
    "Kpalimé":  {"Lomé": 120, "Atakpamé": 100},
    "Notsè":    {"Tsévié": 60, "Atakpamé": 65, "Tabligbo": 75},
    "Atakpamé": {"Notsè": 65, "Kpalimé": 100, "Sokodé": 180},
    "Sokodé":   {"Atakpamé": 180, "Kara": 80},
    "Kara":     {"Sokodé": 80},
}


def dijkstra(graphe, source):
    dist = {v: float("inf") for v in graphe}
    precedent = {v: None for v in graphe}
    dist[source] = 0
    tas = [(0, source)]                         # (distance, ville)
    while tas:
        d, u = heapq.heappop(tas)               # ville non visitée la plus proche
        if d > dist[u]:
            continue                            # entrée périmée : on l'ignore
        for v, poids in graphe[u].items():
            if d + poids < dist[v]:             # raccourci trouvé
                dist[v], precedent[v] = d + poids, u
                heapq.heappush(tas, (dist[v], v))
    return dist, precedent


def chemin(precedent, cible):
    etapes = []
    while cible:
        etapes.append(cible)
        cible = precedent[cible]
    return " -> ".join(reversed(etapes))


if __name__ == "__main__":
    dist, prec = dijkstra(ROUTES, "Lomé")
    for ville in ("Atakpamé", "Kara", "Tabligbo"):
        print(f"Lomé -> {ville:9}: {dist[ville]:4} km  via  {chemin(prec, ville)}")
