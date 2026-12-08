"""A.6 - Deque monotone : maximum glissant sur k jours.

Exemple : on suit chaque jour le prix (FCFA) du bol de maïs au marché, et on
veut afficher le prix le plus haut des 3 derniers jours.
La deque garde les indices des jours « candidats au maximum », prix décroissants :
  - à l'ARRIÈRE, on retire les jours moins chers que le nouveau prix
    (ils ne pourront plus jamais être le maximum) ;
  - à l'AVANT, on retire le jour sorti de la fenêtre.
Chaque jour entre et sort au plus une fois : O(n) au total.
"""
from collections import deque


def maximum_glissant(prix, k):
    d, resultats = deque(), []
    for i, p in enumerate(prix):
        while d and prix[d[-1]] <= p:          # retrait à l'arrière
            d.pop()
        d.append(i)
        if d[0] <= i - k:                      # retrait à l'avant
            d.popleft()
        if i >= k - 1:
            resultats.append(prix[d[0]])       # le max est toujours devant
    return resultats


if __name__ == "__main__":
    prix = [450, 500, 475, 425, 550, 525, 400, 375]
    k = 3
    for jour, m in enumerate(maximum_glissant(prix, k), start=k):
        print(f"Jours {jour - k + 1}-{jour} : {prix[jour - k:jour]} -> max = {m} FCFA")
